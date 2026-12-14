export default function ExpiredPage() {
  return (
    <div className="min-h-screen bg-stone-100 flex items-center justify-center px-6">
      <div className="max-w-md w-full bg-white rounded-2xl shadow-lg p-8 text-center">
        <div className="w-16 h-16 bg-amber-100 text-amber-600 rounded-full flex items-center justify-center mx-auto mb-5 text-2xl">
          ⏳
        </div>
        <h1 className="text-2xl font-bold text-stone-900 mb-3">
          Demo scaduta
        </h1>
        <p className="text-stone-600 mb-6 leading-relaxed">
          Questa anteprima del sito non è più disponibile.
          <br />
          Contattami se vuoi realizzare il sito definitivo per la tua attività.
        </p>
        <a
          href="https://wa.me/39XXXXXXXXXX?text=Ciao%2C%20ho%20visto%20la%20demo%20e%20sono%20interessato"
          className="inline-flex items-center justify-center gap-2 w-full py-3 rounded-xl bg-emerald-600 text-white font-medium hover:bg-emerald-500 transition"
        >
          Scrivimi su WhatsApp
        </a>
        <p className="mt-4 text-xs text-stone-400">
          Demo realizzata con Demo Factory
        </p>
      </div>
    </div>
  );
}
