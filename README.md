# Undangan Pernikahan Digital — Matcha Strawberry

Undangan pernikahan digital bertema **Matcha Strawberry**: halaman publik untuk tamu
dengan cover personal, musik latar, countdown, galeri, RSVP & buku tamu, amplop digital,
serta panel admin terproteksi PIN untuk mengelola seluruh konten tanpa menyentuh kode.

Stack: Next.js 16 (App Router) · React 19 · Tailwind CSS v4 · Framer Motion · Supabase · Vercel

## Fitur

**Halaman publik (`/`)**

- Cover personal via parameter `?to=Nama+Tamu` (mis. `/?to=Bapak+Budi`)
- Musik latar dengan tombol play/pause melayang (mulai setelah cover dibuka)
- Quote/doa pembuka, profil kedua mempelai + orang tua
- Countdown menuju hari pernikahan
- Kartu Akad & Resepsi terpisah dengan tombol Google Maps & Google Calendar
- Love story timeline, galeri foto dengan lightbox
- RSVP & buku tamu (konfirmasi hadir, jumlah tamu, ucapan)
- Amplop digital: rekening bank/e-wallet dengan salin nomor satu klik + alamat kirim kado fisik

**Panel admin (`/admin`)**

- Login PIN admin (env `ADMIN_PIN`, cookie httpOnly 7 hari)
- Tab Data: editor lengkap semua field undangan (mempelai, acara, quote, foto, musik, love story)
- Tab Foto: upload drag-drop ke Supabase Storage, hapus foto
- Tab Hadiah: kelola rekening amplop digital & alamat kirim kado
- Tab Tautan: generator link tamu personal + pesan WhatsApp siap kirim
- Tab RSVP: pantau konfirmasi kehadiran & moderasi ucapan

## Menjalankan lokal

```powershell
npm install
Copy-Item .env.local.example .env.local   # lalu isi nilainya
npm run dev
```

Buka http://localhost:3000 untuk halaman tamu dan http://localhost:3000/admin untuk panel admin.

**Tanpa Supabase pun aplikasi tetap jalan** — jika env Supabase belum diisi, halaman publik
menampilkan data contoh bawaan (`src/lib/data.ts`). Panel admin tetap bisa dibuka,
tetapi penyimpanan baru membutuhkan Supabase terkonfigurasi.

## Setup Supabase

1. Buat proyek baru di [supabase.com](https://supabase.com).
2. Buka **SQL Editor**, tempel seluruh isi `supabase-schema.sql`, lalu **Run**.
   Ini membuat tabel `wedding_data`, `gallery_images`, `rsvp`, `gift_accounts`,
   `shipping_addresses`, `guest_links`, kebijakan RLS, dan bucket Storage `wedding-photos`.
3. Buka **Project Settings → API**, salin ke `.env.local`:
   - `NEXT_PUBLIC_SUPABASE_URL`
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY`
   - `SUPABASE_SERVICE_ROLE_KEY` (hanya server — jangan pernah diekspos ke client)
4. Atur `ADMIN_PIN` dengan PIN pilihan Anda (di production wajib diisi;
   tanpa itu login admin ditolak).
5. Restart `npm run dev`, lalu isi data awal lewat panel admin `/admin`.

## Deploy ke Vercel

1. Push folder proyek ini ke GitHub.
2. Import di [vercel.com/new](https://vercel.com/new) — framework terdeteksi otomatis (Next.js).
3. Di **Environment Variables**, tambahkan kelima variabel dari `.env.local.example`
   (`NEXT_PUBLIC_SUPABASE_URL`, `NEXT_PUBLIC_SUPABASE_ANON_KEY`,
   `SUPABASE_SERVICE_ROLE_KEY`, `ADMIN_PIN`, `NEXT_PUBLIC_APP_URL`).
4. Deploy. Selesai — halaman tamu di `/`, panel admin di `/admin`.

## Catatan keamanan

- `SUPABASE_SERVICE_ROLE_KEY` hanya dibaca Route Handler server (`src/lib/supabase/admin.ts`)
  setelah verifikasi PIN admin. Jangan pernah menambahkan prefix `NEXT_PUBLIC_` padanya.
- PIN admin tidak disimpan di cookie; yang disimpan hanya token SHA-256 turunannya (httpOnly).
- Ganti PIN dari nilai contoh sebelum go-live.
