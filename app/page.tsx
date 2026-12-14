"use client";

import { useEffect, useState } from "react";
import Link from "next/link";
import { Demo, StatoDemo } from "@/types";
import { Plus, ExternalLink, MessageCircle, Flame, Eye } from "lucide-react";

const statoColors: Record<StatoDemo, string> = {
  bozza: "bg-slate-100 text-slate-700",
  inviata: "bg-blue-100 text-blue-700",
  aperta: "bg-indigo-100 text-indigo-700",
  lead_caldo: "bg-orange-100 text-orange-700",
  risposto: "bg-emerald-100 text-emerald-700",
  scaduta: "bg-red-100 text-red-600",
};

const statoLabel: Record<StatoDemo, string> = {
  bozza: "Bozza",
  inviata: "Inviata",
  aperta: "Aperta",
  lead_caldo: "Lead caldo",
  risposto: "Risposto",
  scaduta: "Scaduta",
};

export default function DashboardPage() {
  const [demos, setDemos] = useState<Demo[]>([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState<string>("tutti");
  const [search, setSearch] = useState("");

  useEffect(() => {
    fetchDemos();
  }, []);

  async function fetchDemos() {
    setLoading(true);
    try {
      const res = await fetch("/api/demos");
      const json = await res.json();
      setDemos(json.demos || []);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  }

  async function generateWhatsApp(demoId: string) {
    const res = await fetch("/api/whatsapp", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ demo_id: demoId }),
    });
    const data = await res.json();
    if (data.waLink) {
      window.open(data.waLink, "_blank");
      fetchDemos();
    } else {
      alert(data.error || "Errore");
    }
  }

  const filtered = demos.filter((d) => {
    if (filter !== "tutti" && d.stato !== filter) return false;
    if (search && !d.nome.toLowerCase().includes(search.toLowerCase())) return false;
    return true;
  });

  return (
    <div className="min-h-screen bg-slate-50">
      <header className="bg-white border-b border-slate-200 sticky top-0 z-10">
        <div className="max-w-5xl mx-auto px-4 py-4 flex items-center justify-between">
          <div>
            <h1 className="text-xl font-bold text-slate-900">Demo Factory</h1>
            <p className="text-xs text-slate-500">Le tue demo per attività locali</p>
          </div>
          <Link
            href="/new"
            className="inline-flex items-center gap-2 px-4 py-2.5 rounded-xl bg-blue-600 text-white text-sm font-medium hover:bg-blue-500 transition shadow-sm"
          >
            <Plus className="w-4 h-4" />
            Nuova demo
          </Link>
        </div>
      </header>

      <main className="max-w-5xl mx-auto px-4 py-8">
        <div className="flex flex-col sm:flex-row gap-3 mb-6">
          <input
            type="search"
            placeholder="Cerca attività..."
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            className="flex-1 px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm focus:outline-none focus:ring-2 focus:ring-blue-500"
          />
          <select
            value={filter}
            onChange={(e) => setFilter(e.target.value)}
            className="px-4 py-2.5 rounded-xl border border-slate-200 bg-white text-sm"
          >
            <option value="tutti">Tutti gli stati</option>
            <option value="bozza">Bozza</option>
            <option value="inviata">Inviata</option>
            <option value="aperta">Aperta</option>
            <option value="lead_caldo">Lead caldo</option>
            <option value="risposto">Risposto</option>
            <option value="scaduta">Scaduta</option>
          </select>
        </div>

        {loading ? (
          <p className="text-center text-slate-500 py-12">Caricamento...</p>
        ) : filtered.length === 0 ? (
          <div className="text-center py-16">
            <p className="text-slate-500 mb-4">Nessuna demo trovata</p>
            <Link
              href="/new"
              className="inline-flex items-center gap-2 text-blue-600 font-medium hover:underline"
            >
              <Plus className="w-4 h-4" />
              Crea la prima demo
            </Link>
          </div>
        ) : (
          <div className="grid gap-4">
            {filtered.map((demo) => (
              <div
                key={demo.id}
                className="bg-white border border-slate-200 rounded-2xl p-5 shadow-sm hover:shadow-md transition"
              >
                <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                  <div className="min-w-0">
                    <div className="flex items-center gap-2 mb-1">
                      <h2 className="font-semibold text-slate-900 truncate">
                        {demo.nome}
                      </h2>
                      <span
                        className={`text-xs font-medium px-2.5 py-0.5 rounded-full ${statoColors[demo.stato]}`}
                      >
                        {demo.stato === "lead_caldo" && (
                          <Flame className="w-3 h-3 inline mr-0.5" />
                        )}
                        {statoLabel[demo.stato]}
                      </span>
                    </div>
                    <p className="text-sm text-slate-500 capitalize">
                      {demo.categoria} · scade{" "}
                      {new Date(demo.expires_at).toLocaleDateString("it-IT")}
                    </p>
                    <p className="text-xs text-slate-400 mt-1 flex items-center gap-1">
                      <Eye className="w-3.5 h-3.5" />
                      {demo.visite_count ?? 0} visite
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    <a
                      href={`/demo/${demo.slug}`}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg border border-slate-200 text-sm hover:bg-slate-50"
                    >
                      <ExternalLink className="w-3.5 h-3.5" />
                      Anteprima
                    </a>
                    <button
                      onClick={() => generateWhatsApp(demo.id)}
                      className="inline-flex items-center gap-1.5 px-3 py-2 rounded-lg bg-emerald-600 text-white text-sm hover:bg-emerald-500"
                    >
                      <MessageCircle className="w-3.5 h-3.5" />
                      WhatsApp
                    </button>
                  </div>
                </div>
              </div>
            ))}
          </div>
        )}
      </main>
    </div>
  );
}
