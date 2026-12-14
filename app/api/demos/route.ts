import { NextRequest, NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { slugify, addDays } from "@/lib/utils";
import { PlaceData } from "@/types";

export async function GET() {
  const supabase = createClient();

  const { data, error } = await supabase
    .from("demos")
    .select("*, visits(count)")
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: error.message }, { status: 500 });
  }

  const demos = (data || []).map((d: any) => ({
    ...d,
    visite_count: d.visits?.[0]?.count ?? 0,
    visits: undefined,
  }));

  return NextResponse.json({ demos });
}

export async function POST(req: NextRequest) {
  const supabase = createClient();

  try {
    const body = await req.json();
    const { nome, categoria, dati, template = "ristorante" } = body as {
      nome: string;
      categoria: string;
      dati: PlaceData;
      template?: string;
    };

    if (!nome || !categoria || !dati) {
      return NextResponse.json(
        { error: "nome, categoria e dati sono obbligatori" },
        { status: 400 }
      );
    }

    const {
      data: { user },
    } = await supabase.auth.getUser();

    let baseSlug = slugify(nome);
    let slug = baseSlug;
    let attempt = 0;

    while (attempt < 10) {
      const { data: existing } = await supabase
        .from("demos")
        .select("id")
        .eq("slug", slug)
        .maybeSingle();

      if (!existing) break;
      attempt++;
      slug = `${baseSlug}-${attempt}`;
    }

    const expires_at = addDays(new Date(), 7).toISOString();

    const { data: demo, error } = await supabase
      .from("demos")
      .insert({
        slug,
        nome,
        categoria,
        dati,
        template,
        stato: "bozza",
        expires_at,
        user_id: user?.id || null,
      })
      .select()
      .single();

    if (error) {
      return NextResponse.json({ error: error.message }, { status: 500 });
    }

    return NextResponse.json({ demo });
  } catch (err: any) {
    return NextResponse.json(
      { error: err.message || "Errore creazione demo" },
      { status: 500 }
    );
  }
}
