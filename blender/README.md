# Uji gaya "film animasi" (Blender Cycles)
Percobaan satu shot, 30 Des 2026. Belum menggantikan mesin three.js.
```
pip install bpy==5.3.1 pillow numpy      # Python 3.13
mkdir -p /tmp/bl/out && (cd /tmp/bl && python <repo>/blender/tex.py)
python blender/scene.py 540 40           # satu gambar: lebar, sampel -> /tmp/bl/out/a.png
python blender/anim.py 720 16 0 36 c     # lebar, sampel, frame awal, akhir, awalan nama (12 fps)
```
Waktu di 4 CPU, 16 sampel: 720x1280 sekitar 21 detik/frame, 1080x1920 sekitar 47 detik/frame.
