
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

function getClients() {
  const url = process.env.NEXT_PUBLIC_SUPABASE_URL;
  const anonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
  const serviceKey =
    process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY;

  if (!url || !anonKey || !serviceKey) {
    throw new Error("Konfigurasi Supabase belum lengkap.");
  }

  const authClient = createClient(url, anonKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  const adminClient = createClient(url, serviceKey, {
    auth: {
      persistSession: false,
      autoRefreshToken: false,
    },
  });

  return { authClient, adminClient };
}

async function verifyAdmin(request) {
  const authorization = request.headers.get("authorization");
  const token = authorization?.startsWith("Bearer ")
    ? authorization.slice(7)
    : null;

  if (!token) {
    return { error: "Sesi admin tidak ditemukan.", status: 401 };
  }

  const { authClient, adminClient } = getClients();

  const { data: userData, error: authError } =
    await authClient.auth.getUser(token);

  if (authError || !userData?.user) {
    return { error: "Sesi admin tidak valid.", status: 401 };
  }

  const { data: profile, error: profileError } = await adminClient
    .from("profiles")
    .select("role")
    .eq("id", userData.user.id)
    .maybeSingle();

  if (profileError) {
    console.error("Recruitment positions profile error:", profileError);

    return {
      error: "Gagal memverifikasi profil admin.",
      status: 500,
    };
  }

  if (!profile || !["admin_editor", "super_admin"].includes(profile.role)) {
    return {
      error: "Kamu tidak memiliki akses mengelola divisi.",
      status: 403,
    };
  }

  return { adminClient };
}

async function getPositions(adminClient) {
  const { data, error } = await adminClient
    .from("recruitment_positions")
    .select("id, name, is_active, created_at")
    .eq("is_active", true)
    .order("created_at", { ascending: true });

  if (error) {
    console.error("Load recruitment positions error:", error);
    throw new Error("Gagal mengambil daftar divisi.");
  }

  return data || [];
}

export async function GET(request) {
  try {
    const verification = await verifyAdmin(request);

    if (verification.error) {
      return NextResponse.json(
        { error: verification.error },
        { status: verification.status }
      );
    }

    const positions = await getPositions(verification.adminClient);

    return NextResponse.json({ positions });
  } catch (error) {
    console.error("Recruitment positions GET error:", error);

    return NextResponse.json(
      { error: error.message || "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}

export async function POST(request) {
  try {
    const verification = await verifyAdmin(request);

    if (verification.error) {
      return NextResponse.json(
        { error: verification.error },
        { status: verification.status }
      );
    }

    const { adminClient } = verification;
    const body = await request.json();
    const action = body.action;

    if (action === "create") {
      const name = String(body.name || "").trim();

      if (!name) {
        return NextResponse.json(
          { error: "Nama divisi wajib diisi." },
          { status: 400 }
        );
      }

      if (name.length > 100) {
        return NextResponse.json(
          { error: "Nama divisi maksimal 100 karakter." },
          { status: 400 }
        );
      }

      const { error: insertError } = await adminClient
        .from("recruitment_positions")
        .insert({
          name,
          is_active: true,
        });

      if (insertError) {
        if (insertError.code === "23505") {
          return NextResponse.json(
            { error: "Divisi tersebut sudah terdaftar." },
            { status: 409 }
          );
        }

        console.error("Create recruitment position error:", insertError);

        return NextResponse.json(
          { error: "Gagal menambahkan divisi." },
          { status: 500 }
        );
      }

      const positions = await getPositions(adminClient);

      return NextResponse.json({
        message: "Divisi berhasil ditambahkan.",
        positions,
      });
    }

    if (action === "delete") {
      const id = String(body.id || "").trim();

      if (!id) {
        return NextResponse.json(
          { error: "ID divisi tidak ditemukan." },
          { status: 400 }
        );
      }

      const { data: existing, error: findError } = await adminClient
        .from("recruitment_positions")
        .select("id")
        .eq("id", id)
        .maybeSingle();

      if (findError) {
        console.error("Find recruitment position error:", findError);

        return NextResponse.json(
          { error: "Gagal memeriksa divisi." },
          { status: 500 }
        );
      }

      if (!existing) {
        return NextResponse.json(
          { error: "Divisi tidak ditemukan." },
          { status: 404 }
        );
      }

      const { error: deleteError } = await adminClient
        .from("recruitment_positions")
        .delete()
        .eq("id", id);

      if (deleteError) {
        console.error("Delete recruitment position error:", deleteError);

        return NextResponse.json(
          { error: "Gagal menghapus divisi." },
          { status: 500 }
        );
      }

      const positions = await getPositions(adminClient);

      return NextResponse.json({
        message: "Divisi berhasil dihapus.",
        positions,
      });
    }

    return NextResponse.json(
      { error: "Aksi tidak dikenali." },
      { status: 400 }
    );
  } catch (error) {
    console.error("Recruitment positions POST error:", error);

    return NextResponse.json(
      { error: error.message || "Terjadi kesalahan server." },
      { status: 500 }
    );
  }
}
