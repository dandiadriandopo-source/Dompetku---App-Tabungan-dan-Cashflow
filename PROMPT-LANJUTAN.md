# Prompt lanjutan

Lampirkan zip terakhir ke chat AI baru, lalu paste teks di bawah.

---

Lanjutkan project aplikasi "Mizan" (dulu Dompetku; nama DB dan appId sengaja tetap) di zip terlampir. Jangan bikin ulang dari nol.

Konteks:
- Web app di `www/` (HTML, CSS, JS murni, tanpa framework), dibungkus jadi Android dengan Capacitor 8.
- `www/app.js` logic + IndexedDB (db `dompetku`, store `kv`, key `dompetku-v1`, bentuk `{cats:[{id,name,color,kw?}], tx:[{id,type,amt,date,note,cat}]}`).
- `www/scan.js` OCR offline (Tesseract.js di `www/vendor/`, bahasa `ind`) + parser nominal, tanggal, kategori. Kalau ragu, field dikosongkan dan user isi sendiri. Hasil scan selalu direview user sebelum disimpan.
- Desain: #2563eb, background #f4f5f8, kartu putih radius 19px, pill, bottom nav di mobile. UI bahasa Indonesia.

Sudah selesai dan dites di browser: dashboard cash flow, input manual, scan bukti bayar, kategori custom + kata kunci, IndexedDB + migrasi dari localStorage, logo.

Status v1.1 (versionCode 2):
- [x] Capacitor 8, target SDK 36, workflow GitHub Actions, debug keystore tetap di `android/app/debug.keystore`
- [x] Mode gelap (localStorage `mizan-theme`), safe area via `--safe-area-inset-*`, tombol Scan/Catat di zona jempol
- [x] Splash screen, halaman Setelan dan Tentang (developer: IG @dedaneevaca)
- [x] Pengingat harian via @capacitor/local-notifications (`db.rem = ["20:00"]`)
- [ ] Sudah dites di browser dengan Capacitor di-mock. Notifikasi, status bar, dan tombol back belum dites di HP
- [ ] App ID masih `com.dompetku.app`, putuskan sebelum upload ke Play Store

Setelah mengubah `www/`, jalankan `npx cap sync android`.

Yang mau saya kerjakan sekarang: [tulis di sini / paste error]

Aturan: jangan merusak data user. Kalau token/limit hampir habis, berikan file terakhir yang bisa jalan plus prompt ini dalam versi terbaru.
