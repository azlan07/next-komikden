# KomikDen v2 new

Katalog dan pembaca manga, manhwa, dan manhua berbahasa Indonesia. Katalog Shinigami memuat 24 judul per batch dan mendukung pencarian, pengurutan, filter Project/Mirror, dan taksonomi. Detail seri, reader, pustaka lokal, dan ekspor PDF tersedia di antarmuka yang sama. KomikDen dibangun sebagai frontend statis yang membaca API publik pihak ketiga.

[KomikDen produksi](https://new-komikden.vercel.app/) · [Audit teknis](docs/AUDIT.md)

Clone by **utiedev**. [Shinigami](https://s1.shinigami.mx/)

## Preview

| Tinta Laut · Mode gelap | Kertas Biru · Mode terang |
| --- | --- |
| ![Detail komik KomikDen dalam mode gelap Tinta Laut](docs/previews/komikden-dark.webp) | ![Detail komik KomikDen dalam mode terang Kertas Biru](docs/previews/komikden-light.webp) |

Tombol matahari dan bulan tersedia di header dan reader. Tema mengikuti pengaturan perangkat pada kunjungan pertama, lalu menyimpan pilihan di browser. Halaman detail menampilkan kartu bergambar dan paginasi hingga 20 chapter per halaman.

## Struktur monorepo

- `apps/web`: KomikDen dan Dentachiyomi (Next.js, ekspor statis).
- `apps/server`: Suwayomi-Server lewat Docker Compose.

Perintah di bawah dijalankan dari root. Di Vercel, **Root Directory** proyek harus diganti menjadi `apps/web`.

## Dentachiyomi

Menu **Dentachiyomi** adalah klien web untuk Suwayomi-Server: library, kategori, update, riwayat, sumber, pencarian global, antrean unduhan, extension, reader, pindah sumber, backup, dan pengaturan server.

1. Buka **Dentachiyomi → Pengaturan**, isi alamat server, username, dan password.
2. Tambahkan repo extension, buka **Extension**, tekan **Segarkan**, lalu pasang sumber.
3. `Ctrl+K` membuka pencarian global.

Alamat server bawaan diatur lewat `NEXT_PUBLIC_SUWAYOMI_URL` saat build. Untuk server lokal isi `http://localhost:4567`.

Jika server memakai `basic_auth`, pemulihan backup hanya bisa dari WebUI server.

## Menjalankan secara lokal

Gunakan Node.js 22 atau 24 dan pnpm 10.

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Buka [http://localhost:3000](http://localhost:3000/). KomikCast tersedia sebagai sumber opsional pada localhost selama endpoint mendukung akses browser.

Di detail seri dan reader, **Komentar di Shinigami** membuka halaman sumber yang sesuai. Shinigami belum mengizinkan origin KomikDen membaca API diskusi lewat browser. Routing eksternal Vercel juga mendapat HTTP 403 dari Cloudflare Shinigami.

Setelah penyedia mengizinkan origin deployment untuk endpoint komentar dan reaksi tamu, atur `NEXT_PUBLIC_SHINIGAMI_DISCUSSION_ENABLED=true` lalu build ulang. Konfigurasi ini mengaktifkan panel baca saja, sortir, paginasi, dan reaksi tamu. Loading, skeleton, badge, dan alert daisyUI memakai token KomikDen. Enam PNG di `apps/web/public/reactions/` berasal dari [aset reaksi Shinigami](https://s1.shinigami.mx/).

## Pemeriksaan dan deployment

```sh
pnpm lint
pnpm test
pnpm audit --prod
pnpm build
python3 -m http.server --directory apps/web/out 3000
```

Build menghasilkan situs statis di `apps/web/out/`. Deploy direktori itu ke host HTTPS. Konfigurasi Vercel menyediakan header manifest dan service worker serta memetakan tautan lama ke halaman viewer. Pustaka, riwayat baca, dan chapter unduhan tersimpan di perangkat.

## PWA dan baca offline

Dari Chrome Android, buka [KomikDen](https://new-komikden.vercel.app/) lalu pilih **Pasang aplikasi** jika tombol tampil. Opsi **Tambahkan ke layar utama** atau **Instal aplikasi** juga bisa tersedia di menu browser. Pada iOS, gunakan **Bagikan → Tambahkan ke Layar Utama** di Safari.

Instalasi PWA memakai HTTPS. Untuk mencoba di komputer sendiri, Chromium juga menerima `localhost`. Simpan chapter saat online dengan **Unduh PDF**, lalu buka **Unduhan** untuk membaca salinannya tanpa koneksi. Katalog dan ulasan mengambil data dari layanan sumber. Data unduhan disimpan pada perangkat dan dapat ikut terhapus saat data situs dibersihkan.
