# Audit KomikDen

19 November 2026 WIB. KomikDen adalah frontend statis untuk membaca katalog dan chapter dari API pihak ketiga. Pustaka serta riwayat baca disimpan di perangkat. Chapter yang diunduh tersimpan di IndexedDB dan shell pembaca offline disimpan oleh service worker. Beban yang diasumsikan adalah kunjungan publik dengan pembacaan dan unduhan oleh pengguna per perangkat. Kapasitas layanan pihak ketiga berada di luar kendali KomikDen.

## Temuan dan tindakan

| Prioritas | Temuan | Dampak dan tindakan |
| --- | --- | --- |
| Tinggi | Rute lama menangani autentikasi, database, dan proxy HTTP. | Rute tersebut menambah permukaan serangan dan tanggung jawab operasional. Build akhir adalah ekspor statis, tanpa rute API milik KomikDen, sesi akun, atau akses database. |
| Tinggi | Versi lama Next.js dan dependensi runtime membawa advisori. | Next.js dan React diperbarui. Paket sisi server serta pemroses HTML yang tidak dipakai dihapus. Lockfile diperiksa ulang. |
| Tinggi | Cache runtime service worker sebelumnya terlalu luas dan dapat membuang shell reader pada pembaruan. | API pihak ketiga tetap melalui jaringan. Cache aset statis Next.js dibatasi. Cache reader yang sengaja dibuat saat mengunduh dipertahankan saat aktivasi worker. |
| Menengah | Manifest menunjuk screenshot yang tidak tersedia. | Manifest sekarang menunjuk ikon yang tersedia. Instalasi memakai scope root dan mode standalone. |
| Menengah | Penggunaan reader dan Unduhan di layar kecil perlu ruang untuk kontrol dan safe area. | Panel Unduhan serta Pustaka menggunakan sistem tampilan yang sama. Navigasi bawah memberi ruang untuk indikator sistem. Link dan tombol memiliki nama yang dapat dibaca teknologi bantu. |
| Menengah | API komentar menanggapi request HTTP, tetapi tidak mengizinkan origin KomikDen lewat CORS. | Tombol komentar membawa pengguna ke halaman seri atau chapter di Shinigami. Renderer KomikDen tetap mengakses katalog dan chapter lewat API publik yang mengizinkan browser. |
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
