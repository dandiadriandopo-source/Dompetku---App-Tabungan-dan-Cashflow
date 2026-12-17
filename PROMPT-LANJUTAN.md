# Prompt lanjutan

Lampirkan zip terakhir ke chat AI baru, lalu paste teks di bawah.

---

Lanjutkan project aplikasi "Dompetku" di zip terlampir. Jangan bikin ulang dari nol.

Konteks:
- Web app di `www/` (HTML, CSS, JS murni, tanpa framework), dibungkus jadi Android dengan Capacitor 8.
- `www/app.js` logic + IndexedDB (db `dompetku`, store `kv`, key `dompetku-v1`, bentuk `{cats:[{id,name,color,kw?}], tx:[{id,type,amt,date,note,cat}]}`).
- `www/scan.js` OCR offline (Tesseract.js di `www/vendor/`, bahasa `ind`) + parser nominal, tanggal, kategori. Kalau ragu, field dikosongkan dan user isi sendiri. Hasil scan selalu direview user sebelum disimpan.
- Desain: #2563eb, background #f4f5f8, kartu putih radius 19px, pill, bottom nav di mobile. UI bahasa Indonesia.

Sudah selesai dan dites di browser: dashboard cash flow, input manual, scan bukti bayar, kategori custom + kata kunci, IndexedDB + migrasi dari localStorage, logo.

Status Android:
- [x] Folder `android/` (Capacitor 8, target SDK 36), ikon launcher dari logo
- [x] Workflow GitHub Actions `.github/workflows/build-apk.yml`
- [x] `PANDUAN.md` (build APK + upload Play Store), privacy policy di `play-store/`
- [ ] Build APK belum pernah dijalankan. Kalau Gradle error, perbaiki dari log
- [ ] Tes di HP Android asli (scan, pilih foto, backup/share, tombol back)
- [ ] App ID masih `com.dompetku.app`, ganti sebelum upload ke Play Store

Setelah mengubah `www/`, jalankan `npx cap sync android`.

Yang mau saya kerjakan sekarang: [tulis di sini / paste error]

Aturan: jangan merusak data user. Kalau token/limit hampir habis, berikan file terakhir yang bisa jalan plus prompt ini dalam versi terbaru.
