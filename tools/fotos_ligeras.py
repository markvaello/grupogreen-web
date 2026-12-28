#!/usr/bin/env python3
# -*- coding: utf-8 -*-
"""Crea assets/sm/<foto>.webp (1080 px de ancho) para las fotos grandes y apunta
sus medidas en assets/sm/medidas.json. build.py las usa para que el móvil
descargue la versión ligera. Ejecutar tras añadir fotos nuevas: python3 tools/fotos_ligeras.py
(necesita Pillow: pip install pillow). Si no se ejecuta, la web sigue funcionando con la foto grande."""
import glob, json, os
from PIL import Image
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
A = os.path.join(ROOT, 'assets'); SM = os.path.join(A, "sm"); W = 1080
os.makedirs(SM, exist_ok=True)
med = {}
for f in sorted(glob.glob(os.path.join(A, '*.webp'))):
    n = os.path.basename(f)[:-5]
    im = Image.open(f)
    if im.width <= W + 100 or n.startswith(('logo-', 'circ-')): continue
    out = os.path.join(SM, n + '.webp')
    if not os.path.exists(out) or os.path.getmtime(out) < os.path.getmtime(f):
        s = im.convert('RGB').resize((W, round(im.height * W / im.width)), Image.LANCZOS)
        s.save(out, 'WEBP', quality=80, method=6)
    med[n] = [im.width, W]
json.dump(med, open(os.path.join(SM, 'medidas.json'), 'w'), indent=0, sort_keys=True)
print(len(med), 'fotos ligeras')
