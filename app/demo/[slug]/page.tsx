import { createClient } from "@/lib/supabase/server";
import { notFound, redirect } from "next/navigation";
import RestaurantTemplate from "@/components/templates/RestaurantTemplate";
import { PlaceData } from "@/types";

interface Props {
  params: { slug: string };
}

export default async function DemoPage({ params }: Props) {
  const supabase = createClient();

  const { data: demo, error } = await supabase
    .from("demos")
    .select("*")
    .eq("slug", params.slug)
    .single();

  if (error || !demo) {
    notFound();
  }

  if (new Date(demo.expires_at) < new Date()) {
    if (demo.stato !== "scaduta") {
      await supabase
        .from("demos")
        .update({ stato: "scaduta" })
        .eq("id", demo.id);
    }
    redirect(`/demo/${params.slug}/expired`);
  }

  if (demo.stato === "inviata") {
    await supabase
      .from("demos")
      .update({ stato: "aperta" })
      .eq("id", demo.id);
  }

  const dati = demo.dati as PlaceData;

  return <RestaurantTemplate dati={dati} slug={demo.slug} />;
}
