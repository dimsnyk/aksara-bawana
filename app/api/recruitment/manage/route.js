
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

function getClients() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY;

  if (!url || !anonKey || !serviceKey) {
    throw new Error("Konfigurasi Supabase belum lengkap.");
  }

  return {
    authClient: createClient(url, anonKey),
    adminClient: createClient(url, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    }),
  };
}

async function verifyAdmin(request) {
  const authorization = request.headers.get("authorization") || "";
  const token = authorization.replace(/^Bearer\s+/i, "");

  if (!token) {
    return { error: "Silakan login kembali.", status: 401 };
  }

  const { authClient, adminClient } = getClients();

  const { data: userData, error: authError } =
    await authClient.auth.getUser(token);

  if (authError || !userData.user) {
    return { error: "Sesi login tidak valid.", status: 401 };
  }

  const { data: profile, error: profileError } = await adminClient
    .from("profiles")
    .select("role")
    .eq("id", userData.user.id)
    .single();

  if (
    profileError ||
    !["admin_editor", "super_admin"].includes(profile?.role)
  ) {
    return {
      error: "Kamu tidak memiliki akses Recruitment.",
      status: 403,
    };
  }

  return { adminClient, user: userData.user };
}

export async function GET(request) {
  try {
    const verified = await verifyAdmin(request);

    if (verified.error) {
      return NextResponse.json(
        { error: verified.error },
        { status: verified.status }
      );
    }

    const { data, error } = await verified.adminClient
      .from("recruitment_applications")
      .select(
        "id, full_name, nik, education, major, domicile, status, created_at, read_at, file_deleted_at"
      )
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Recruitment list error:", error);

      return NextResponse.json(
        { error: "Gagal memuat data pelamar." },
        { status: 500 }
      );
    }

    return NextResponse.json({ applications: data || [] });
  } catch (error) {
    console.error("Recruitment GET error:", error);

    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const verified = await verifyAdmin(request);

    if (verified.error) {
      return NextResponse.json(
        { error: verified.error },
        { status: verified.status }
      );
    }

    const body = await request.json();
    const id = String(body.id || "");
    const action = String(body.action || "");

    if (!id || !/^[0-9a-f-]{36}$/i.test(id)) {
      return NextResponse.json(
        { error: "ID lamaran tidak valid." },
        { status: 400 }
      );
    }

    const supabaseAdmin = verified.adminClient;

    const { data: application, error: fetchError } = await supabaseAdmin
      .from("recruitment_applications")
      .select("*")
      .eq("id", id)
      .single();

    if (fetchError || !application) {
      return NextResponse.json(
        { error: "Data lamaran tidak ditemukan." },
        { status: 404 }
      );
    }

    if (action === "download") {
      if (
        application.status !== "pending" ||
        !application.file_path ||
        application.file_deleted_at
      ) {
        return NextResponse.json(
          { error: "Berkas sudah tidak tersedia." },
          { status: 410 }
        );
      }

      const { data, error } = await supabaseAdmin.storage
        .from("recruitment-private")
        .createSignedUrl(application.file_path, 60);

      if (error || !data?.signedUrl) {
        console.error("Recruitment signed URL error:", error);

        return NextResponse.json(
          { error: "Gagal menyiapkan tautan unduhan." },
          { status: 500 }
        );
      }

      return NextResponse.json({ url: data.signedUrl });
    }

    if (action === "mark_read") {
      if (application.status === "read") {
        return NextResponse.json({
          success: true,
          message: "Lamaran sudah ditandai dibaca.",
        });
      }

      if (application.file_path) {
        const { error: deleteError } = await supabaseAdmin.storage
          .from("recruitment-private")
          .remove([application.file_path]);

        if (deleteError) {
          console.error("Recruitment file deletion error:", deleteError);

          return NextResponse.json(
            { error: "Gagal menghapus berkas. Status belum diubah." },
            { status: 500 }
          );
        }
      }

      const now = new Date().toISOString();

      const { error: updateError } = await supabaseAdmin
        .from("recruitment_applications")
        .update({
          status: "read",
          read_at: now,
          file_deleted_at: now,
        })
        .eq("id", id);

      if (updateError) {
        console.error("Recruitment status update error:", updateError);

        return NextResponse.json(
          {
            error:
              "Berkas telah dihapus, tetapi status gagal diperbarui. Hubungi administrator teknis.",
          },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        message: "Lamaran ditandai dibaca dan berkas berhasil dihapus.",
      });
    }

    return NextResponse.json(
      { error: "Aksi tidak dikenali." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Recruitment POST error:", error);

    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
