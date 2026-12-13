# Short Design: Editorial Page Transitions & Sliding Pill Nav Indicator

Status: Approved. Tanggal: 2026-12-13

## Intent & Why
Perpindahan antarhalaman di NOIR saat ini terjadi seketika tanpa transisi, dan `PillNav` belum menandai halaman yang sedang dibuka. Pembaruan ini menghadirkan transisi editorial yang tenang serta pil putih (*ivory*) yang bergeser halus di belakang teks link aktif pada navbar.

## Approach (Dipilih: Persistent `PillNav` + Sliding Ivory Pill + React `<ViewTransition>` + Morph Produk)
- **Dipilih:**
  - Memindahkan `<PillNav />` ke shell persisten di `layout.tsx` (sembunyi otomatis pada `/admin*`) agar elemen DOM navbar tidak ikut me-remount saat pindah rute, sehingga pil putih (`#F4F4F2`) di belakang teks link aktif benar-benar **bergeser mulus** (`transform: translateX` + `width` 380ms cubic-bezier) antar item navbar.
  - Memakai React `<ViewTransition>` per halaman untuk transisi isi halaman (*asymmetric crossfade + subtle vertical lift*) dan shared-element morph foto produk dari kartu ke `/shop/[slug]`.
- **Alasan opsi lain ditolak:** Merender `PillNav` terpisah di tiap `page.tsx` akan memutus animasi geser pil putih saat ganti rute; *curtain overlay* terlalu lambat untuk katalog belanja.

## What Changes
1. **Sliding White Pill di `PillNav.tsx` & `layout.tsx`:**
   - `PillNav` dirender sekali di `layout.tsx` (kecuali rute `/admin*`) dengan `view-transition-name: pill-nav`.
   - Link aktif (`Home` = `/`, `Shop` = `/shop*`, `Brands` = `/#brands`, `About` = `/#about`, `Account` = `/account` / `/login` / `/orders*`) diukur posisinya (`offsetLeft`, `offsetWidth`) dan pil putih (`bg-ivory`) bergeser halus ke belakang teksnya (teks berubah gelap `text-obsidian`), juga di mobile dropdown.
   - Tombol `Cart` di kanan memakai gaya dark-gold outline (`border-gold/45`) agar tidak bersaing dengan pil putih, lalu berubah putih penuh (`bg-ivory text-obsidian`) saat berada di `/cart` atau `/checkout`.
2. **Transisi Halaman & Morph Produk (`globals.css`, `PageTransition.tsx`, `ProductCard.tsx`, `shop/[slug]/page.tsx`, halaman lainnya):**
   - Pembungkus `PageTransition` berbasis React `<ViewTransition>` di halaman publik & akun (`150ms` keluar, `260ms` masuk).
   - Pasangan `<ViewTransition name={\`product-${product.slug}\`} share="morph">` pada kartu produk dan showcase detail `/shop/[slug]`.
   - Mendukung `prefers-reduced-motion: reduce`.

## Non-goals & Constraints
- Tidak mengubah panel `/admin` (tetap memakai `AdminNav`), database, atau alur checkout.
