import { NextRequest, NextResponse } from "next/server";
import { fetchPlaceData } from "@/lib/places";

export async function POST(req: NextRequest) {
  try {
    const { query } = await req.json();

    if (!query || typeof query !== "string" || query.trim().length < 3) {
      return NextResponse.json(
        { error: "Inserisci almeno 3 caratteri (nome o link Google Maps)" },
        { status: 400 }
      );
    }

    const data = await fetchPlaceData(query.trim());

    if (!data) {
      return NextResponse.json(
        { error: "Attività non trovata. Prova con un nome più preciso o un link Google Maps." },
        { status: 404 }
      );
    }

    return NextResponse.json({ data });
  } catch (err: any) {
    console.error("Places error:", err);
    return NextResponse.json(
      { error: err.message || "Errore durante l'estrazione dei dati" },
      { status: 500 }
    );
  }
}
