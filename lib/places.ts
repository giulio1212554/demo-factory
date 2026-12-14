import { PlaceData } from "@/types";

/**
 * Cerca un'attività con SerpAPI (Google Maps)
 * Accetta nome, indirizzo, o query generica
 */
export async function fetchPlaceData(query: string): Promise<PlaceData | null> {
  const apiKey = process.env.SERPAPI_KEY;
  if (!apiKey) {
    throw new Error("SERPAPI_KEY non configurata");
  }

  const searchUrl = new URL("https://serpapi.com/search.json");
  searchUrl.searchParams.set("engine", "google_maps");
  searchUrl.searchParams.set("type", "search");
  searchUrl.searchParams.set("q", query);
  searchUrl.searchParams.set("hl", "it");
  searchUrl.searchParams.set("api_key", apiKey);

  const searchRes = await fetch(searchUrl.toString());
  const searchData = await searchRes.json();

  if (searchData.error) {
    throw new Error(searchData.error);
  }

  const localResults = searchData.local_results || searchData.place_results;
  if (!localResults || (Array.isArray(localResults) && localResults.length === 0)) {
    if (searchData.place_results && !Array.isArray(searchData.place_results)) {
      return mapPlaceResult(searchData.place_results, apiKey);
    }
    return null;
  }

  const first = Array.isArray(localResults) ? localResults[0] : localResults;
  const placeId = first.place_id;
  const dataId = first.data_id;

  if (placeId || dataId) {
    const detailsUrl = new URL("https://serpapi.com/search.json");
    detailsUrl.searchParams.set("engine", "google_maps");
    detailsUrl.searchParams.set("type", "place");
    detailsUrl.searchParams.set("hl", "it");
    detailsUrl.searchParams.set("api_key", apiKey);
    if (placeId) {
      detailsUrl.searchParams.set("place_id", placeId);
    } else if (dataId) {
      detailsUrl.searchParams.set("data", dataId);
    }

    const detailsRes = await fetch(detailsUrl.toString());
    const detailsData = await detailsRes.json();

    if (detailsData.place_results) {
      return mapPlaceResult(detailsData.place_results, apiKey, first);
    }
  }

  return mapLocalResult(first);
}

function mapPlaceResult(r: any, apiKey: string, fallback?: any): PlaceData {
  const foto: string[] = [];
  if (r.thumbnail) foto.push(r.thumbnail);
  if (r.images && Array.isArray(r.images)) {
    for (const img of r.images.slice(0, 5)) {
      if (img.thumbnail || img.serpapi_thumbnail) {
        foto.push(img.thumbnail || img.serpapi_thumbnail);
      }
    }
  }
  if (foto.length === 0 && fallback?.thumbnail) {
    foto.push(fallback.thumbnail);
  }

  let recensioni: PlaceData["recensioni"] = [];
  const userReviews =
    r.user_reviews?.most_relevant ||
    r.user_reviews?.summary ||
    r.reviews ||
    [];
  if (Array.isArray(userReviews)) {
    recensioni = userReviews.slice(0, 5).map((rev: any) => ({
      autore: rev.user?.name || rev.username || rev.author || "Utente",
      testo: rev.description || rev.snippet || rev.text || "",
      rating: rev.rating || 0,
      data: rev.date || rev.iso_date,
    }));
  }

  const orari: string[] = [];
  if (r.hours) {
    if (Array.isArray(r.hours)) {
      for (const h of r.hours) {
        if (typeof h === "string") orari.push(h);
        else if (h.day || h.hours) orari.push(`${h.day || ""}: ${h.hours || h}`.trim());
      }
    } else if (typeof r.hours === "object") {
      for (const [day, hours] of Object.entries(r.hours)) {
        orari.push(`${day}: ${hours}`);
      }
    }
  }
  if (r.operating_hours && typeof r.operating_hours === "object") {
    for (const [day, hours] of Object.entries(r.operating_hours)) {
      orari.push(`${day}: ${hours}`);
    }
  }

  const servizi: string[] = [];
  if (r.type) {
    const types = Array.isArray(r.type) ? r.type : [r.type];
    servizi.push(...types.slice(0, 4));
  }
  if (r.extensions) {
    for (const group of r.extensions) {
      if (Array.isArray(group)) {
        servizi.push(...group.slice(0, 3).map(String));
      } else if (typeof group === "object") {
        for (const vals of Object.values(group)) {
          if (Array.isArray(vals)) servizi.push(...vals.slice(0, 2).map(String));
        }
      }
    }
  }

  return {
    nome: r.title || r.name || fallback?.title || "Attività",
    indirizzo: r.address || fallback?.address,
    telefono: r.phone || r.phone_number || fallback?.phone,
    sito_web: r.website || r.links?.website || fallback?.website,
    orari: orari.slice(0, 14),
    valutazione: r.rating || fallback?.rating,
    numero_recensioni: r.reviews || r.user_reviews_total || fallback?.reviews,
    foto: foto.slice(0, 6),
    recensioni,
    servizi: Array.from(new Set(servizi)).slice(0, 8),
    place_id: r.place_id || fallback?.place_id,
    maps_url: r.link || (r.title
      ? `https://www.google.com/maps/search/?api=1&query=${encodeURIComponent(r.title || r.name || "")}&query_place_id=${r.place_id || ""}`
      : undefined),
    lat: r.gps_coordinates?.latitude || fallback?.gps_coordinates?.latitude,
    lng: r.gps_coordinates?.longitude || fallback?.gps_coordinates?.longitude,
  };
}

function mapLocalResult(r: any): PlaceData {
  return {
    nome: r.title || r.name || "Attività",
    indirizzo: r.address,
    telefono: r.phone,
    sito_web: r.website,
    orari: [],
    valutazione: r.rating,
    numero_recensioni: r.reviews,
    foto: r.thumbnail ? [r.thumbnail] : [],
    recensioni: [],
    servizi: r.type ? (Array.isArray(r.type) ? r.type : [r.type]) : [],
    place_id: r.place_id,
    maps_url: r.link,
    lat: r.gps_coordinates?.latitude,
    lng: r.gps_coordinates?.longitude,
  };
}
