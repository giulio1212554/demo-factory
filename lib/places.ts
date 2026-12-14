import { PlaceData } from "@/types";

/**
 * Cerca un'attività con Google Places API (Text Search + Details)
 * Accetta nome, indirizzo, link Maps o place_id
 */
export async function fetchPlaceData(query: string): Promise<PlaceData | null> {
  const apiKey = process.env.GOOGLE_PLACES_API_KEY;
  if (!apiKey) {
    throw new Error("GOOGLE_PLACES_API_KEY non configurata");
  }

  const searchUrl = new URL("https://maps.googleapis.com/maps/api/place/textsearch/json");
  searchUrl.searchParams.set("query", query);
  searchUrl.searchParams.set("language", "it");
  searchUrl.searchParams.set("key", apiKey);

  const searchRes = await fetch(searchUrl.toString());
  const searchData = await searchRes.json();

  if (searchData.status !== "OK" || !searchData.results?.length) {
    return null;
  }

  const placeId = searchData.results[0].place_id;

  const detailsUrl = new URL("https://maps.googleapis.com/maps/api/place/details/json");
  detailsUrl.searchParams.set("place_id", placeId);
  detailsUrl.searchParams.set("language", "it");
  detailsUrl.searchParams.set(
    "fields",
    "name,formatted_address,formatted_phone_number,website,opening_hours,rating,user_ratings_total,reviews,photos,geometry,url,types"
  );
  detailsUrl.searchParams.set("key", apiKey);

  const detailsRes = await fetch(detailsUrl.toString());
  const detailsData = await detailsRes.json();

  if (detailsData.status !== "OK" || !detailsData.result) {
    return null;
  }

  const r = detailsData.result;

  const foto: string[] = [];
  if (r.photos?.length) {
    for (const photo of r.photos.slice(0, 5)) {
      const photoUrl = `https://maps.googleapis.com/maps/api/place/photo?maxwidth=1200&photo_reference=${photo.photo_reference}&key=${apiKey}`;
      foto.push(photoUrl);
    }
  }

  const recensioni =
    r.reviews?.slice(0, 5).map((rev: any) => ({
      autore: rev.author_name || "Utente",
      testo: rev.text || "",
      rating: rev.rating || 0,
      data: rev.relative_time_description,
    })) || [];

  const typeMap: Record<string, string> = {
    restaurant: "Ristorante",
    food: "Cibo",
    meal_takeaway: "Asporto",
    meal_delivery: "Consegna a domicilio",
    cafe: "Caffè",
    bar: "Bar",
    gym: "Palestra",
    health: "Salute",
    beauty_salon: "Centro estetico",
    hair_care: "Parrucchiere",
    dentist: "Dentista",
    doctor: "Medico",
  };

  const servizi = (r.types || [])
    .map((t: string) => typeMap[t])
    .filter(Boolean)
    .slice(0, 8);

  return {
    nome: r.name,
    indirizzo: r.formatted_address,
    telefono: r.formatted_phone_number,
    sito_web: r.website,
    orari: r.opening_hours?.weekday_text || [],
    valutazione: r.rating,
    numero_recensioni: r.user_ratings_total,
    foto,
    recensioni,
    servizi,
    place_id: placeId,
    maps_url: r.url,
    lat: r.geometry?.location?.lat,
    lng: r.geometry?.location?.lng,
  };
}
