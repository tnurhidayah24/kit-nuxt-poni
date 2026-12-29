# kit-nuxt-poni

Pure frontend starter dashboard berbasis **Nuxt 4**, **Vue 3**, **Pinia**, **Tailwind CSS v4**, **i18n (ID/EN)**, **Color Mode**, dan **Teksara Editor**.

## Cara Pakai sebagai Template

Setelah repo ini di-push ke GitHub (public):

```bash
# Memakai pnpm
pnpm create nuxt@latest dashboard-baru -t gh:username/kit-nuxt-poni

# Memakai npm
npm create nuxt@latest dashboard-baru -- -t gh:username/kit-nuxt-poni
```

## Development

```bash
npm install
npm run dev
```

## Fitur Bawaan

- **Halaman:** Overview, Articles (termasuk editor Teksara & preview SEO), Categories, Media, Comments, Users, Settings (grid responsif), dan Login.
- **Caching in-memory:** `shared/utils/studio-cache.ts` + `app/stores/studioLists.ts` + `app/composables/useStudioList.ts` dengan TTL per resource (`categories` 5m, `posts`/`users` 1m, `overview`/`comments` 15d), request deduplication, batas 40 entry, invalidasi relasional, dan sinkronisasi lintas tab via `BroadcastChannel`.
- **Tema & Multibahasa:** Light/dark mode tersimpan di cookie serta bahasa Indonesia & English (`@nuxtjs/i18n`).

## Panduan Integrasi ke Project Nyata (3 Titik Utama)

1. **Branding (`app/app.config.ts`)** — Ubah `name`, `wordmark`, `initials`, `domain`, dan `eyebrow` dari satu file.
2. **Data & API (`shared/data/mock.ts` & `server/api/`)** — Ganti mock endpoint Nitro tipis di `server/api/` agar meneruskan request ke backend pilihan Anda (Golang, Hono, REST, GraphQL, dll.).
3. **Autentikasi (`app/stores/auth.ts`)** — Ubah auth store mock lokal menjadi sesi autentikasi sungguhan, lalu tambahkan route middleware di `app/middleware/` jika halaman dashboard perlu dikunci.
