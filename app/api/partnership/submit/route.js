
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const allowedFields = [
  "institution_name",
  "institution_address",
  "subject",
  "cooperation_type",
  "scope_first_party",
  "scope_second_party",
  "implementation_period",
  "implementation_location",
  "purpose_benefit",
  "contact_name",
  "contact_position",
  "contact_phone",
  "contact_email",
  "signatory_name",
  "signatory_position",
];

const requiredFields = allowedFields.filter(
  (field) => field !== "institution_address"
);

const limits = {
  institution_name: 200,
  institution_address: 1000,
  subject: 250,
  cooperation_type: 2000,
  scope_first_party: 2000,
  scope_second_party: 2000,
  implementation_period: 200,
  implementation_location: 250,
  purpose_benefit: 3000,
  contact_name: 150,
  contact_position: 150,
  contact_phone: 30,
  contact_email: 200,
  signatory_name: 150,
  signatory_position: 150,
};

export async function POST(request) {
  try {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const serviceKey =
      process.env.SUPABASE_SERVICE_ROLE_KEY ||
      process.env.SUPABASE_SECRET_KEY;

    if (!supabaseUrl || !serviceKey) {
      console.error("Partnership API: Supabase server credentials are missing.");

      return NextResponse.json(
        { error: "Layanan pengajuan belum dikonfigurasi." },
        { status: 500 }
      );
    }

    const body = await request.json();

    if (!body || typeof body !== "object" || Array.isArray(body)) {
      return NextResponse.json(
        { error: "Format pengajuan tidak valid." },
        { status: 400 }
      );
    }

    const payload = {};

    for (const field of allowedFields) {
      const value = body[field];

      if (value === undefined || value === null) {
        payload[field] = "";
      } else if (typeof value !== "string") {
        return NextResponse.json(
          { error: `Format kolom ${field} tidak valid.` },
          { status: 400 }
        );
      } else {
        payload[field] = value.trim();
      }

      if (payload[field].length > limits[field]) {
        return NextResponse.json(
          { error: `Kolom ${field} melebihi batas karakter.` },
          { status: 400 }
        );
      }
    }

    const missingFields = requiredFields.filter(
      (field) => !payload[field]
    );

    if (missingFields.length > 0) {
      return NextResponse.json(
        { error: "Mohon lengkapi seluruh kolom yang wajib diisi." },
        { status: 400 }
      );
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(payload.contact_email)) {
      return NextResponse.json(
        { error: "Format alamat email tidak valid." },
        { status: 400 }
      );
    }

    const supabase = createClient(supabaseUrl, serviceKey, {
      auth: {
        autoRefreshToken: false,
        persistSession: false,
      },
    });

    const { data, error } = await supabase
      .from("partnership_applications")
      .insert({
        ...payload,
        status: "waiting",
        admin_notes: null,
      })
      .select(
        "id, letter_number, institution_name, subject, created_at, status"
      )
      .single();

    if (error) {
      console.error("Partnership insert error:", error);

      return NextResponse.json(
        { error: "Pengajuan belum berhasil disimpan. Silakan coba kembali." },
        { status: 500 }
      );
    }

    return NextResponse.json(
      {
        success: true,
        message: "Pengajuan kerja sama berhasil dikirim.",
        application: data,
      },
      { status: 201 }
    );
  } catch (error) {
    console.error("Partnership API error:", error);

    return NextResponse.json(
      { error: "Terjadi kesalahan saat memproses pengajuan." },
      { status: 500 }
    );
  }
}
