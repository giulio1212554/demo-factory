import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@supabase/supabase-js";

const supabaseAdmin = createClient(
  process.env.NEXT_PUBLIC_SUPABASE_URL!,
  process.env.SUPABASE_SERVICE_ROLE_KEY!
);

export async function POST(req: NextRequest) {
  try {
    const body = await req.json();
    const { slug, duration = 0, user_agent } = body;

    if (!slug) {
      return NextResponse.json({ error: "slug mancante" }, { status: 400 });
    }

    const { data: demo } = await supabaseAdmin
      .from("demos")
      .select("id, stato")
      .eq("slug", slug)
      .single();

    if (!demo) {
      return NextResponse.json({ error: "demo non trovata" }, { status: 404 });
    }

    await supabaseAdmin.from("visits").insert({
      demo_id: demo.id,
      duration: Math.max(0, Math.round(duration)),
      user_agent: user_agent?.slice(0, 300) || null,
    });

    const { count } = await supabaseAdmin
      .from("visits")
      .select("*", { count: "exact", head: true })
      .eq("demo_id", demo.id);

    if (
      count &&
      count >= 3 &&
      demo.stato !== "risposto" &&
      demo.stato !== "lead_caldo"
    ) {
      await supabaseAdmin
        .from("demos")
        .update({ stato: "lead_caldo" })
        .eq("id", demo.id);
    } else if (demo.stato === "inviata") {
      await supabaseAdmin
        .from("demos")
        .update({ stato: "aperta" })
        .eq("id", demo.id);
    }

    return NextResponse.json({ ok: true });
  } catch (err) {
    console.error("Track error:", err);
    return NextResponse.json({ error: "errore tracking" }, { status: 500 });
  }
}
