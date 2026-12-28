# Stickman 3D Shorts
Mesin Short stickman 3D (three.js, dirender di CPU, tanpa GPU). Setiap frame adalah fungsi murni dari waktu, jadi hasilnya selalu sama.

| Berkas | Isi |
|---|---|
| `script.json` | Naskah, suara tiap tokoh, kecepatan, jeda; `say` = ejaan khusus untuk suara |
| `tts.py` → `caps.py` | Narasi Indonesia (Supertonic 3) + waktu kata → `timing.json` |
| `src/office.js` | Kantor: ruang wawancara, ruang tunggu, ruang pikiran, kertas bergambar |
| `src/actor.js` | Karakter, IK tangan/kaki, wajah; `office:true` untuk tokoh kantor |
| `src/shots.js` | Shot: pose, alat, kamera. `at: [id kalimat, geser detik]` mengikuti narasi otomatis |
| `src/world.js`, `src/fire.js` | Lereng dan api dari Short pertama (dipakai mesin di commit `afe566e`) |
| `audio.py` | Musik dan efek suara sintetis, campuran akhir |
| `shot.js`, `sheet.sh` | Contact sheet untuk pemeriksaan |
| `render.js` | Render video |

## Menjalankan
Perlu Node 22 + Playwright (Chromium), ffmpeg, ImageMagick, dan Python (`supertonic faster-whisper scipy soundfile`). Model suara terunduh otomatis.
Lisensi suara (OpenRAIL) meminta keterangan bahwa suaranya dibuat dengan AI; tulis di teks unggahan.
Jika Playwright tidak terpasang di `/opt/node22`, isi variabel `PW` dengan lokasinya.
```
npm i
python tts.py && python caps.py && python audio.py
C=6 node shot.js cek.jpg 400 0.05 1.2 4.5     # periksa detik tertentu
node render.js out/preview.mp4 540 30 4
node render.js out/final.mp4 1080 30 4
```
Setelah naskah berubah, jalankan ulang tiga skrip Python itu, lalu periksa lagi shot yang kalimatnya berubah.
Aturan kerja: [ATURAN.md](ATURAN.md).

## Video baru
Untuk video berikutnya, ganti `script.json`, `src/shots.js`, dan `NASKAH.md`; mesin (`office`, `actor`, `main`) dipakai ulang dan ditambah seperlunya. Setelah final, salin `script.json`, `timing.json`, `NASKAH.md`, dan `src/shots.js` ke `videos/short-NN/`. Jika mesin berubah besar, catat commit mesin yang dipakai di tabel ini agar video lama bisa dirender ulang. File video tidak disimpan di repo karena terlalu besar.

| Arsip | Video | Commit mesin |
|---|---|---|
| `videos/short-01` | Why He Lit a Fire to Escape a Fire (Mann Gulch, 1949) | `afe566e` |
