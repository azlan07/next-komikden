# Dentachiyomi Phase 1 (Fondasi dan Baca) Implementation Plan

> **For agentic workers:** REQUIRED SUB-SKILL: Use superpowers:subagent-driven-development or superpowers:executing-plans to implement this plan task-by-task. Steps use checkbox (`- [ ]`) syntax for tracking.

**Goal:** Monorepo berisi KomikDen dan server Suwayomi, dengan menu Dentachiyomi yang bisa memasang extension, menjelajah source, dan membaca chapter.

**Architecture:** `apps/web` adalah KomikDen yang dipindah utuh, ditambah route statis `/dentachiyomi/*` yang memanggil GraphQL Suwayomi langsung dari browser. `apps/server` menjalankan image resmi lewat Docker Compose.

**Tech Stack:** Next.js 16 (ekspor statis), React 19, daisyUI 4, pnpm 10 workspace, `node --test`, Docker Compose.

**Spec:** `docs/superpowers/specs/2026-12-21-dentachiyomi-design.md`

Tahap 2 sampai 4 pada spec mendapat rencana masing-masing setelah tahap ini bisa dicoba. Filter dan preferensi source masuk tahap 4.

## Global Constraints

- Tidak ada push ke remote mana pun. Repo `azlan07/new-komikden` tidak diubah.
- Fitur KomikDen yang ada tidak berubah perilakunya.
- Tidak ada dependensi runtime baru. Data diambil dengan `fetch` bawaan.
- `output: 'export'` tetap. Tidak ada route dinamis; ID lewat query string.
- Alamat server default: `http://localhost:4567`.
- Port server hanya dibuka ke `127.0.0.1`.
- Teks UI berbahasa Indonesia, memakai kelas dan token KomikDen (`kd-*`, daisyUI prefix `du-`).
- `pnpm lint`, `pnpm test`, `pnpm build` lulus di akhir setiap task.
- ID source (`LongString`) selalu diperlakukan sebagai string.

## Review Focus

- Alamat server diketik tanpa `http://`, dengan `/` di akhir, atau dengan subpath: tetap tersambung (Task 3).
- GraphQL membalas 200 berisi `errors`: pesan error tampil, bukan daftar kosong (Task 3).
- Password salah atau belum diisi (401): pesan mengarah ke pengaturan (Task 3).
- ID source lebih besar dari `Number.MAX_SAFE_INTEGER`: tidak berubah (Task 4).
- Source mengulang judul yang sama di halaman berikutnya: tidak tampil ganda (Task 6).

## File Structure

```
package.json, pnpm-workspace.yaml      workspace root
apps/server/                           docker-compose.yml, .env.example, README.md
apps/web/                              seluruh KomikDen
apps/web/app/dentachiyomi/lib/         client.mjs, operations.mjs, lists.mjs
apps/web/app/dentachiyomi/components/  DentaShell, ServerImage, MangaGrid
apps/web/app/dentachiyomi/{,extensions,source,manga,read,settings}/page.jsx
```

---

### Task 1: Ubah menjadi monorepo

**Files:**
- Move (`git mv`): `app public tests jsconfig.json next.config.mjs package.json postcss.config.js tailwind.config.js eslint.config.mjs vercel.json .env.example` → `apps/web/`
- Create: `package.json`
- Modify: `pnpm-workspace.yaml`, `.gitignore`, `.github/workflows/*`, `README.md`

**Interfaces:**
- Produces: `pnpm dev|build|lint|test` dari root; hasil build di `apps/web/out/`.

- [ ] **Step 1:** Jalankan `pnpm install --frozen-lockfile && pnpm test && pnpm build` sebelum memindahkan apa pun. Catat jumlah tes yang lulus sebagai pembanding.
- [ ] **Step 2:** Pindahkan file. `docs/`, `README.md`, `pnpm-lock.yaml`, dan `pnpm-workspace.yaml` tetap di root. `package.json` root: `private`, `packageManager: pnpm@10.33.0`, skrip meneruskan dengan `pnpm --filter komikden-new <skrip>`. Tambahkan `packages: ['apps/web']` ke workspace tanpa menghapus `allowBuilds` dan `overrides`.
- [ ] **Step 3:** Ubah pola `.gitignore` yang diawali `/` agar berlaku di `apps/web`. Tambahkan `apps/server/data/` dan `apps/server/.env`. README: tulis struktur baru dan catatan bahwa Root Directory di Vercel harus `apps/web`.
- [ ] **Step 4:** Jalankan `pnpm install && pnpm lint && pnpm test && pnpm build`. Expected: lulus, jumlah tes sama dengan Step 1, `apps/web/out/index.html` ada. Tes yang membaca path relatif root diperbaiki di sini.
- [ ] **Step 5:** Commit: `refactor: move KomikDen into apps/web workspace`

