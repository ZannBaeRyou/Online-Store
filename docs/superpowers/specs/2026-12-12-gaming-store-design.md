# PRD & Design: NOIR — Premium Gaming Gear Store (Portfolio)

Status: DRAFT, menunggu persetujuan. Tanggal: 2026-12-12

## 1. Intent & Why
Toko online gaming gear dari brand ternama (Logitech, Razer, SteelSeries, ASUS ROG, dll.) yang **bukan bertampang "gamer"**, melainkan terasa seperti web masa depan: halus, mewah, editorial. Ini **proyek portofolio publik**. Tujuan emosional: pengunjung berpikir *"pembuatnya punya wawasan luas soal desain dan produk"*.

Sistem harus utuh dan nyata (katalog, akun, keranjang, pembayaran, admin), tetapi pembayaran berjalan di **mode uji (sandbox)**, jadi tidak ada uang sungguhan berpindah.

## 2. Goals
- G1. Visual dan interaksi kelas atas (lihat §6) yang konsisten di seluruh halaman, termasuk admin.
- G2. Alur belanja end-to-end: jelajah → detail → login → keranjang → checkout → bayar (sandbox) → status pesanan.
- G3. Panel admin berfungsi: kelola produk, stok, pesanan, ringkasan penjualan.
- G4. Login Google, Facebook, dan nomor telepon (OTP). Login wajib sebelum menambah ke keranjang.
- G5. Performa baik (LCP < 2.5s di 4G, animasi 60fps di perangkat menengah), responsif mobile.

## 3. Non-goals
- Uang sungguhan / mode live payment (tahap berikutnya, di luar scope).
- Logistik nyata (ongkir real-time, resi). Ongkir = tarif tetap/simulasi.
- Multi-vendor, review pelanggan, program afiliasi, multi-bahasa.
- Aplikasi mobile native.

## 4. Anti-goals (dianggap gagal walau secara teknis jalan)
- Tampilan bergaya gamer (neon, RGB, font "tech" agresif).
- Animasi berat yang membuat scroll patah atau lambat di mobile.
- Terkesan sebagai toko sungguhan yang menipu: wajib ada keterangan jelas "Demo portofolio — pembayaran mode uji".
- Foto produk buram, berlatar berantakan, atau berwatermark.

## 5. Constraints
- Stack ditetapkan pengguna: **Next.js (App Router, TypeScript) + Supabase (Postgres, Auth, Storage) + Midtrans Sandbox + Vercel**.
- Foto produk = hak cipta brand. Hanya dari sumber resmi (media kit / halaman produk), berlatar bersih, disimpan lokal/Storage, dengan atribusi dan disclaimer demo.
- Login telepon butuh penyedia SMS (Twilio) berbayar → wajib rate limit; fallback: Firebase Auth khusus telepon.
- Facebook Login publik butuh App Review; selama belum lolos hanya akun tester yang bisa masuk (catat di README).
- Midtrans Sandbox butuh akun sandbox gratis (milik pengguna).

## 6. Arah Visual (dari referensi @fraxbit, ditafsirkan ke gaming gear)
- **Palet:** hitam obsidian `#0D0D0D`/`#161616`, putih gading `#F4F4F2`, abu `#7A7A7A`–`#999`, aksen **gold gelap** (usulan `#B08D3C`, hover `#8F7230`). Gold hanya aksen: CTA, garis tipis, angka penting.
- **Tipografi:** sans geometris/grotesque modern, tracking rapat, kontras skala besar. Wordmark raksasa semi-transparan di hero.
- **Navbar:** pil melayang, sticky, gelap, tombol CTA terang.
- **Hero:** gelap penuh layar, produk disorot cahaya studio, kartu pratinjau mengambang dengan panah carousel.
- **Transisi gelap → putih gading** pada badan halaman; kartu produk gelap rounded, bento layout.
- **Gerak:** scroll halus (Lenis), teks berubah abu→hitam saat scroll (scroll-linked reveal), micro-interaction hover, transisi halaman halus. Opsional: satu elemen 3D ringan (model produk) hanya jika performa terjaga.
- Mendukung `prefers-reduced-motion`.

## 7. Cakupan Fitur
**Publik:** Beranda, Katalog (filter brand/kategori/harga, pencarian), Detail produk (galeri, spesifikasi, stok), Tentang/Disclaimer.
**Akun:** Login/daftar via Google, Facebook, telepon-OTP. Halaman akun: riwayat pesanan, alamat.
**Belanja:** Keranjang (wajib login; pengunjung belum login yang menekan "Tambah" diarahkan ke login lalu kembali), Checkout (alamat, ongkir tetap), Pembayaran Midtrans Snap sandbox (QRIS/VA/e-wallet uji), webhook mengubah status, halaman status pesanan.
**Admin (`/admin`, peran admin saja):** CRUD produk + unggah gambar, kelola stok, daftar & ubah status pesanan, dashboard ringkas (pendapatan uji, pesanan per status, produk terlaris).
**Data awal:** ±16–20 produk dari ±5–6 brand (mouse, keyboard, headset, monitor, mousepad, controller), disiapkan lewat seed.

## 8. Arsitektur Singkat
- Next.js (server components + route handlers) di Vercel.
- Supabase: tabel `products, brands, categories, carts/cart_items, orders, order_items, profiles(role)`, RLS aktif (pelanggan hanya data sendiri; admin via peran). Storage untuk gambar.
- Midtrans: server membuat transaksi Snap; webhook terverifikasi signature memperbarui `orders`; stok dikurangi atomik saat pembayaran sukses.
- Admin dilindungi di middleware **dan** RLS (bukan hanya UI).
- Keamanan: validasi di server, secret hanya di env server, rate limit OTP, tidak percaya harga dari klien.

## 9. Approaches (yang dipertimbangkan)
1. **Next.js + Supabase + Midtrans** — dipilih pengguna. Satu bahasa, data relasional cocok untuk stok/pesanan, kebebasan UI penuh. Trade-off: telepon butuh Twilio berbayar.
2. Next.js + Firebase — telepon lebih mudah/gratis, tetapi NoSQL kurang cocok untuk laporan & stok.
3. Laravel/Django — admin cepat, tetapi UI halus sulit dicapai; tidak sesuai tujuan portofolio desain.

## 10. Keputusan yang saya ambil (koreksi bila perlu)
- Nama sementara: **NOIR** (mudah diganti).
- Bahasa UI: **Inggris** (ditetapkan pengguna), mata uang **IDR** (format `Rp 1.250.000`).
- Ongkir: tarif tetap simulasi.
- Aksen gold `#B08D3C`.
- Telepon-OTP: Twilio dengan rate limit; opsi cadangan Firebase.

## 11. Diserahkan ke builder
Pemilihan library UI/animasi (GSAP vs Framer Motion), struktur folder, detail skema, desain komponen, urutan pengerjaan, pemilihan foto spesifik per produk, pengujian.

## 12. Kriteria Sukses
- Pengunjung tak login bisa jelajah; menambah keranjang memicu login; ketiga metode login bekerja (Facebook: akun tester).
- Pesanan sandbox dari checkout sampai status "dibayar" tampil di admin, stok berkurang benar.
- Non-admin tidak bisa mengakses `/admin` maupun data admin via API.
- Lighthouse performa ≥ 85 mobile, tanpa jank berarti pada scroll.
