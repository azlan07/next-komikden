# Desain: monorepo KomikDen + Dentachiyomi

## Tujuan

Satu aplikasi web untuk membaca dari katalog KomikDen dan dari extension Mihon, dengan Suwayomi-Server sebagai backend. Pemakainya pemilik sendiri, di laptop atau jaringan rumah.

## Cakupan

- Monorepo di `azlan07/next-komikden`, hasil clone `azlan07/new-komikden` beserta riwayatnya. Repo `new-komikden` tidak diubah.
- Fitur KomikDen yang ada (Katalog, Pustaka, Unduhan, PWA, tema) tidak berubah perilakunya.
- Satu menu header baru, **Dentachiyomi**, berisi fitur Tachidesk-Sorayomi dengan tampilan KomikDen.

### Di luar cakupan

- Hosting server publik, akun multi-user (`ui_login`).
- UI tracker (Sorayomi tidak punya).
- Navigasi tombol volume Android (tidak tersedia di web).
- Menggabungkan Pustaka KomikDen dengan library Suwayomi.

## Struktur

```
apps/web/       KomikDen + Dentachiyomi (Next.js, ekspor statis)
apps/server/    docker-compose.yml dan README untuk Suwayomi-Server
package.json    skrip workspace pnpm
```

Kode KomikDen dipindahkan dengan `git mv` tanpa diubah. CI dijalankan dari struktur baru. Di Vercel, Root Directory proyek harus diganti menjadi `apps/web`; itu dilakukan pemilik.

## Cara kerja Dentachiyomi

- Route statis di bawah `/dentachiyomi/`. ID manga dan chapter lewat query string.
- Akses data hanya lewat GraphQL `/api/graphql` dengan `fetch` bawaan, tanpa dependensi klien baru.
- Alamat server disimpan di browser, default `http://localhost:4567`.
- Status download dan update diambil dengan polling, bukan subscription.
- Library, history, kategori, dan download disimpan di server.
- Server mati atau salah alamat: hanya halaman Dentachiyomi yang menampilkan pesan dan tombol ke pengaturan.
- Server memakai image Docker resmi. Port hanya dibuka ke `127.0.0.1` secara default.
- Suwayomi tidak membawa repo extension bawaan. Pemilik mengisi URL repo di pengaturan.

### Keamanan

Suwayomi memantulkan origin apa pun pada CORS. Tanpa auth, halaman web lain yang dibuka di browser yang sama berpotensi memanggil server lokal. Proteksi browser terhadap akses jaringan lokal mengurangi risiko ini tetapi tidak dijadikan jaminan. Karena itu `basic_auth` didukung, dan wajib dipakai sebelum port dibuka ke jaringan rumah. Dengan auth aktif, gambar diambil lewat `fetch` lalu ditampilkan sebagai blob.

## Tahapan

Setiap tahap harus bisa dicoba sebelum lanjut. Semua tahap termasuk cakupan.

1. **Fondasi dan baca.** Monorepo, server, pengaturan alamat dan `basic_auth`, extension, repo extension, daftar source, browse, search, detail, daftar chapter, reader dasar.
2. **Library.** Library, kategori, filter dan sortir, history, halaman update, update library.
3. **Reader dan download.** Semua mode reader (vertikal, horizontal LTR/RTL, continuous, webtoon), layout zona tap, antrean download, aksi chapter.
4. **Lanjutan.** Global search, quick search, preferensi source, migration, backup dan restore, pengaturan server, halaman about.

## Pemeriksaan

- `pnpm lint`, `pnpm test`, `pnpm build` lulus di setiap tahap.
- Fungsi pemetaan data punya tes unit.
- Alur utama tiap tahap dicoba di browser terhadap server Docker lokal.

## Pendekatan

| Pendekatan | Untung | Rugi |
| --- | --- | --- |
| Tulis ulang fitur di Next.js, server dari image resmi (**dipilih**) | Tampilan menyatu, perawatan server ringan | Pekerjaan UI paling banyak |
| Tanam build web Sorayomi | Sedikit kode | Tampilan bukan KomikDen, Sorayomi sudah diarsipkan |
| Salin source Suwayomi ke monorepo | Backend bisa diubah | Harus merawat fork Kotlin yang besar |

## Keputusan pelaksana

Nama route, pembagian komponen, dan bentuk query GraphQL ditentukan saat rencana kerja. Perilaku fitur mengikuti Sorayomi.
