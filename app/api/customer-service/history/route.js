
import { NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";
import { createHash } from "crypto";

export const runtime = "nodejs";
export const dynamic = "force-dynamic";

const supabase = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL,
  process.env.SUPABASE_SERVICE_ROLE_KEY,
  {
    auth: {
      autoRefreshToken: false,
      persistSession: false,
    },
  }
);

function hashToken(token) {
  return createHash("sha256").update(token).digest("hex");
}

export async function GET(request) {
  try {
    if (!process.env.SUPABASE_SERVICE_ROLE_KEY) {
      return NextResponse.json(
        { error: "Konfigurasi server belum lengkap." },
        { status: 500 }
      );
    }

    const { searchParams } = new URL(request.url);
    const token = searchParams.get("token") || "";

    if (token.length < 20 || token.length > 200) {
      return NextResponse.json(
        { error: "Token pengunjung tidak valid." },
        { status: 400 }
      );
    }

    const tokenHash = hashToken(token);

    const { data: conversation, error: conversationError } =
      await supabase
        .from("cs_conversations")
        .select("id, visitor_name, status, last_activity_at")
        .eq("visitor_token_hash", tokenHash)
        .maybeSingle();

    if (conversationError) {
      throw conversationError;
    }

    if (!conversation) {
      return NextResponse.json(
        {
          conversation: null,
          messages: [],
        },
        {
          headers: { "Cache-Control": "no-store" },
        }
      );
    }

    const { data: messages, error: messagesError } = await supabase
      .from("cs_messages")
      .select("id, sender, message, created_at")
      .eq("conversation_id", conversation.id)
      .order("created_at", { ascending: true })
      .limit(100);

    if (messagesError) {
      throw messagesError;
    }

    return NextResponse.json(
      {
        conversation,
        messages: messages || [],
      },
      {
        headers: { "Cache-Control": "no-store" },
      }
    );
  } catch (error) {
    console.error("Customer Service history error:", error);

    return NextResponse.json(
      { error: "Gagal mengambil riwayat percakapan." },
      { status: 500 }
    );
  }
}
