"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { PlaceData, Categoria } from "@/types";
import { ArrowLeft, Search, Loader2, Check } from "lucide-react";

const CATEGORIE: { value: Categoria; label: string }[] = [
  { value: "ristorante", label: "Ristorante / Bar" },
  { value: "palestra", label: "Palestra" },
  { value: "dentista", label: "Dentista" },
  { value: "estetico", label: "Centro estetico" },
];

export default function NewDemoPage() {
  const router = useRouter();
  const [step, setStep] = useState<1 | 2 | 3>(1);
  const [query, setQuery] = useState("");
  const [categoria, setCategoria] = useState<Categoria>("ristorante");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [placeData, setPlaceData] = useState<PlaceData | null>(null);
  const [creating, setCreating] = useState(false);

  async function searchPlace() {
    if (query.trim().length < 3) {
      setError("Inserisci almeno 3 caratteri");
      return;
    }
    setLoading(true);
    setError("");
    try {
      const res = await fetch("/api/places", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ query: query.trim() }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Errore");
        return;
      }
      setPlaceData(json.data);
      setStep(2);
    } catch {
      setError("Errore di connessione");
    } finally {
      setLoading(false);
    }
  }

  async function createDemo() {
    if (!placeData) return;
    setCreating(true);
    setError("");
    try {
      const res = await fetch("/api/demos", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nome: placeData.nome,
          categoria,
          dati: placeData,
          template: categoria === "ristorante" ? "ristorante" : "ristorante",
        }),
      });
      const json = await res.json();
      if (!res.ok) {
        setError(json.error || "Errore creazione");
        return;
      }
      setStep(3);
      setTimeout(() => router.push("/"), 1500);
    } catch {
      setError("Errore di connessione");
    } finally {
      setCreating(false);
    }
  }

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200">
        <div className="max-w-2xl mx-auto px-4 py-4 flex items-center gap-3">
          <Link href="/" className="p-2 rounded-lg hover:bg-slate-100">
            <ArrowLeft className="w-5 h-5" />
          </Link>
          <h1 className="font-semibold text-slate-900">Nuova demo</h1>
        </div>
      </header>

      <main className="max-w-2xl mx-auto px-4 py-8">
        <div className="flex items-center gap-2 mb-8">
          {[1, 2, 3].map((s) => (
            <div
              key={s}
              className={`h-1.5 flex-1 rounded-full ${
                s <= step ? "bg-blue-600" : "bg-slate-200"
              }`}
            />
          ))}
        </div>

        {step === 1 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Nome attività o link Google Maps
              </label>
              <input
                type="text"
                value={query}
                onChange={(e) => setQuery(e.target.value)}
                placeholder="Es. Ristorante Da Mario Roma oppure link Maps"
                className="w-full px-4 py-3 rounded-xl border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
                onKeyDown={(e) => e.key === "Enter" && searchPlace()}
              />
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-700 mb-1.5">
                Categoria
              </label>
              <div className="grid grid-cols-2 gap-2">
                {CATEGORIE.map((c) => (
                  <button
                    key={c.value}
                    type="button"
                    onClick={() => setCategoria(c.value)}
                    className={`px-3 py-2.5 rounded-xl text-sm font-medium border transition ${
                      categoria === c.value
                        ? "bg-blue-600 text-white border-blue-600"
                        : "bg-white text-slate-700 border-slate-200 hover:bg-slate-50"
                    }`}
                  >
                    {c.label}
                  </button>
                ))}
              </div>
            </div>

            {error && (
              <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}

            <button
              onClick={searchPlace}
              disabled={loading}
              className="w-full flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-500 disabled:opacity-60 transition"
            >
              {loading ? (
                <>
                  <Loader2 className="w-4 h-4 animate-spin" />
                  Cerco su Google Places...
                </>
              ) : (
                <>
                  <Search className="w-4 h-4" />
                  Cerca e continua
                </>
              )}
            </button>
          </div>
        )}

        {step === 2 && placeData && (
          <div className="bg-white border border-slate-200 rounded-2xl p-6 shadow-sm space-y-5">
            <h2 className="font-semibold text-lg">Anteprima dati estratti</h2>
            <p className="text-sm text-slate-500">
              Controlla e modifica se necessario prima di generare la demo.
            </p>

            <div className="space-y-3 text-sm">
              <Field label="Nome" value={placeData.nome} onChange={(v) => setPlaceData({ ...placeData, nome: v })} />
              <Field label="Indirizzo" value={placeData.indirizzo || ""} onChange={(v) => setPlaceData({ ...placeData, indirizzo: v })} />
              <Field label="Telefono" value={placeData.telefono || ""} onChange={(v) => setPlaceData({ ...placeData, telefono: v })} />
              <Field label="Sito web" value={placeData.sito_web || ""} onChange={(v) => setPlaceData({ ...placeData, sito_web: v })} />
            </div>

            {placeData.foto?.[0] && (
              <div>
                <p className="text-xs text-slate-500 mb-2">Foto principale</p>
                <img
                  src={placeData.foto[0]}
                  alt="Preview"
                  className="w-full h-40 object-cover rounded-xl"
                />
              </div>
            )}

            {placeData.valutazione && (
              <p className="text-sm text-slate-600">
                ⭐ {placeData.valutazione.toFixed(1)}
                {placeData.numero_recensioni
                  ? ` · ${placeData.numero_recensioni} recensioni`
                  : ""}
              </p>
            )}

            {error && (
              <p className="text-sm text-red-600 bg-red-50 px-3 py-2 rounded-lg">
                {error}
              </p>
            )}

            <div className="flex gap-3">
              <button
                onClick={() => setStep(1)}
                className="flex-1 py-3 rounded-xl border border-slate-200 text-sm font-medium hover:bg-slate-50"
              >
                Indietro
              </button>
              <button
                onClick={createDemo}
                disabled={creating}
                className="flex-1 flex items-center justify-center gap-2 py-3 rounded-xl bg-blue-600 text-white font-medium hover:bg-blue-500 disabled:opacity-60"
              >
                {creating ? (
                  <Loader2 className="w-4 h-4 animate-spin" />
                ) : (
                  <Check className="w-4 h-4" />
                )}
                Genera demo
              </button>
            </div>
          </div>
        )}

        {step === 3 && (
          <div className="bg-white border border-slate-200 rounded-2xl p-8 shadow-sm text-center">
            <div className="w-16 h-16 bg-emerald-100 text-emerald-600 rounded-full flex items-center justify-center mx-auto mb-4 text-2xl">
              ✓
            </div>
            <h2 className="text-xl font-bold mb-2">Demo creata!</h2>
            <p className="text-slate-500 text-sm">
              Ti porto alla dashboard...
            </p>
          </div>
        )}
      </main>
    </div>
  );
}

function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <div>
      <label className="block text-xs font-medium text-slate-500 mb-1">
        {label}
      </label>
      <input
        type="text"
        value={value}
        onChange={(e) => onChange(e.target.value)}
        className="w-full px-3 py-2 rounded-lg border border-slate-200 text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
      />
    </div>
  );
}
