# Dompet Kampus - Frontend
Tampilan aplikasi dompet digital kampus . Dibuat dengan React 18, Vite 5, dan react-router-dom 6. Berkomunikasi menggunakan backend melalui REST API.
## Versi yang dibutuhkan
 Alat  dan Versi yang dibutuhkan

 Node.js = 20 atau lebih baru 
 npm = 10 atau lebih baru 
 Browser = Chrome, Edge, atau Firefox terbaru 
 Backend = Berjalan di http://localhost:3000 (lihat ../backend) 
## Cara menjalankan
1. Jalankan backend lebih dulu (lihat README backend).
2. Buka terminal di folder frontend:
    npm install
    Copy-Item .env.example .env
    npm run dev

3. Buka http://localhost:5173

Variabel di .env:
    VITE_API_URL=http://localhost:3000/api/v1
Ubah alamat ini kalau backend berjalan di port atau server lain.
## Build produksi
    npm run build      # hasil di folder dist/
    npm run preview    # mencoba hasil build secara lokal
## Pengujian
Frontend belum memiliki tes otomatis. Pengujian dilakukan dengan:

1. npm run build harus selesai tanpa error.
2. Cek manual (backend harus menyala dan sudah di-seed):
   * Login admin, lalu admin berpindah ke halaman admin dan daftar akun tampil
   * Admin top up saldo ke seorang mahasiswa, lalu saldo bertambah
   * Login mahasiswa, saldo sesuai, lalu daftar kontak tampil
   * Tambah kontak lewat nomor akun, lalu transfer dengan PIN 1234
   * Masukkan PIN salah, lalu muncul pesan error dan saldo tidak berubah
   * Nominal melebihi saldo, lalu muncul pesan "Saldo tidak cukup"
   * Riwayat dan detail invoice tampil setelah transfer
   * Refresh halaman, lalu sesi tetap login
   * Keluar (logout), lalu kembali ke halaman pilih peran

Tes otomatis API (autentikasi, transfer, double-click, rollback) ada di backend: npm test di folder backend.
## Akun demo
 Peran ,Email (cukup ketik username) , Password ,PIN 

1.Admin , admin@campus.test (ketik: admin) , Admin123! ,-(akun admin)
2. Mahasiswa ,mahasiswa@campus.test (ketik: mahasiswa) ,User123! , 1234 
3.Toko (Kantin) ,kantin@campus.test (ketik: kantin) , User123! , 1234 
Akun mahasiswa dan toko masuk lewat tombol "Masuk sebagai Mahasiswa". Akun baru bisa dibuat lewat tab "Daftar".
## Dokumentasi API
Dokumentasi endpoint yang dipanggil frontend ada di backend:

* Swagger UI (saat backend jalan): http://localhost:3000/api-docs
* OpenAPI YAML: ../backend/docs/openapi.yaml
* Koleksi Postman: ../backend/docs/postman_collection.json

Semua endpoint berada di bawah /api/v1. Daftar fungsi pemanggil API frontend ada di src/api/api.js.
## Struktur singkat
    src/api/         client fetch dan daftar endpoint
    src/context/     state global (user login, saldo)
    src/hooks/       useFetch
    src/components/  komponen yang dipakai ulang
    src/pages/       halaman (mahasiswa, admin, riwayat, invoice, top up)
    src/styles/      global.css

