
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { randomUUID } from "crypto";

export const runtime = "nodejs";

export async function POST(request) {
  try {
    const body = await request.json();

    const full_name = String(body.full_name || "").trim();
    const nik = String(body.nik || "").trim();
    const education = String(body.education || "").trim();
    const domicile = String(body.domicile || "").trim();

    if (!full_name || !nik || !education || !domicile) {
      return NextResponse.json(
        { error: "Lengkapi seluruh data wajib terlebih dahulu." },
        { status: 400 }
      );
    }

    if (!/^\d{16}$/.test(nik)) {
      return NextResponse.json(
        { error: "NIK harus terdiri dari 16 angka." },
        { status: 400 }
      );
    }

    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !serviceKey) {
      return NextResponse.json(
        { error: "Konfigurasi server belum lengkap." },
        { status: 500 }
      );
    }

    const supabaseAdmin = createClient(supabaseUrl, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const path = `applications/${randomUUID()}.pdf`;

    const { data, error } = await supabaseAdmin.storage
      .from("recruitment-private")
      .createSignedUploadUrl(path);

    if (error) {
      console.error("Recruitment signed upload error:", error);

      return NextResponse.json(
        { error: "Gagal menyiapkan unggahan berkas." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      path,
      token: data.token,
    });
  } catch (error) {
    console.error("Recruitment upload URL error:", error);

    return NextResponse.json(
      { error: "Terjadi kesalahan pada server." },
      { status: 500 }
    );
  }
}
