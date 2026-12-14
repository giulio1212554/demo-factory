import { PlaceData } from "@/types";
import { Phone, MapPin, Clock, Star, MessageCircle } from "lucide-react";

interface Props {
  dati: PlaceData;
  slug: string;
}

export default function RestaurantTemplate({ dati, slug }: Props) {
  const heroImage = dati.foto?.[0] || "https://images.unsplash.com/photo-1517248135467-4c7edcad34c4?w=1200";
  const waNumber = dati.telefono?.replace(/\D/g, "") || "";
  const waLink = waNumber
    ? `https://wa.me/${waNumber.startsWith("39") ? waNumber : "39" + waNumber}?text=${encodeURIComponent(
        `Ciao! Ho visto il vostro nuovo sito e vorrei maggiori informazioni.`
      )}`
    : null;

  return (
    <div className="min-h-screen bg-stone-50 text-stone-900">
      <section className="relative h-[70vh] min-h-[420px] flex items-end">
        <div
          className="absolute inset-0 bg-cover bg-center"
          style={{ backgroundImage: `url(${heroImage})` }}
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/40 to-black/20" />
        <div className="relative z-10 w-full max-w-5xl mx-auto px-6 pb-12 text-white">
          <p className="text-amber-300 text-sm font-medium tracking-widest uppercase mb-2">
            Ristorante
          </p>
          <h1 className="text-4xl md:text-5xl font-bold leading-tight mb-3">
            {dati.nome}
          </h1>
          {dati.valutazione && (
            <div className="flex items-center gap-2 text-amber-300 mb-4">
              <Star className="w-5 h-5 fill-current" />
              <span className="font-semibold">{dati.valutazione.toFixed(1)}</span>
              {dati.numero_recensioni && (
                <span className="text-white/70 text-sm">
                  ({dati.numero_recensioni} recensioni)
                </span>
              )}
            </div>
          )}
          {dati.indirizzo && (
            <p className="flex items-center gap-2 text-white/90 text-sm md:text-base">
              <MapPin className="w-4 h-4 shrink-0" />
              {dati.indirizzo}
            </p>
          )}
        </div>
      </section>

      <div className="sticky top-0 z-20 bg-white border-b border-stone-200 shadow-sm">
        <div className="max-w-5xl mx-auto px-4 py-3 flex flex-wrap gap-3 justify-center md:justify-end">
          {dati.telefono && (
            <a
              href={`tel:${dati.telefono}`}
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-stone-900 text-white text-sm font-medium hover:bg-stone-800 transition"
            >
              <Phone className="w-4 h-4" />
              Chiama
            </a>
          )}
          {waLink && (
            <a
              href={waLink}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full bg-emerald-600 text-white text-sm font-medium hover:bg-emerald-500 transition"
            >
              <MessageCircle className="w-4 h-4" />
              WhatsApp
            </a>
          )}
          {dati.maps_url && (
            <a
              href={dati.maps_url}
              target="_blank"
              rel="noopener noreferrer"
              className="inline-flex items-center gap-2 px-4 py-2.5 rounded-full border border-stone-300 text-stone-700 text-sm font-medium hover:bg-stone-50 transition"
            >
              <MapPin className="w-4 h-4" />
              Indicazioni
            </a>
          )}
        </div>
      </div>

      <main className="max-w-5xl mx-auto px-6 py-12 space-y-16">
        <section>
          <h2 className="text-2xl font-bold mb-4">Benvenuti da {dati.nome}</h2>
          <p className="text-stone-600 leading-relaxed max-w-2xl">
            Scopri la nostra cucina e l'atmosfera unica. Prenota un tavolo o
            contattaci direttamente per qualsiasi informazione.
          </p>
        </section>

        {dati.servizi && dati.servizi.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold mb-6">Cosa offriamo</h2>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
              {dati.servizi.map((s) => (
                <div
                  key={s}
                  className="bg-white border border-stone-200 rounded-xl px-4 py-3 text-center text-sm font-medium shadow-sm"
                >
                  {s}
                </div>
              ))}
            </div>
          </section>
        )}

        {dati.foto && dati.foto.length > 1 && (
          <section>
            <h2 className="text-2xl font-bold mb-6">Galleria</h2>
            <div className="grid grid-cols-2 md:grid-cols-3 gap-3">
              {dati.foto.slice(0, 6).map((src, i) => (
                <div
                  key={i}
                  className="aspect-[4/3] rounded-xl overflow-hidden bg-stone-200"
                >
                  <img
                    src={src}
                    alt={`${dati.nome} foto ${i + 1}`}
                    className="w-full h-full object-cover"
                    loading="lazy"
                  />
                </div>
              ))}
            </div>
          </section>
        )}

        {dati.recensioni && dati.recensioni.length > 0 && (
          <section>
            <h2 className="text-2xl font-bold mb-6">Cosa dicono i clienti</h2>
            <div className="grid md:grid-cols-2 gap-4">
              {dati.recensioni.map((r, i) => (
                <div
                  key={i}
                  className="bg-white border border-stone-200 rounded-xl p-5 shadow-sm"
                >
                  <div className="flex items-center gap-1 text-amber-500 mb-2">
                    {Array.from({ length: 5 }).map((_, j) => (
                      <Star
                        key={j}
                        className={`w-4 h-4 ${j < r.rating ? "fill-current" : "text-stone-300"}`}
                      />
                    ))}
                  </div>
                  <p className="text-stone-700 text-sm leading-relaxed mb-3 line-clamp-4">
                    “{r.testo}”
                  </p>
                  <p className="text-xs text-stone-500 font-medium">
                    {r.autore}
                    {r.data ? ` · ${r.data}` : ""}
                  </p>
                </div>
              ))}
            </div>
          </section>
        )}

        <section className="grid md:grid-cols-2 gap-8">
          {dati.orari && dati.orari.length > 0 && (
            <div>
              <h2 className="text-xl font-bold mb-4 flex items-center gap-2">
                <Clock className="w-5 h-5" />
                Orari
              </h2>
              <ul className="space-y-2 text-sm text-stone-600">
                {dati.orari.map((o) => (
                  <li key={o} className="flex justify-between border-b border-stone-100 pb-2">
                    <span>{o}</span>
                  </li>
                ))}
              </ul>
            </div>
          )}

          <div>
            <h2 className="text-xl font-bold mb-4">Contatti</h2>
            <div className="space-y-3 text-sm text-stone-600">
              {dati.indirizzo && (
                <p className="flex items-start gap-2">
                  <MapPin className="w-4 h-4 mt-0.5 shrink-0" />
                  {dati.indirizzo}
                </p>
              )}
              {dati.telefono && (
                <p className="flex items-center gap-2">
                  <Phone className="w-4 h-4 shrink-0" />
                  <a href={`tel:${dati.telefono}`} className="hover:underline">
                    {dati.telefono}
                  </a>
                </p>
              )}
              {dati.sito_web && (
                <p>
                  <a
                    href={dati.sito_web}
                    target="_blank"
                    rel="noopener noreferrer"
                    className="text-amber-700 hover:underline"
                  >
                    Sito web ufficiale
                  </a>
                </p>
              )}
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-stone-200 bg-white py-8 text-center text-xs text-stone-400">
        <p>
          Questa è una demo realizzata per {dati.nome}.{" "}
          <span className="text-stone-500">Sito non ufficiale.</span>
        </p>
      </footer>

      <script
        dangerouslySetInnerHTML={{
          __html: `
            (function(){
              var start = Date.now();
              var slug = ${JSON.stringify(slug)};
              window.addEventListener('beforeunload', function(){
                var duration = Math.round((Date.now() - start) / 1000);
                navigator.sendBeacon('/api/track', JSON.stringify({
                  slug: slug,
                  duration: duration,
                  user_agent: navigator.userAgent
                }));
              });
              fetch('/api/track', {
                method: 'POST',
                headers: {'Content-Type': 'application/json'},
                body: JSON.stringify({ slug: slug, duration: 0, user_agent: navigator.userAgent })
              }).catch(function(){});
            })();
          `,
        }}
      />
    </div>
  );
}
