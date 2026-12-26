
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
  const token = authorization.replace(/^Bearer\s+/i, "").trim();

  if (!token) {
    return { error: "Silakan login kembali.", status: 401 };
  }

  try {
    const { authClient, adminClient } = getClients();

    const { data: userData, error: authError } =
      await authClient.auth.getUser(token);

    if (authError || !userData?.user) {
      console.error("Recruitment auth verification failed:", {
        message: authError?.message,
      });

      return { error: "Sesi login tidak valid.", status: 401 };
    }

    const userId = userData.user.id;

    const { data: profile, error: profileError } = await adminClient
      .from("profiles")
      .select("id, email, role")
      .eq("id", userId)
      .maybeSingle();

    if (profileError) {
      console.error("Recruitment profile query failed:", {
        message: profileError.message,
        code: profileError.code,
        details: profileError.details,
        hint: profileError.hint,
      });

      return {
        error: "Gagal memverifikasi profil admin.",
        status: 500,
      };
    }

    if (!profile) {
      console.error("Recruitment profile not found:", { userId });

      return {
        error: "Profil admin tidak ditemukan.",
        status: 403,
      };
    }

    if (!["admin_editor", "super_admin"].includes(profile.role)) {
      return {
        error: "Role akun tidak memiliki akses Recruitment.",
        status: 403,
      };
    }

    return { adminClient, user: userData.user };
  } catch (error) {
    console.error("Recruitment verification error:", error);

    return {
      error: "Terjadi kesalahan saat memverifikasi akses admin.",
      status: 500,
    };
  }
}

export async function GET(request) {
  try {
    const auth = await verifyAdmin(request);

    if (auth.error) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      );
    }

    const { data, error } = await auth.adminClient
      .from("recruitment_applications")
      .select(
        "id, full_name, nik, phone, division, education, major, domicile, file_path, status, read_at, file_deleted_at, retained_at, created_at"
      )
      .order("created_at", { ascending: false });

    if (error) {
      console.error("Recruitment list error:", error);

      return NextResponse.json(
        { error: "Gagal mengambil data pendaftar." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      applications: data || [],
    });
  } catch (error) {
    console.error("Recruitment GET error:", error);

    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengambil data." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const auth = await verifyAdmin(request);

    if (auth.error) {
      return NextResponse.json(
        { error: auth.error },
        { status: auth.status }
      );
    }

    let body;

    try {
      body = await request.json();
    } catch {
      return NextResponse.json(
        { error: "Data permintaan tidak valid." },
        { status: 400 }
      );
    }

    const action = String(body.action || "").trim();
    const id = String(body.id || "").trim();

    if (!id) {
      return NextResponse.json(
        { error: "ID pendaftar tidak ditemukan." },
        { status: 400 }
      );
    }

    const { data: application, error: findError } =
      await auth.adminClient
        .from("recruitment_applications")
        .select("id, file_path, status, file_deleted_at, retained_at")
        .eq("id", id)
        .maybeSingle();

    if (findError) {
      console.error("Recruitment application lookup:", findError);

      return NextResponse.json(
        { error: "Gagal mencari data pendaftar." },
        { status: 500 }
      );
    }

    if (!application) {
      return NextResponse.json(
        { error: "Data pendaftar tidak ditemukan." },
        { status: 404 }
      );
    }

    // UNDUH BERKAS PDF
    if (action === "download") {
      if (application.file_deleted_at || !application.file_path) {
        return NextResponse.json(
          { error: "Berkas sudah dihapus atau tidak tersedia." },
          { status: 404 }
        );
      }

      const { data, error } = await auth.adminClient.storage
        .from("recruitment-private")
        .createSignedUrl(application.file_path, 300);

      if (error) {
        console.error("Recruitment download error:", error);

        return NextResponse.json(
          { error: "Gagal membuat tautan unduhan." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        url: data.signedUrl,
      });
    }

    // TANDAI SUDAH DIBACA
    if (action === "mark_read") {
      if (application.status === "read") {
        return NextResponse.json({
          success: true,
          message: "Lamaran sudah ditandai dibaca sebelumnya.",
        });
      }

      if (application.file_path && !application.file_deleted_at) {
        const { error: storageError } = await auth.adminClient.storage
          .from("recruitment-private")
          .remove([application.file_path]);

        if (storageError) {
          console.error("Recruitment file deletion error:", storageError);

          return NextResponse.json(
            { error: "Gagal menghapus berkas. Status belum diubah." },
            { status: 500 }
          );
        }
      }

      const now = new Date().toISOString();

      const { error: updateError } = await auth.adminClient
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
              "Berkas terhapus, tetapi status gagal diperbarui. Hubungi administrator.",
          },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        message: "Lamaran ditandai sudah dibaca.",
      });
    }

    // PERTAHANKAN DATA PELAMAR
    if (action === "retain") {
      if (application.retained_at) {
        return NextResponse.json({
          success: true,
          message: "Data pelamar sudah dipertahankan.",
        });
      }

      const { error: retainError } = await auth.adminClient
        .from("recruitment_applications")
        .update({
          retained_at: new Date().toISOString(),
        })
        .eq("id", id);

      if (retainError) {
        console.error("Recruitment retain error:", retainError);

        return NextResponse.json(
          { error: "Gagal mempertahankan data pelamar." },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        message: "Data pelamar berhasil dipertahankan.",
      });
    }

    // HAPUS DATA PELAMAR
    if (action === "delete") {
      // Hapus PDF terlebih dahulu jika masih tersimpan.
      if (application.file_path && !application.file_deleted_at) {
        const { error: storageError } = await auth.adminClient.storage
          .from("recruitment-private")
          .remove([application.file_path]);

        if (storageError) {
          console.error(
            "Recruitment permanent file deletion error:",
            storageError
          );

          return NextResponse.json(
            {
              error:
                "Gagal menghapus berkas PDF. Data pelamar belum dihapus.",
            },
            { status: 500 }
          );
        }
      }

      // Hapus data pelamar dari database.
      const { error: deleteError } = await auth.adminClient
        .from("recruitment_applications")
        .delete()
        .eq("id", id);

      if (deleteError) {
        console.error("Recruitment database deletion error:", deleteError);

        return NextResponse.json(
          {
            error:
              "Berkas PDF telah dihapus, tetapi data database gagal dihapus.",
          },
          { status: 500 }
        );
      }

      return NextResponse.json({
        success: true,
        message: "Data pelamar berhasil dihapus permanen.",
      });
    }

    return NextResponse.json(
      { error: "Aksi tidak dikenali." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Recruitment POST error:", error);

    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses permintaan." },
      { status: 500 }
    );
  }
}
