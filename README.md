# KomikDen v2 new

Katalog dan pembaca manga, manhwa, dan manhua berbahasa Indonesia. Katalog Shinigami memuat 24 judul per batch dan mendukung pencarian, pengurutan, filter Project/Mirror, dan taksonomi. Detail seri, reader, pustaka lokal, dan ekspor PDF tersedia di antarmuka yang sama. KomikDen dibangun sebagai frontend statis yang membaca API publik pihak ketiga.

[KomikDen produksi](https://new-komikden.vercel.app/) · [Audit teknis](docs/AUDIT.md) · [Build APK Android](https://github.com/azlan07/new-komikden/actions/workflows/android.yml)

Clone by **utiedev**. [Shinigami](https://s1.shinigami.mx/)

## Preview

| Tinta Laut · Mode gelap | Kertas Biru · Mode terang |
| --- | --- |
| ![Detail komik KomikDen dalam mode gelap Tinta Laut](docs/previews/komikden-dark.webp) | ![Detail komik KomikDen dalam mode terang Kertas Biru](docs/previews/komikden-light.webp) |

Tombol matahari dan bulan tersedia di header dan reader. Tema mengikuti pengaturan perangkat pada kunjungan pertama, lalu menyimpan pilihan di browser. Halaman detail menampilkan kartu bergambar dan paginasi hingga 20 chapter per halaman.

## Menjalankan secara lokal

Gunakan Node.js 22 atau 24 dan pnpm 10.

```sh
corepack enable
pnpm install --frozen-lockfile
pnpm dev
```

Buka [http://localhost:3000](http://localhost:3000/). KomikCast tersedia sebagai sumber opsional pada localhost selama endpoint mendukung akses browser.

Di detail seri dan reader, **Komentar di Shinigami** membuka halaman sumber yang sesuai. Shinigami belum mengizinkan origin KomikDen membaca API diskusi lewat browser. Routing eksternal Vercel juga mendapat HTTP 403 dari Cloudflare Shinigami.

Setelah penyedia mengizinkan origin deployment untuk endpoint komentar dan reaksi tamu, atur `NEXT_PUBLIC_SHINIGAMI_DISCUSSION_ENABLED=true` lalu build ulang. Konfigurasi ini mengaktifkan panel baca saja, sortir, paginasi, dan reaksi tamu. Loading, skeleton, badge, dan alert daisyUI memakai token KomikDen. Enam PNG di `public/reactions/` berasal dari [aset reaksi Shinigami](https://s1.shinigami.mx/).

## Pemeriksaan dan deployment

```sh
pnpm lint
pnpm test
pnpm audit --prod
pnpm build
python3 -m http.server --directory out 3000
```

Build menghasilkan situs statis di `out/`. Deploy direktori itu ke host HTTPS. Konfigurasi Vercel menyediakan header manifest dan service worker serta memetakan tautan lama ke halaman viewer. Pustaka, riwayat baca, dan chapter unduhan tersimpan di perangkat.

## PWA dan baca offline

Dari Chrome Android, buka [KomikDen](https://new-komikden.vercel.app/) lalu pilih **Pasang aplikasi** jika tombol tampil. Opsi **Tambahkan ke layar utama** atau **Instal aplikasi** juga bisa tersedia di menu browser. Pada iOS, gunakan **Bagikan → Tambahkan ke Layar Utama** di Safari.

Instalasi PWA memakai HTTPS. Untuk mencoba di komputer sendiri, Chromium juga menerima `localhost`. Simpan chapter saat online dengan **Unduh PDF**, lalu buka **Unduhan** untuk membaca salinannya tanpa koneksi. Katalog dan ulasan mengambil data dari layanan sumber. Data unduhan disimpan pada perangkat dan dapat ikut terhapus saat data situs dibersihkan.

## APK Android

1. Buka workflow [Build Android APK](https://github.com/azlan07/new-komikden/actions/workflows/android.yml).
2. Pilih run yang berhasil, unduh artefak **KomikDen-Android**, lalu ekstrak `KomikDen-debug.apk`.
3. Pasang di perangkat Android 7 atau lebih baru yang mengizinkan instalasi dari sumber tersebut. Build debug memakai sertifikat pengujian dan paket `app.komikden.android`.

APK memakai Trusted Web Activity (TWA), yaitu antarmuka Android yang membuka domain KomikDen lewat browser yang mendukungnya. Tombol launcher dan penandatanganan APK berasal dari proyek Android. Katalog tetap tersambung ke domain produksi.

Untuk fullscreen TWA, ambil SHA-256 sertifikat build dari `signature.txt` dalam artefak. Isi `ANDROID_SHA256_FINGERPRINTS` pada deployment dengan fingerprint format `AA:BB:…` (lihat `assetlinks.json` dalam artefak), lalu deploy ulang. Periksa [Digital Asset Links](https://new-komikden.vercel.app/.well-known/assetlinks.json) dan pastikan paket serta fingerprint cocok. Tanpa asosiasi tersebut, APK membuka tampilan Custom Tab dengan toolbar browser. Gunakan keystore rilis yang sama untuk distribusi dan pembaruan Android jangka panjang. Simpan keystore serta sandinya di luar Git.

Untuk build lokal Android, siapkan JDK 17, Gradle 8.13, Android SDK 36 dan Build Tools 36.0.0, lalu jalankan `gradle -p android assembleDebug`. Hasilnya ada di `android/app/build/outputs/apk/debug/app-debug.apk`.
