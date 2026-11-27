import { NextResponse } from "next/server";
import { query } from "@/lib/db";
import { ses } from "@/lib/forecast";

export const dynamic = "force-dynamic";

const HISTORY = 6; // jumlah bulan penuh terakhir yang dipakai
const ALPHA = 0.5; // faktor penghalus SES

type TopRow = { id: string; name: string; image_url: string; total: number };
type MonthRow = { id: string; name: string; image_url: string; bulan: string; n: number };

export async function GET() {
  try {
    // Aktual: top 3 produk peringkat 1 bulan ini
    const aktual = await query<TopRow>(
      `SELECT p.id, p.name, p.image_url, COUNT(*)::int AS total
       FROM search_results sr
       JOIN search_logs l ON l.id = sr.log_id
       JOIN products p ON p.id = sr.product_id
       WHERE sr.rank = 1 AND l.created_at >= date_trunc('month', now())
       GROUP BY p.id, p.name, p.image_url
       ORDER BY total DESC LIMIT 3`,
      []
    );

    // Data bulanan per produk (bulan penuh terakhir)
    const rows = await query<MonthRow>(
      `SELECT p.id, p.name, p.image_url,
              to_char(date_trunc('month', l.created_at), 'YYYY-MM') AS bulan,
              COUNT(*)::int AS n
       FROM search_results sr
       JOIN search_logs l ON l.id = sr.log_id
       JOIN products p ON p.id = sr.product_id
       WHERE sr.rank = 1
         AND l.created_at >= date_trunc('month', now()) - interval '${HISTORY} months'
         AND l.created_at <  date_trunc('month', now())
       GROUP BY p.id, p.name, p.image_url, bulan`,
      []
    );

    // Daftar bulan (diisi 0 kalau produk tidak muncul di bulan itu)
    const now = new Date();
    const months: string[] = [];
    for (let i = HISTORY; i >= 1; i--) {
      months.push(
        new Date(Date.UTC(now.getUTCFullYear(), now.getUTCMonth() - i, 1))
          .toISOString()
          .slice(0, 7)
      );
    }

    const byProduct = new Map<
      string,
      { id: string; name: string; image_url: string; m: Record<string, number> }
    >();
    for (const r of rows) {
      const key = String(r.id);
      if (!byProduct.has(key)) {
        byProduct.set(key, { id: key, name: r.name, image_url: r.image_url, m: {} });
      }
      byProduct.get(key)!.m[r.bulan] = r.n;
    }

    const prediksi = [...byProduct.values()]
      .map((p) => ({
        id: p.id,
        name: p.name,
        image_url: p.image_url,
        total: Math.round(ses(months.map((b) => p.m[b] ?? 0), ALPHA) * 10) / 10,
      }))
      .filter((p) => p.total > 0)
      .sort((a, b) => b.total - a.total)
      .slice(0, 3);

    return NextResponse.json({ aktual, prediksi });
  } catch (err) {
    console.error("Gagal mengambil data top-searched:", err);
    return NextResponse.json({ aktual: [], prediksi: [] });
  }
}