### Task 2: Server Suwayomi

**Files:**
- Create: `apps/server/docker-compose.yml`, `apps/server/.env.example`, `apps/server/README.md`
- Modify: `package.json` (skrip `server:up`, `server:down`)

**Interfaces:**
- Produces: server di `http://localhost:4567`, GraphQL di `/api/graphql`.

- [ ] **Step 1:** Compose: image `ghcr.io/suwayomi/suwayomi-server:stable`, port `127.0.0.1:4567:4567`, volume `./data:/home/suwayomi/.local/share/Tachidesk`, env `AUTH_MODE=${AUTH_MODE:-none}`, `AUTH_USERNAME`, `AUTH_PASSWORD`, `restart: unless-stopped`. FlareSolverr tidak disertakan.
- [ ] **Step 2:** README: cara menjalankan, cara mengaktifkan `basic_auth`, dan peringatan bahwa auth wajib aktif sebelum port dibuka ke jaringan rumah.
- [ ] **Step 3:** `mkdir -p apps/server/data && pnpm server:up`, lalu `curl -s localhost:4567/api/graphql -H 'Content-Type: application/json' -d '{"query":"{aboutServer{version}}"}'`. Expected: JSON berisi versi.
- [ ] **Step 4:** Jalankan sekali dengan `AUTH_MODE=basic_auth`. Kirim preflight `OPTIONS` ke `/api/graphql` dengan `Origin: http://localhost:3000` dan `Access-Control-Request-Headers: authorization,content-type`. Expected: status 2xx dengan `Access-Control-Allow-Origin`. Jika 401, berhenti dan laporkan: browser tidak bisa memakai `basic_auth` lintas origin, dan desain perlu proxy.
- [ ] **Step 5:** Commit: `feat: add Suwayomi server compose setup`

### Task 3: Klien server

**Files:**
- Create: `apps/web/app/dentachiyomi/lib/client.mjs`
- Test: `apps/web/tests/dentachiyomi-client.test.mjs`

**Interfaces:**
- Produces:
  - `normalizeServerUrl(input: string): string` (melempar `Error` jika bukan http/https)
  - `loadSettings(): {url, username, password}` dan `saveSettings(settings): void` (localStorage, kunci `dentachiyomi.server`)
  - `assetUrl(path: string, settings): string`
  - `gql(query, variables, {signal, settings, fetchImpl}?): Promise<data>`
  - `class ServerError extends Error { kind: 'offline' | 'auth' | 'graphql' }`

- [ ] **Step 1: Tulis tes yang gagal**

```js
assert.equal(normalizeServerUrl(' localhost:4567/ '), 'http://localhost:4567');
assert.equal(normalizeServerUrl('https://rumah.lan/suwayomi//'), 'https://rumah.lan/suwayomi');
assert.throws(() => normalizeServerUrl('ftp://x'));
assert.equal(assetUrl('/api/v1/manga/1/thumbnail', { url: 'http://h/s' }), 'http://h/s/api/v1/manga/1/thumbnail');
await assert.rejects(gql('q', {}, { settings, fetchImpl: reply(200, { errors: [{ message: 'boom' }] }) }), { kind: 'graphql', message: 'boom' });
await assert.rejects(gql('q', {}, { settings, fetchImpl: reply(401) }), { kind: 'auth' });
await assert.rejects(gql('q', {}, { settings, fetchImpl: () => Promise.reject(new TypeError()) }), { kind: 'offline' });
```

Tambahkan satu tes bahwa header `Authorization: Basic …` hanya dikirim jika `username` terisi, dan benar untuk password non-ASCII.

- [ ] **Step 2:** `pnpm test`. Expected: FAIL, modul belum ada.
- [ ] **Step 3:** Implementasikan. Pakai `requestSignal` dari `app/utils/requestSignal.mjs` dan `credentials: 'omit'`. `loadSettings` mengembalikan default jika tidak ada `window` atau JSON rusak.
- [ ] **Step 4:** `pnpm test`. Expected: PASS.
- [ ] **Step 5:** Commit: `feat: add Suwayomi GraphQL client`

### Task 4: Operasi, kerangka halaman, pengaturan, menu

**Files:**
- Create: `lib/operations.mjs`, `components/DentaShell.jsx`, `components/ServerImage.jsx`, `settings/page.jsx` (di bawah `apps/web/app/dentachiyomi/`)
- Create: `apps/web/scripts/check-operations.mjs`
- Modify: `apps/web/app/components/SiteHeader.jsx`
- Test: `apps/web/tests/dentachiyomi-operations.test.mjs`

