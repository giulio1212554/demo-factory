import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function POST(req: NextRequest) {
  const supabase = createClient();

  try {
    const { demo_id, telefono } = await req.json();

    if (!demo_id) {
      return NextResponse.json({ error: "demo_id mancante" }, { status: 400 });
    }

    const { data: demo, error } = await supabase
      .from("demos")
      .select("*")
      .eq("id", demo_id)
      .single();

    if (error || !demo) {
      return NextResponse.json({ error: "Demo non trovata" }, { status: 404 });
    }

    const appUrl = process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000";
    const demoUrl = `${appUrl}/demo/${demo.slug}`;

    const testo = `Ciao! 👋

Ho preparato una piccola anteprima di come potrebbe essere il sito di *${demo.nome}*.

Puoi vederla qui (è attiva per 7 giorni):
${demoUrl}

Se ti piace o vuoi modifiche dimmi pure, sono a disposizione.

A presto!`;

    await supabase.from("messages").insert({
      demo_id: demo.id,
      testo,
    });

    if (demo.stato === "bozza") {
      await supabase
        .from("demos")
        .update({ stato: "inviata" })
        .eq("id", demo.id);
    }

    let phone = (telefono || demo.dati?.telefono || "").replace(/\D/g, "");
    if (phone && !phone.startsWith("39") && phone.length <= 10) {
      phone = "39" + phone;
    }

    const waLink = phone
      ? `https://wa.me/${phone}?text=${encodeURIComponent(testo)}`
      : `https://wa.me/?text=${encodeURIComponent(testo)}`;

    return NextResponse.json({
      testo,
      waLink,
      demoUrl,
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Errore generazione messaggio" },
      { status: 500 }
    );
  }
}
