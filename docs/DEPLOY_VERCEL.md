# Deploy Frontend ke Vercel

## Prasyarat

- [Vercel Account](https://vercel.com/signup) (gratis)
- Git repository di GitHub
- Backend server UPT sudah siap (catat URL-nya)

## Step-by-Step Deployment

### 1. Push Code ke GitHub

```bash
git add .
git commit -m "Setup Vercel deployment"
git push origin main
```

### 2. Update Backend URL di Vercel

Edit file `.env.production` dengan URL backend server UPT Anda:

```
VITE_API_URL=https://your-server-upt-ip-or-domain/api
```

Contoh:

```
VITE_API_URL=https://192.168.1.100/api
# atau
VITE_API_URL=https://pendaftaran.upt.local/api
```

### 3. Deploy ke Vercel - Opsi A (Recommended - Dashboard GUI)

1. Buka https://vercel.com/new
2. Pilih "Import Git Repository"
3. Masukkan URL GitHub repository Anda
4. Pilih "Next"
5. Di bagian "Root Directory", masukkan: `client`
6. Build Command: `npm run build` (default)
7. Output Directory: `dist` (default)
8. Environment Variables:
   - Klik "Add"
   - Name: `VITE_API_URL`
   - Value: `https://your-server-upt.com/api`
   - Klik "Add Environment Variable"
9. Klik "Deploy"
10. Tunggu hingga build selesai (biasanya 2-5 menit)

### 4. Deploy ke Vercel - Opsi B (CLI - Lebih cepat)

```bash
# Install Vercel CLI
npm install -g vercel

# Login ke Vercel
vercel login

# Deploy frontend saja
cd client
vercel

# Atau langsung dengan production
vercel --prod
```

Saat diminta:

- Project name: `upt-lab-client` (atau sesuai keinginan)
- Directory: `./` (karena sudah di folder client)
- Build command: gunakan default
- Output directory: `dist`
- Environment variables:
  - Name: `VITE_API_URL`
  - Value: `https://your-server-upt.com/api`

### 5. Update Production URL

Setelah deploy berhasil:

1. Catat URL Vercel yang diberikan (misal: `https://upt-lab-client.vercel.app`)
2. URL ini akan diakses oleh users

### 6. Test Koneksi

1. Buka URL Vercel Anda
2. Coba login - jika berhasil, berarti backend sudah terhubung
3. Cek Developer Console (F12) untuk error messages

### 7. Deploy Otomatis via GitHub Actions

Kalau Anda ingin setiap push ke `main` langsung deploy otomatis ke Vercel, buat secrets berikut di GitHub repository:

- `VERCEL_TOKEN`
- `VERCEL_PROJECT_ID`

Workflow sudah tersedia di `.github/workflows/deploy-vercel-client.yml`. Setelah secrets diisi, setiap push ke branch `main` akan menjalankan build dan deploy frontend secara otomatis.

Kalau secrets kamu disimpan di GitHub Environment bernama `Production`, workflow sekarang sudah diarahkan ke environment itu.

Catatan: kalau GitHub Actions masih meminta scope/org pada akun Vercel tertentu, jalankan `npx vercel link` dari folder `client` sekali di laptop untuk membuat file `.vercel/project.json`, lalu gunakan informasi itu untuk menyesuaikan workflow. Untuk akun personal biasanya token + project ID sudah cukup.

## Environment Variables untuk Vercel

Buat di Vercel Dashboard:

```
VITE_API_URL = https://your-server-upt.com/api
```

## Troubleshooting

### Build Failed

- Pastikan `npm install` di folder client sudah berjalan
- Cek di Build Logs untuk error detail

### CORS Error

- Pastikan backend server UPT sudah enable CORS untuk domain Vercel
- Update server dengan:
  ```javascript
  app.use(
    cors({
      origin: ["https://upt-lab-client.vercel.app", "localhost:5173"],
      credentials: true,
    }),
  );
  ```

### API Tidak Tersambung

- Cek URL di `.env.production` sudah benar
- Ping backend dari terminal untuk pastikan reachable
- Cek firewall server UPT

## Rollback

Jika ada masalah, Vercel menyimpan history deployment:

1. Buka Vercel Dashboard > Deployments
2. Pilih deployment sebelumnya
3. Klik "Redeploy"

## Update Code Setelah Deploy

Cukup push ke GitHub:

```bash
git add .
git commit -m "Update description"
git push origin main
```

Vercel otomatis akan rebuild dan deploy ulang.
