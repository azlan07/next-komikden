# Suwayomi-Server

Dari root monorepo:

```sh
pnpm server:up     # http://localhost:4567
pnpm server:down
```

Data server tersimpan di `apps/server/data/`. Container berjalan sebagai UID 1000, jadi folder itu harus bisa ditulisi UID tersebut.

## Password

Salin `.env.example` menjadi `.env`, isi `AUTH_MODE=basic_auth`, `AUTH_USERNAME`, dan `AUTH_PASSWORD`, lalu jalankan ulang `pnpm server:up`. Isi data yang sama di halaman pengaturan Dentachiyomi.

**Peringatan:** tanpa password, halaman web lain yang dibuka di browser berpotensi memanggil server ini. Aktifkan `basic_auth` sebelum port dibuka ke jaringan rumah (mengubah `127.0.0.1` di `docker-compose.yml`).
