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
    <section className="mb-6 rounded-xl border border-white/10 bg-white/5 p-3 sm:mb-10 sm:rounded-2xl sm:p-5">
      <div className="mb-3 flex flex-col gap-2 sm:mb-4 sm:flex-row sm:items-center sm:justify-between">
        <h2 className="font-display text-lg text-washi sm:text-xl">🔥 Paling Banyak Dicari</h2>
        <div className="flex w-full gap-1 text-xs sm:w-auto sm:text-sm">
          {(["aktual", "prediksi"] as const).map((m) => (
            <button
              key={m}
              onClick={() => setMode(m)}
              className={`flex-1 whitespace-nowrap rounded-full px-3 py-1.5 transition sm:flex-none sm:py-1 ${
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
        <div className="grid gap-2 sm:grid-cols-3 sm:gap-3">
          {items.map((it, i) => (
            <div
              key={it.id}
              className="flex min-w-0 items-center gap-2 rounded-xl bg-white/5 p-2 sm:gap-3 sm:p-3"
            >
              <span className="w-7 flex-none text-lg font-bold text-pink-400 sm:w-auto sm:text-2xl">
                #{i + 1}
              </span>
              {/* eslint-disable-next-line @next/next/no-img-element */}
              <img
                src={it.image_url}
                alt={it.name}
                className="h-12 w-12 flex-none rounded-lg object-cover sm:h-16 sm:w-16"
              />
              <div className="min-w-0 flex-1">
                <p className="truncate text-xs text-washi sm:text-sm">{it.name}</p>
                <div className="mt-1 h-1.5 w-full rounded bg-white/10 sm:h-2">
                  <div
                    className="h-full rounded bg-pink-500"
                    style={{ width: `${(it.total / max) * 100}%` }}
                  />
                </div>
                <p className="mt-1 text-[11px] text-washiDim sm:text-xs">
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