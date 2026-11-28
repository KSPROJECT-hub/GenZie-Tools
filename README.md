# Asisten AI (GitHub Pages + Cloudflare Worker)

Isi folder:
- `index.html`: website chat (di-host di GitHub Pages)
- `worker.js`: proxy kecil yang menyimpan API key dan meneruskan permintaan ke API Anthropic
- `wrangler.toml`: konfigurasi Worker (untuk deploy lewat terminal)

Kenapa perlu Worker? GitHub Pages hanya file statis. Kalau API key ditaruh di `index.html`, siapa pun bisa melihat dan memakainya.

## Cara tercepat (tanpa Cloudflare)
Cocok untuk pemakaian pribadi, termasuk dari HP:
1. Upload `index.html` ke GitHub Pages (Langkah 4 di bawah).
2. Buka websitenya, ketuk ikon **⚙** di bagian atas, lalu tempel API key Anthropic-mu dan **Simpan**.
3. Key hanya tersimpan di browser perangkatmu dan dikirim langsung ke Anthropic. Jangan memasukkan key di perangkat milik orang lain.

Kalau websitenya mau dipakai orang lain, gunakan cara Worker di bawah supaya key-mu tidak perlu dibagikan.

## Langkah 1: Buat API key
1. Daftar di https://console.anthropic.com
2. Buka **API Keys**, buat key baru, dan salin.
3. Di **Billing**, isi saldo dan **atur batas pengeluaran bulanan** (penting).

## Langkah 2: Deploy Worker di Cloudflare (tanpa terminal)
1. Daftar gratis di https://dash.cloudflare.com
2. **Workers & Pages** → **Create** → **Create Worker** → beri nama (mis. `asisten-ai-proxy`) → **Deploy**.
3. Klik **Edit code**, hapus isinya, tempel seluruh isi `worker.js`, lalu **Deploy**.
4. Buka **Settings** → **Variables and Secrets**:
   - Tambah **Secret** bernama `ANTHROPIC_API_KEY`, isi dengan API key-mu.
   - Tambah **Variable** bernama `ALLOWED_ORIGIN`, isi `https://USERNAME.github.io` (ganti USERNAME dengan username GitHub-mu; tanpa path dan tanpa `/` di akhir).
5. Salin URL Worker-mu, bentuknya `https://asisten-ai-proxy.NAMAKAMU.workers.dev`.

(Alternatif lewat terminal: edit `wrangler.toml`, lalu jalankan `npx wrangler deploy` dan `npx wrangler secret put ANTHROPIC_API_KEY`.)

## Langkah 3: Hubungkan website ke Worker
Kamu bisa mengisi alamat Worker lewat ikon **⚙** di website (tanpa mengedit kode), atau buka `index.html` dan cari baris ini di awal bagian `<script>`:

```js
var API="https://GANTI-DENGAN-URL-WORKER.workers.dev";
```

Ganti dengan URL Worker-mu.

## Langkah 4: Upload ke GitHub Pages
1. Buat repository baru di GitHub (mis. `asisten-ai`).
2. Upload `index.html` ke repository itu.
3. **Settings** → **Pages** → Source: **Deploy from a branch** → Branch: `main`, folder `/ (root)` → **Save**.
4. Tunggu 1 sampai 2 menit. Alamatnya `https://USERNAME.github.io/asisten-ai/`.

Pastikan `ALLOWED_ORIGIN` di Worker sama dengan `https://USERNAME.github.io`.

## Keamanan dan biaya
- Setiap pesan memakai saldo API-mu. Mode **Mendalam** memakai model terbesar dan paling mahal; mode **Cepat** paling murah.
- `ALLOWED_ORIGIN` hanya mencegah situs lain memakai Worker-mu lewat browser. Orang yang paham teknis masih bisa memanggil Worker langsung, jadi **atur batas pengeluaran** di console Anthropic.
- Disarankan menambah aturan pembatas laju di Cloudflare: **Security** → **WAF** → **Rate limiting rules**.
- Jangan bagikan API key dan jangan menaruhnya di `index.html`.

## Pemecahan masalah
- **"Alamat server AI belum diatur"**: variabel `API` di `index.html` belum diganti.
- **"Server menolak permintaan"**: `ALLOWED_ORIGIN` tidak sama dengan alamat GitHub Pages-mu.
- **"Tidak bisa terhubung ke server AI"**: URL Worker salah atau Worker belum di-deploy.
- **Error dari model (404)**: nama model berubah. Isi variabel `MODEL_QUICK`, `MODEL_DEFAULT`, `MODEL_COMPLEX` di Worker dengan nama model terbaru dari dokumentasi Anthropic.