**Interfaces:**
- Consumes: `gql`, `loadSettings`, `saveSettings`, `assetUrl`, `ServerError`.
- Produces:
  - `operations.mjs`: konstanta string `ABOUT, SOURCES, EXTENSIONS, FETCH_EXTENSIONS, UPDATE_EXTENSION, STORES, ADD_STORE, REMOVE_STORE, SOURCE_MANGA, MANGA, FETCH_MANGA, CHAPTER_PAGES`
  - `<DentaShell active="Sumber"|"Extension"|"Pengaturan">`: `SiteHeader active="Dentachiyomi"` plus subnavigasi
  - `<ServerImage path alt />`: `<img>` biasa tanpa auth; `fetch` lalu object URL (dicabut saat unmount) dengan auth; placeholder `/placeholder-manga.svg` saat gagal

Isi operasi (nama field mengikuti schema server):

| Konstanta | Operasi |
| --- | --- |
| `ABOUT` | `aboutServer { name version }` |
| `SOURCES` | `sources { nodes { id name displayName lang iconUrl supportsLatest } }` |
| `EXTENSIONS` | `extensions { nodes { pkgName name lang versionName iconUrl isInstalled hasUpdate isObsolete contentWarning } }` |
| `FETCH_EXTENSIONS` | `fetchExtensions(input: {}) { extensions { pkgName } }` |
| `UPDATE_EXTENSION` | `updateExtension(input: {id: $id, patch: $patch}) { extension { pkgName isInstalled hasUpdate } }` |
| `STORES` | `extensionStores { nodes { name indexUrl } }` |
| `ADD_STORE` / `REMOVE_STORE` | `addExtensionStore` / `removeExtensionStore(input: {indexUrl: $indexUrl}) { extensionStore { indexUrl } }` |
| `SOURCE_MANGA` | `fetchSourceManga(input: {source: $source, type: $type, page: $page, query: $query}) { hasNextPage mangas { id title thumbnailUrl } }` |
| `MANGA` | `manga(id: $id) { id title thumbnailUrl author artist description genre status initialized source { displayName } }` dan `chapters(condition: {mangaId: $id}, order: [{by: SOURCE_ORDER, byType: DESC}]) { nodes { id name chapterNumber scanlator uploadDate sourceOrder mangaId } }` |
| `FETCH_MANGA` | `fetchMangaAndChapters(input: {id: $id, fetchManga: true, fetchChapters: true}) { manga { id } chapters { id } }` |
| `CHAPTER_PAGES` | `fetchChapterPages(input: {chapterId: $id}) { pages chapter { id name mangaId sourceOrder } }` |

- [ ] **Step 1:** Tes yang gagal: setiap konstanta diekspor dan diawali `query` atau `mutation`; `SOURCE_MANGA` mendeklarasikan `$source: LongString!`; `gql` mengirim `{ source: '9223372036854775807' }` apa adanya di body.
- [ ] **Step 2:** `pnpm test`. Expected: FAIL.
- [ ] **Step 3:** Tulis `operations.mjs`. `check-operations.mjs` mengirim tiap operasi ke server hidup tanpa variabel dan gagal hanya pada error validasi schema (field, argumen, atau tipe tidak dikenal).
- [ ] **Step 4:** `pnpm test` dan `node apps/web/scripts/check-operations.mjs`. Expected: PASS. Jika `:stable` tidak mengenal suatu field, sesuaikan operasi dengan schema server itu dan catat di commit.
- [ ] **Step 5:** Buat `DentaShell`, `ServerImage`, halaman pengaturan (URL, username, password, tombol "Tes koneksi" yang menampilkan versi server, daftar repo extension dengan tambah dan hapus). Tambahkan link `Dentachiyomi` di `SiteHeader`. `ServerError` kind `offline` dan `auth` menampilkan pesan dan link ke pengaturan.
- [ ] **Step 6:** Di browser (`pnpm dev`): menu muncul, tes koneksi berhasil, alamat salah menampilkan pesan, header tidak meluap pada lebar 320 px. `pnpm lint && pnpm build` lulus.
- [ ] **Step 7:** Commit: `feat: add Dentachiyomi menu and server settings`

### Task 5: Extension

**Files:**
- Create: `apps/web/app/dentachiyomi/extensions/page.jsx`, `apps/web/app/dentachiyomi/lib/lists.mjs`
- Test: `apps/web/tests/dentachiyomi-lists.test.mjs`

**Interfaces:**
- Consumes: `EXTENSIONS`, `FETCH_EXTENSIONS`, `UPDATE_EXTENSION`, `DentaShell`, `ServerImage`.
- Produces: `groupExtensions(list, {q, lang}): {updates, installed, available}`, tiap grup terurut nama.

