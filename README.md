# Stickman 3D Shorts
Mesin Short stickman 3D (three.js, dirender di CPU, tanpa GPU). Setiap frame adalah fungsi murni dari waktu, jadi hasilnya selalu sama.

| Berkas | Isi |
|---|---|
| `script.json` | Naskah, suara, kecepatan, jeda tiap kalimat |
| `tts.py` → `caps.py` | Narasi (Kokoro, `am_michael`) + waktu kata → `timing.json` |
| `src/world.js` | Lokasi: tanah, rumput, pohon, tebing, dan garis api `front(T)`, `esc(T)` |
| `src/actor.js` | Karakter, IK tangan/kaki, siklus lari yang menapak (`gait`) |
| `src/fire.js` | Api, asap, bara |
| `src/shots.js` | 28 shot: pose, alat, kamera, cahaya |
| `audio.py` | Musik dan efek suara sintetis, campuran akhir |
| `shot.js`, `sheet.sh` | Contact sheet untuk pemeriksaan |
| `render.js` | Render video |

## Menjalankan
Perlu Node 22 + Playwright (Chromium), ffmpeg, ImageMagick, Python (`kokoro-onnx faster-whisper scipy soundfile`), dan model Kokoro v1.0 di `/tmp/tts/m/`.
Model: [kokoro-v1.0.onnx dan voices-v1.0.bin](https://github.com/thewh1teagle/kokoro-onnx/releases/tag/model-files-v1.0).
Jika Playwright tidak terpasang di `/opt/node22`, isi variabel `PW` dengan lokasinya.
```
npm i
python tts.py && python caps.py && python audio.py
C=6 node shot.js cek.jpg 400 0.05 1.2 4.5     # periksa detik tertentu
node render.js out/preview.mp4 540 30 4
node render.js out/final.mp4 1080 30 4
```
Setelah naskah berubah, waktu `at` di `shots.js` harus dicocokkan lagi dengan `timing.json`.
Aturan kerja: [ATURAN.md](ATURAN.md).

## Video baru
Untuk video berikutnya, ganti `script.json`, `src/shots.js`, dan `NASKAH.md`; mesin (`world`, `actor`, `fire`, `main`) dipakai ulang dan ditambah seperlunya. Setelah final, salin `script.json`, `timing.json`, `NASKAH.md`, dan `src/shots.js` ke `videos/short-NN/`. Jika mesin berubah besar, catat commit mesin yang dipakai di tabel ini agar video lama bisa dirender ulang. File video tidak disimpan di repo karena terlalu besar.

| Arsip | Video | Commit mesin |
|---|---|---|
| `videos/short-01` | Why He Lit a Fire to Escape a Fire (Mann Gulch, 1949) | `afe566e` |
