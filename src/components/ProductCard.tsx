import Image from "next/image";
import Link from "next/link";
import { ViewTransition } from "react";
import { formatIDR } from "@/lib/money";
import type { Product } from "@/lib/catalog-data";

export default function ProductCard({
  product,
  morph = true,
}: {
  product: Product;
  morph?: boolean;
}) {
  const thumb = product.images[0];
  const mediaBox = (
    <div className="relative flex aspect-[4/5] items-center justify-center bg-[radial-gradient(ellipse_at_50%_38%,#383838_0%,#111111_74%)]">
      {thumb ? (
        <Image
          src={thumb}
          alt={product.name}
          fill
          className="object-contain p-8 transition-transform duration-700 ease-out group-hover:scale-105"
          sizes="(min-width:768px) 33vw, 100vw"
        />
      ) : (
        <span className="text-xs uppercase tracking-[0.3em] text-white/25">Photo soon</span>
      )}
      <span className="absolute left-5 top-5 rounded-full border border-white/15 bg-obsidian/50 px-3 py-1 text-[11px] uppercase tracking-widest text-white/75 backdrop-blur-md">
        {product.category}
      </span>
    </div>
  );

  return (
    <Link
      href={`/shop/${product.slug}`}
      className="group flex flex-col overflow-hidden rounded-[2rem] bg-charcoal text-white transition-transform duration-500 hover:-translate-y-1.5"
    >
      {morph ? (
        <ViewTransition name={`product-${product.slug}`} share="morph" default="none">
          {mediaBox}
        </ViewTransition>
      ) : (
        mediaBox
      )}
      <div className="flex flex-1 flex-col justify-between gap-1 p-6">
        <div>
          <span className="text-xs uppercase tracking-widest text-gold">{product.brand}</span>
          <h3 className="mt-1 text-lg font-medium tracking-tight">{product.name}</h3>
          <p className="mt-0.5 text-sm text-white/50">{product.tagline}</p>
        </div>
        <div className="mt-4 flex items-center justify-between border-t border-white/10 pt-3">
          <p className="text-sm font-medium text-white/95">{formatIDR(product.priceIdr)}</p>
          <span className="text-xs text-white/40 transition-colors group-hover:text-gold">View →</span>
        </div>
      </div>
    </Link>
  );
}
