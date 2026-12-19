# Audit KomikDen

> Catatan 20 Desember 2026: angka advisory di bawah berlaku pada tanggalnya. Audit terbaru ada di [docs/audits/](audits/).

19 November 2026 WIB. KomikDen adalah frontend statis untuk membaca katalog dan chapter dari API pihak ketiga. Pustaka serta riwayat baca disimpan di perangkat. Chapter yang diunduh tersimpan di IndexedDB dan shell pembaca offline disimpan oleh service worker. Beban yang diasumsikan adalah kunjungan publik dengan pembacaan dan unduhan oleh pengguna per perangkat. Kapasitas layanan pihak ketiga berada di luar kendali KomikDen.

## Temuan dan tindakan

| Prioritas | Temuan | Dampak dan tindakan |
| --- | --- | --- |
| Tinggi | Rute lama menangani autentikasi, database, dan proxy HTTP. | Rute tersebut menambah permukaan serangan dan tanggung jawab operasional. Build akhir adalah ekspor statis, tanpa rute API milik KomikDen, sesi akun, atau akses database. |
| Tinggi | Versi lama Next.js dan dependensi runtime membawa advisori. | Next.js dan React diperbarui. Paket sisi server serta pemroses HTML yang tidak dipakai dihapus. Lockfile diperiksa ulang. |
| Tinggi | Cache runtime service worker sebelumnya terlalu luas dan dapat membuang shell reader pada pembaruan. | API pihak ketiga tetap melalui jaringan. Cache aset statis Next.js dibatasi. Cache reader yang sengaja dibuat saat mengunduh dipertahankan saat aktivasi worker. |
| Menengah | Manifest menunjuk screenshot yang tidak tersedia. | Manifest sekarang menunjuk ikon yang tersedia. Instalasi memakai scope root dan mode standalone. |
| Menengah | Penggunaan reader dan Unduhan di layar kecil perlu ruang untuk kontrol dan safe area. | Panel Unduhan serta Pustaka menggunakan sistem tampilan yang sama. Navigasi bawah memberi ruang untuk indikator sistem. Link dan tombol memiliki nama yang dapat dibaca teknologi bantu. |
| Menengah | Browser KomikDen tidak menerima `Access-Control-Allow-Origin` untuk API diskusi. Routing eksternal Vercel mendapat HTTP 403 dari Cloudflare Shinigami. | Produksi membuka diskusi di halaman Shinigami yang sesuai tanpa memanggil API diskusi yang diblokir. Panel inline tersedia setelah penyedia mengizinkan origin deployment dan konfigurasi diaktifkan saat build. |
| Rendah | Katalog membawa pustaka HTTP tambahan dan worker menahan gambar dari jaringan. | Katalog memakai Fetch bawaan dengan timeout dan pembatalan. Cache runtime gambar umum dihapus. Ekspor PDF dimuat saat pengguna memintanya. |

## Hasil verifikasi

- `pnpm lint`, enam tes unit, dan `pnpm build` lulus. `pnpm audit` melaporkan nol advisori yang diketahui pada lockfile yang diuji.
- Chromium mengonfirmasi manifest standalone, service worker aktif, dan tiga ikon merespons 200. Pemeriksaan katalog pada lebar 320, 390, 768, 820, 1024 dan 1440 px tidak menemukan overflow horizontal atau tumpang tindih sinopsis dengan footer kartu. Fokus keyboard pada pencarian tampak.
- Alur browser mobile memverifikasi 24 → 48 judul, reset filter Project/Mirror, filter gabungan, sortir, paginasi chapter, gambar reader, pustaka yang bertahan setelah reload, tautan komentar, dan perpindahan Chapter 0 → 1.
- Browser benar-benar disetel offline. Unduhan yang dibuat dari halaman detail tetap muncul saat membuka Unduhan dalam kondisi offline, dan seluruh 11 halaman chapter sampel tampil dari IndexedDB.
- Katalog memuat sekitar 540 KiB JavaScript pada pengukuran lokal tanpa kompresi HTTP. Ukuran ini mencakup runtime Next.js dan chunk halaman katalog. Gambar CDN dan pustaka PDF yang dimuat saat diminta dihitung terpisah.

## Batas pemeriksaan

- Instalasi dan layout diuji pada Chromium yang menjalankan viewport mobile. Perilaku fullscreen TWA memerlukan Android fisik dan sertifikat domain yang sesuai.
- Hasil pencarian, gambar, dan ketersediaan KomikCast bergantung pada upstream. Kegagalan request ditampilkan di UI.
- Pengujian tidak menekan layanan pihak ketiga dengan uji beban. Statistik jaringan hanya mewakili perangkat emulasi, build, dan koneksi saat pemeriksaan.

## Rilis v2.0.0

- Header, favicon, ikon PWA, dan launcher Android memakai monogram KD. Label `v2 new` tampil di header. Footer memberi kredit kepada utiedev dan menautkan Shinigami.
- Tema brutalism, warna ungu pada fokus dan seleksi, latar biru tua global, ikon logo lama, dan aset template tanpa pemakai dihapus. Loading, skeleton, notifikasi, badge dan panel memakai token KomikDen.
- Komentar seri dan chapter memakai panel baca saja yang sama. Reaksi tamu berbagi state per halaman dengan bagian akhir reader, dan enam PNG asli disajikan sebagai aset statis. Pembaruan service worker mempertahankan cache reader offline.
- Lint, delapan tes unit, dan ekspor statis lulus. Audit dependensi tidak menemukan advisori yang diketahui.
- Playwright memeriksa panel pada lebar 320, 390, 768, 1024, dan 1440 px. Paginasi, sortir, spoiler, serta aksi pilih, ganti, dan hapus reaksi diuji dengan respons lokal. Uji terpisah mengonfirmasi fallback CORS dengan API live, manifest PWA, dan cache unduhan yang tetap tersimpan setelah worker baru aktif.

## Audit akses diskusi

Pada sampel **Immortal's Way Of Life**, Chapter 38, endpoint Shinigami mengembalikan HTTP 200 dengan 65 komentar utama saat audit. Origin resmi Shinigami menerima header CORS yang sesuai, sedangkan origin produksi KomikDen tidak menerimanya. Percobaan routing eksternal di produksi mendapat HTTP 403 dengan halaman blokir Cloudflare. Dua endpoint lama yang tercatat di dokumentasi lokal juga mendapat HTTP 403.

Setelan default memakai tautan ke seri atau chapter Shinigami. Untuk mengaktifkan panel inline, verifikasi izin origin pada `GET /comment/api/v2/comments`, `GET /comment/api/v2/pages/reactions`, dan preflight POST reaksi tamu. Build tetap memakai ekspor statis.
