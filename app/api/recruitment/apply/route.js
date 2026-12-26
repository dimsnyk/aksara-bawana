
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY ||
    process.env.SUPABASE_SECRET_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

export async function POST(request) {
  try {
    const body = await request.json();

    const full_name = String(body.full_name || "").trim();
    const nik = String(body.nik || "").trim();
    const phone = String(body.phone || "").trim();
    const education = String(body.education || "").trim();
    const major = String(body.major || "").trim();
    const domicile = String(body.domicile || "").trim();
    const division = String(body.division || "").trim();
    const file_path = String(body.file_path || "").trim();

    if (
      !full_name ||
      !nik ||
      !phone ||
      !education ||
      !domicile ||
      !division ||
      !file_path
    ) {
      return NextResponse.json(
        { error: "Lengkapi seluruh data wajib." },
        { status: 400 }
      );
    }

    if (!/^\d{16}$/.test(nik)) {
      return NextResponse.json(
        { error: "NIK harus terdiri dari 16 angka." },
        { status: 400 }
      );
    }

    const normalizedPhone = phone.replace(/[\s-]/g, "");

    if (!/^\+?\d{8,15}$/.test(normalizedPhone)) {
      return NextResponse.json(
        { error: "Nomor HP tidak valid." },
        { status: 400 }
      );
    }

    if (
      !/^applications\/[0-9a-f-]{36}\.pdf$/i.test(file_path)
    ) {
      return NextResponse.json(
        { error: "Lokasi berkas tidak valid." },
        { status: 400 }
      );
    }

    // Pastikan divisi tersedia dan masih aktif.
    const { data: position, error: positionError } =
      await supabaseAdmin
        .from("recruitment_positions")
        .select("id")
        .eq("name", division)
        .eq("is_active", true)
        .maybeSingle();

    if (positionError) {
      console.error("Recruitment position verification:", positionError);

      return NextResponse.json(
        { error: "Divisi belum dapat diverifikasi." },
        { status: 500 }
      );
    }

    if (!position) {
      return NextResponse.json(
        { error: "Divisi yang dipilih tidak tersedia." },
        { status: 400 }
      );
    }

    const fileName = file_path.split("/").pop();

    const { data: files, error: listError } =
      await supabaseAdmin.storage
        .from("recruitment-private")
        .list("applications", {
          search: fileName,
          limit: 10,
        });

    if (listError) {
      console.error("Recruitment file verification:", listError);

      return NextResponse.json(
        { error: "Berkas belum dapat diverifikasi." },
        { status: 500 }
      );
    }

    const uploadedFile = files?.find(
      (file) =>
        file.name === fileName &&
        Number(file.metadata?.size || 0) > 0 &&
        Number(file.metadata?.size || 0) <= 10 * 1024 * 1024
    );

    if (!uploadedFile) {
      return NextResponse.json(
        { error: "Berkas PDF tidak ditemukan atau ukurannya tidak valid." },
        { status: 400 }
      );
    }

    const { error: insertError } = await supabaseAdmin
      .from("recruitment_applications")
      .insert({
        full_name,
        nik,
        phone: normalizedPhone,
        education,
        major: major || null,
        domicile,
        division,
        file_path,
        status: "pending",
      });

    if (insertError) {
      console.error("Recruitment database insert:", insertError);

      return NextResponse.json(
        { error: "Gagal menyimpan data lamaran." },
        { status: 500 }
      );
    }

    return NextResponse.json({
      success: true,
      message: "Lamaran berhasil dikirim.",
    });
  } catch (error) {
    console.error("Recruitment application error:", error);

    return NextResponse.json(
      { error: "Terjadi kesalahan saat mengirim lamaran." },
      { status: 500 }
    );
  }
}