- [ ] **Step 1:** Tes yang gagal: extension dengan `hasUpdate` hanya masuk `updates`; `q` tidak peka huruf besar; `lang: ''` berarti semua; daftar kosong menghasilkan tiga grup kosong.
- [ ] **Step 2:** `pnpm test`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan fungsi dan halaman: muat daftar, tombol segarkan (`FETCH_EXTENSIONS`), cari, filter bahasa, tombol pasang, perbarui, hapus (`patch` `{install|update|uninstall: true}`). Tombol nonaktif selama proses. Tanpa repo, tampilkan arahan ke pengaturan.
- [ ] **Step 4:** `pnpm test`, lalu di browser: tambah URL repo pilihan pemilik, pasang satu extension, hapus, pasang lagi. Jika URL repo belum tersedia, minta ke pemilik.
- [ ] **Step 5:** Commit: `feat: add extension management`

### Task 6: Source, browse, dan search

**Files:**
- Create: `apps/web/app/dentachiyomi/page.jsx`, `source/page.jsx`, `components/MangaGrid.jsx`
- Modify: `lib/lists.mjs`
- Test: `apps/web/tests/dentachiyomi-lists.test.mjs`

**Interfaces:**
- Consumes: `SOURCES`, `SOURCE_MANGA`.
- Produces: `mergePage(current, next): Manga[]` (unik berdasarkan `id`, urutan dipertahankan); `<MangaGrid mangas />` yang menautkan ke `/dentachiyomi/manga/?id=`.

- [ ] **Step 1:** Tes yang gagal: `mergePage([{id:1},{id:2}], [{id:2},{id:3}])` menghasilkan id `1,2,3`.
- [ ] **Step 2:** `pnpm test`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan. `/dentachiyomi/` menampilkan source per bahasa. `source/?id=&type=&q=` punya tab Populer dan Terbaru (hanya jika `supportsLatest`), pencarian, dan tombol "Muat lagi". Batalkan request lama dengan `AbortController` saat tab atau pencarian berganti. Baca query string mengikuti pola halaman `app/comics`.
- [ ] **Step 4:** `pnpm test && pnpm build`, lalu di browser: populer, terbaru, cari, muat lagi, ganti tab cepat tidak mencampur hasil.
- [ ] **Step 5:** Commit: `feat: add source browsing and search`

### Task 7: Detail manga dan daftar chapter

**Files:**
- Create: `apps/web/app/dentachiyomi/manga/page.jsx`

**Interfaces:**
- Consumes: `MANGA`, `FETCH_MANGA`, `ServerImage`.
- Produces: link chapter `/dentachiyomi/read/?chapter=<id>`.

- [ ] **Step 1:** Implementasikan: muat `MANGA`; jika `initialized` false atau chapter kosong, jalankan `FETCH_MANGA` lalu muat ulang. Tombol segarkan. Paginasi 20 chapter seperti halaman detail KomikDen. ID tidak valid menampilkan pesan.
- [ ] **Step 2:** Di browser: buka judul dari browse, cover dan chapter tampil, `?id=abc` menampilkan pesan. `pnpm lint && pnpm test && pnpm build` lulus.
- [ ] **Step 3:** Commit: `feat: add manga detail and chapter list`

### Task 8: Reader dasar

**Files:**
- Create: `apps/web/app/dentachiyomi/read/page.jsx`
- Modify: `lib/lists.mjs`, `README.md`
- Test: `apps/web/tests/dentachiyomi-lists.test.mjs`

**Interfaces:**
- Consumes: `CHAPTER_PAGES`, `MANGA`, `ServerImage`.
- Produces: `neighbors(chapters, id): {prev, next}` berdasarkan `sourceOrder` (`next` = order lebih besar).

- [ ] **Step 1:** Tes yang gagal: urutan masukan acak tetap benar; chapter pertama `prev: null`; terakhir `next: null`; id tidak ada menghasilkan keduanya `null`.
- [ ] **Step 2:** `pnpm test`. Expected: FAIL.
- [ ] **Step 3:** Implementasikan reader vertikal dengan gambar lazy, tombol sebelumnya, berikutnya, dan kembali ke detail, serta coba ulang saat halaman gagal. Ikuti tampilan reader `app/chapters`.
- [ ] **Step 4:** `pnpm test && pnpm build`. Di browser dengan `AUTH_MODE` `none` lalu `basic_auth`: baca satu chapter penuh, pindah chapter. Katalog, Pustaka, dan Unduhan KomikDen tetap jalan.
- [ ] **Step 5:** Lengkapi README (cara memakai Dentachiyomi), lalu commit: `feat: add Dentachiyomi reader`
