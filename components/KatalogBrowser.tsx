"use client";

import { useState, useMemo, useRef } from "react";
import Link from "next/link";
import ProductCard from "@/components/ProductCard";
import type { Product } from "@/lib/types";

const PER_PAGE = 40;

interface KatalogBrowserProps {
  products: Product[];
}

export default function KatalogBrowser({ products }: KatalogBrowserProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedAnime, setSelectedAnime] = useState("all");
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [sortBy, setSortBy] = useState("latest");

  const [page, setPage] = useState(1);
  const [showAll, setShowAll] = useState(false);
  const topRef = useRef<HTMLDivElement>(null);

  const animeList = useMemo(() => {
    const set = new Set(products.map((p) => p.anime).filter(Boolean));
    return Array.from(set).sort();
  }, [products]);

  const filteredProducts = useMemo(() => {
    return products
      .filter((product) => {
        const q = searchQuery.toLowerCase();
        const matchesQuery =
          !q ||
          product.name.toLowerCase().includes(q) ||
          product.anime.toLowerCase().includes(q) ||
          (product.tags && product.tags.some((tag) => tag.toLowerCase().includes(q)));

        const matchesAnime = selectedAnime === "all" || product.anime === selectedAnime;

        const matchesStatus = selectedStatus === "all" || product.stock_status === selectedStatus;

        return matchesQuery && matchesAnime && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === "price-asc") {
          return (a.price ?? 0) - (b.price ?? 0);
        }
        if (sortBy === "price-desc") {
          return (b.price ?? 0) - (a.price ?? 0);
        }
        if (sortBy === "name-asc") {
          return a.name.localeCompare(b.name);
        }
        if (sortBy === "name-desc") {
          return b.name.localeCompare(a.name);
        }
        return 0;
      });
  }, [products, searchQuery, selectedAnime, selectedStatus, sortBy]);

  const totalPages = Math.max(1, Math.ceil(filteredProducts.length / PER_PAGE));
  const currentPage = Math.min(page, totalPages);
  const pageProducts = showAll
    ? filteredProducts
    : filteredProducts.slice((currentPage - 1) * PER_PAGE, currentPage * PER_PAGE);

  const goToPage = (n: number) => {
    setPage(n);
    topRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const toggleShowAll = () => {
    setShowAll(!showAll);
    setPage(1);
    topRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  const hasActiveFilter =
    Boolean(searchQuery) ||
    selectedAnime !== "all" ||
    selectedStatus !== "all" ||
    sortBy !== "latest";

  return (
    <div>
      <div className="flex flex-col gap-3 sm:flex-row sm:items-center">
        <input
          type="text"
          value={searchQuery}
          onChange={(e) => {
              setSearchQuery(e.target.value);
              setPage(1);
            }}
          placeholder="Cari nama produk, judul anime, atau tag..."
          className="focus-ring w-full flex-1 rounded-sm border border-white/10 bg-shoji px-4 py-3 text-sm text-washi placeholder:text-washiDim/50"
        />
        <Link
          href="/katalog/scan"
          className="focus-ring inline-flex items-center justify-center whitespace-nowrap rounded-sm border border-gold/40 bg-gold/10 px-5 py-3 font-mono text-xs uppercase tracking-widest text-gold transition-colors hover:bg-gold/20"
        >
          Cari Pakai Foto
        </Link>
      </div>

      <div className="mt-4 grid grid-cols-1 gap-3 sm:grid-cols-3">
        <div className="flex flex-col gap-1">
          <label className="font-mono text-[10px] uppercase tracking-widest text-washiDim">
            Kategori Anime
          </label>
          <select
            value={selectedAnime}
            onChange={(e) => {
              setSelectedAnime(e.target.value);
              setPage(1);
            }}
            className="focus-ring w-full rounded-sm border border-white/10 bg-shoji px-3 py-2 text-xs text-washi"
          >
            <option value="all">Semua Anime</option>
            {animeList.map((anime) => (
              <option key={anime} value={anime}>
                {anime}
              </option>
            ))}
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-mono text-[10px] uppercase tracking-widest text-washiDim">
            Status Stok
          </label>
          <select
            value={selectedStatus}
            onChange={(e) => {
              setSelectedStatus(e.target.value);
              setPage(1);
            }}
            className="focus-ring w-full rounded-sm border border-white/10 bg-shoji px-3 py-2 text-xs text-washi"
          >
            <option value="all">Semua Status</option>
            <option value="ready">Ready Stok</option>
            <option value="preorder">Pre-order</option>
            <option value="habis">Stok Habis</option>
          </select>
        </div>

        <div className="flex flex-col gap-1">
          <label className="font-mono text-[10px] uppercase tracking-widest text-washiDim">
            Urutkan Berdasarkan
          </label>
          <select
            value={sortBy}
            onChange={(e) => {
              setSortBy(e.target.value);
              setPage(1);
            }}
            className="focus-ring w-full rounded-sm border border-white/10 bg-shoji px-3 py-2 text-xs text-washi"
          >
            <option value="latest">Terbaru</option>
            <option value="price-asc">Harga: Terendah ke Tertinggi</option>
            <option value="price-desc">Harga: Tertinggi ke Terendah</option>
            <option value="name-asc">Nama: A - Z</option>
            <option value="name-desc">Nama: Z - A</option>
          </select>
        </div>
      </div>

      <div className="mt-6 flex flex-col gap-2.5 border-b border-white/10 pb-3 lg:flex-row lg:items-center lg:justify-between">
        <div className="flex flex-col gap-2 sm:flex-row sm:flex-wrap sm:items-center sm:gap-3">
          <p className="whitespace-nowrap font-mono text-xs text-washiDim">
            {showAll ? (
              <>
                Menampilkan semua <strong className="text-washi">{filteredProducts.length}</strong> produk
              </>
            ) : (
              <>
                Menampilkan <strong className="text-washi">{pageProducts.length}</strong> dari{" "}
                <strong className="text-washi">{filteredProducts.length}</strong> produk
              </>
            )}
          </p>
          <span className="inline-flex items-center rounded-sm border border-vermilion/30 bg-vermilion/10 px-2.5 py-1 font-mono text-[11px] font-medium text-vermilion">
            * Catatan: Harga tertera adalah harga murni &amp; dapat berbeda di setiap platform karena biaya admin/layanan aplikasi.
          </span>
        </div>

        {hasActiveFilter && (
          <button
            type="button"
            onClick={() => {
              setSearchQuery("");
              setSelectedAnime("all");
              setSelectedStatus("all");
              setSortBy("latest");
              setPage(1);
            }}
            className="self-start whitespace-nowrap font-mono text-xs text-vermilion hover:underline lg:self-auto"
          >
            Reset Filter
          </button>
        )}
      </div>

      <div ref={topRef} className="mt-6 scroll-mt-24">
        {filteredProducts.length > 0 ? (
          <div className="grid grid-cols-2 gap-4 sm:grid-cols-3 md:grid-cols-4">
            {pageProducts.map((product) => (
              <ProductCard key={product.id} product={product} />
            ))}
          </div>
        ) : (
          <div className="rounded-sm border border-white/10 bg-shoji p-12 text-center">
            <p className="font-mono text-sm text-washiDim">
              Tidak ada produk yang sesuai dengan filter atau pencarian kamu.
            </p>
          </div>
        )}
      </div>

      {totalPages > 1 && !showAll && (
        <nav className="mt-10 flex flex-wrap items-center justify-center gap-2" aria-label="Halaman katalog">
          <button
            type="button"
            onClick={() => goToPage(currentPage - 1)}
            disabled={currentPage === 1}
            className="focus-ring rounded-sm border border-white/10 bg-shoji px-3 py-2 font-mono text-xs text-washi disabled:opacity-40"
          >
            Sebelumnya
          </button>
          {Array.from({ length: totalPages }, (_, i) => i + 1).map((n) => (
            <button
              key={n}
              type="button"
              onClick={() => goToPage(n)}
              aria-current={n === currentPage ? "page" : undefined}
              className={`focus-ring min-w-[2.25rem] rounded-sm border px-3 py-2 font-mono text-xs ${
                n === currentPage ? "border-gold bg-gold/20 text-gold" : "border-white/10 bg-shoji text-washi"
              }`}
            >
              {n}
            </button>
          ))}
          <button
            type="button"
            onClick={() => goToPage(currentPage + 1)}
            disabled={currentPage === totalPages}
            className="focus-ring rounded-sm border border-white/10 bg-shoji px-3 py-2 font-mono text-xs text-washi disabled:opacity-40"
          >
            Berikutnya
          </button>
          <button
            type="button"
            onClick={toggleShowAll}
            className="focus-ring rounded-sm border border-gold/50 px-3 py-2 font-mono text-xs text-gold hover:bg-gold/10"
          >
            Tampilkan Semua
          </button>
        </nav>
      )}

      {showAll && totalPages > 1 && (
        <div className="mt-10 flex justify-center">
          <button
            type="button"
            onClick={toggleShowAll}
            className="focus-ring rounded-sm border border-gold/50 px-3 py-2 font-mono text-xs text-gold hover:bg-gold/10"
          >
            Tampilkan per Halaman
          </button>
        </div>
      )}
    </div>
  );
}