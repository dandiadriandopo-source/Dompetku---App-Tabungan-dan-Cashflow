# Prompt lanjutan

Lampirkan zip terakhir ke chat AI baru, lalu paste teks di bawah.

---

Lanjutkan project aplikasi "Mizan" (dulu Dompetku; nama DB dan appId sengaja tetap) di zip terlampir. Jangan bikin ulang dari nol.

Konteks:
- Web app di `www/` (HTML, CSS, JS murni, tanpa framework), dibungkus jadi Android dengan Capacitor 8.
- `www/app.js` = inti (IndexedDB, dashboard, transaksi + pencarian, form catat, scan flow, event). `www/fitur.js` = fitur tambahan (menu tengah, transaksi berulang, target tabungan, editor kategori, ukuran font, notifikasi custom, Setelan) dan **boot aplikasi di baris paling bawah**, jadi harus dimuat terakhir. Pola: `ACTS[nama]` untuk tombol `data-act`, `FORMS[idForm]` untuk submit form.
- IndexedDB: db `dompetku`, store `kv`, key `dompetku-v1`, bentuk `{cats:[{id,name,color,kw?}], tx:[{id,type,amt,date,note,cat,rid?}], rem?:["20:00"], rec?:[{id,name,type,amt,every:'day'|'month',day?,cat?}], goals?:[{from:'YYYY-MM',amt}], notif?:{title,body,sound}}`. Semua field setelah `tx` opsional supaya data lama tetap valid. `valid()` dipakai juga untuk impor backup.
- `www/scan.js` OCR offline (Tesseract.js di `www/vendor/`, bahasa `ind`) + parser nominal, tanggal, kategori. Kalau ragu, field dikosongkan dan user isi sendiri. Hasil scan selalu direview user sebelum disimpan.
- Desain: #2563eb, background #f4f5f8, kartu putih radius 19px, pill. UI bahasa Indonesia. Ikon: SVG inline satu gaya (garis 1.7, ujung bulat) di objek `ICON` di app.js. Di HP: tab bawah 4 item + tombol logo di tengah yang membuka popup (Foto struk, Scan dari galeri, Catat manual, Transaksi berulang). Di desktop: nav teks di header.
- Catatan: `prompt()` bawaan WebView Capacitor tidak mengisi nilai awal, jadi jangan dipakai untuk edit. Pakai dialog sendiri (contoh: `#catdlg`).

Status v1.2 (versionCode 3):
- [x] Transaksi berulang (harian/bulanan), satu tombol Catat, ada Batalkan, penanda "Sudah dicatat"
- [x] Target tabungan per bulan dengan riwayat target (mengubah target tidak mengubah bulan lalu), tampil "Meleset RpX"
- [x] Cari transaksi (semua bulan), cari kategori (nama + kata kunci), cari di form catat kalau kategori > 6
- [x] Editor kategori: nama, warna, kata kunci (chip, bisa tambah/hapus/kembalikan bawaan)
- [x] Notifikasi custom: judul, kalimat, suara (4 nada bawaan di `android/app/src/main/res/raw`, Senyap, Bawaan HP) lewat channel per suara
- [x] Foto struk dari kamera (`<input capture>` + izin CAMERA), foto besar diperkecil sebelum OCR
- [x] Ukuran font (slider 80-160%, `--fs`, localStorage `mizan-fs`)
- [x] Nav baru + popup tengah, Setelan jadi menu Kelola
- [x] Dites di browser (Playwright, viewport HP + desktop, data format lama)
- [ ] BELUM dites di HP: kamera (izin runtime + FileProvider), nada & channel notifikasi, notifikasi terjadwal tepat waktu, status bar, tombol back
- [ ] App ID masih `com.dompetku.app`, putuskan sebelum upload ke Play Store

Setelah mengubah `www/`, jalankan `npx cap sync android`.

Yang mau saya kerjakan sekarang: [tulis di sini / paste error]

Aturan: jangan merusak data user. Kalau token/limit hampir habis, berikan file terakhir yang bisa jalan plus prompt ini dalam versi terbaru.
