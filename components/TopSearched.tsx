"use client";
import { useEffect, useState } from "react";

type Item = { id: string; name: string; image_url: string; total: number };

export default function TopSearched() {
  const [data, setData] = useState<{ aktual: Item[]; prediksi: Item[] } | null>(null);
  const [mode, setMode] = useState<"aktual" | "prediksi">("aktual");

  useEffect(() => {
    fetch("/api/top-searched")
      .then((r) => r.json())
      .then(setData)
      .catch(() => {});
  }, []);

  if (!data || (data.aktual.length === 0 && data.prediksi.length === 0)) return null;

  const items = data[mode];
  const max = Math.max(...items.map((i) => i.total), 1);

  return (
    <section className="mb-10 rounded-2xl border border-white/10 bg-white/5 p-4 sm:p-5">
      <div className="mb-4 flex flex-wrap items-center justify-between gap-2">
        <h2 className="font-display text-xl text-washi">🔥 Paling Banyak Dicari</h2>
        <div className="flex gap-1 text-sm">
          {(["aktual", "prediksi"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`rounded-full px-3 py-1 transition ${
                mode === m ? "bg-pink-500 text-white" : "bg-white/10 text-washiDim hover:bg-white/15"
              }`}
            >
              {m === "aktual" ? "Bulan ini" : "Prediksi bulan depan"}
            </button>
          ))}
        </div>
      </div>

      {items.length === 0 ? (
        <p className="text-sm text-washiDim">Belum ada data untuk tab ini.</p>
      ) : (
        <div className="grid gap-3 sm:grid-cols-3">
          {items.map((it, i) => (
            <div key={it.id} className="flex items-center gap-3 rounded-xl bg-white/5 p-3">
              <span className="text-2xl font-bold text-pink-400">#{i + 1}</span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={it.image_url}
                alt={it.name}
                className="h-16 w-16 flex-none rounded-lg object-cover"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-sm text-washi">{it.name}</p>
                <div className="mt-1 h-2 w-full rounded bg-white/10">
                  <div
                    className="h-2 rounded bg-pink-500"
                    style={{ width: `${(it.total / max) * 100}%` }}
                  />
                </div>
                <p className="mt-1 text-xs text-washiDim">
                  {mode === "aktual" ? `${it.total}x dicari` : `≈ ${it.total}x diprediksi`}
                </p>
              </div>
            </div>
          ))}
        </div>
      )}
    </section>
  );
}