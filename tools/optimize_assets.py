#!/usr/bin/env python3
"""
Pipeline de optimización de assets para AMUN Arquitectura.
Convierte PNGs pesados a WebP de alta fidelidad visual y bajo peso.
"""

import os
import sys
from PIL import Image

SOURCE_ROOT = '/home/nikka/Descargas/AMUN - ASSETS (a)/AMUN - ASSETS (a)'
DEST_DIR = '/home/nikka/Proyectos/amun-web/assets/img'

MAPPINGS = [
    # 1 - Landing: Hero (2560x1440)
    ('1 - Landing/1 - Hero/Hero - 01 - BG Acuarela.png', 'hero-01-bg.webp', 85, False),
    ('1 - Landing/1 - Hero/Hero - 02 - Ciudad.png', 'hero-02-ciudad.webp', 85, False),
    ('1 - Landing/1 - Hero/Hero - 03 - Arboles.png', 'hero-03-arboles.webp', 85, False),
    ('1 - Landing/1 - Hero/Hero - 04 - Personaje.png', 'hero-04-susana.webp', 88, False),
    ('1 - Landing/1 - Hero/Hero - 05 - Linea Crayon.png', 'hero-05-crayon.webp', 90, False),

    # 1 - Landing: Diagnóstico Toon (1672x941)
    ('1 - Landing/2 - Toon/Toon - 01 - Fondo y Personaje.png', 'landing-toon-01.webp', 85, False),
    ('1 - Landing/2 - Toon/Toon - 02 - Linea Crayon.png', 'landing-toon-02.webp', 90, False),

    # 1 - Landing: Footer / Soy Susana (1672x941)
    ('1 - Landing/3 - Footer/Footer - 01 - Fondo.png', 'landing-footer-01.webp', 85, False),
    ('1 - Landing/3 - Footer/Footer - 02 - Linea Crayon.png', 'landing-footer-02.webp', 90, False),

    # 2 - Servicios Head & Toon
    ('2 - Servicios/1 - Head/Head - 01 - Fondo (a).png', 'servicios-head-01-fondo.webp', 85, False),
    ('2 - Servicios/1 - Head/Head - 02 - Personaje Plano (a).png', 'servicios-head-02-personaje.webp', 88, False),
    ('2 - Servicios/1 - Head/Head - 03 - Linea Crayon (a).png', 'servicios-head-03-crayon.webp', 90, False),
    ('2 - Servicios/3 - Toon/Toon - Servicios - 01 - Fondo (a).png', 'servicios-toon-01-fondo.webp', 85, False),
    ('2 - Servicios/3 - Toon/Toon - Servicios - 01 - Personaje (a).png', 'servicios-toon-01-personaje.webp', 88, False),

    # 3 - Nosotros Head, Toon & Footer Paisaje
    ('3 - Nosotros/1 - Head/Head - 01 - BG (a).png', 'nosotros-head-01-bg.webp', 85, False),
    ('3 - Nosotros/1 - Head/Head - 02 - Fondo (a).png', 'nosotros-head-02-fondo.webp', 85, False),
    ('3 - Nosotros/1 - Head/Head - 03 - Personaje (a).png', 'nosotros-head-03-personaje.webp', 88, False),
    ('3 - Nosotros/1 - Head/Head - 04 - Linea Crayon (a).png', 'nosotros-head-04-crayon.webp', 90, False),
    ('3 - Nosotros/2 - Toon/Toon - Nosotros - 01 - Fondo (a).png', 'nosotros-toon-01-fondo.webp', 85, False),
    ('3 - Nosotros/2 - Toon/Toon - Nosotros - 01 - Personaje (a).png', 'nosotros-toon-01-personaje.webp', 88, False),
    ('3 - Nosotros/4 - Footer Paisaje/Footer - 01 - Paisaje Nosotros.png', 'nosotros-footer-paisaje.webp', 85, False),

    # 3 - Nosotros Foto Media (2560x1440)
    ('3 - Nosotros/3 - Foto Media/Foto - 01 - BG (a).png', 'nosotros-foto-01-bg.webp', 85, False),
    ('3 - Nosotros/3 - Foto Media/Foto - 02 - Personaje (a).png', 'nosotros-foto-02-personaje.webp', 88, False),

    # 4 - Contacto Head
    ('4 - Contacto/1 - Head/Head - 01 - BG (a).png', 'contacto-head-01-bg.webp', 85, False),
    ('4 - Contacto/1 - Head/Head - 02 - Fondo (a).png', 'contacto-head-02-fondo.webp', 85, False),
    ('4 - Contacto/1 - Head/Head - 03 - Personaje (a).png', 'contacto-head-03-personaje.webp', 88, False),
    ('4 - Contacto/1 - Head/Head - 04 - Linea Crayon (a).png', 'contacto-head-04-crayon.webp', 90, False),
]

def main():
    os.makedirs(DEST_DIR, exist_ok=True)
    total_src_bytes = 0
    total_dest_bytes = 0

    print(f"{'Archivo Origen':<48} -> {'Destino WebP':<30} | {'Orig':>8} -> {'WebP':>8} | Reducción")
    print("-" * 115)

    for src_rel, dest_rel, quality, lossless in MAPPINGS:
        src_path = os.path.join(SOURCE_ROOT, src_rel)
        dest_path = os.path.join(DEST_DIR, dest_rel)

        if not os.path.exists(src_path):
            print(f"[!] No existe: {src_rel}")
            continue

        src_size = os.path.getsize(src_path)
        total_src_bytes += src_size

        img = Image.open(src_path)
        # Ensure RGBA for transparency
        if img.mode != 'RGBA':
            img = img.convert('RGBA')

        # Save as WebP
        img.save(
            dest_path,
            format='WEBP',
            quality=quality,
            lossless=lossless,
            method=6
        )

        dest_size = os.path.getsize(dest_path)
        total_dest_bytes += dest_size

        pct = ((src_size - dest_size) / src_size) * 100
        src_k = src_size / 1024
        dst_k = dest_size / 1024
        print(f"{src_rel:<48} -> {dest_rel:<30} | {src_k:>7.1f}K -> {dst_k:>7.1f}K | -{pct:4.1f}%")

    print("=" * 115)
    orig_mb = total_src_bytes / (1024 * 1024)
    dest_mb = total_dest_bytes / (1024 * 1024)
    total_pct = ((total_src_bytes - total_dest_bytes) / total_src_bytes) * 100
    print(f"TOTAL: {orig_mb:.2f} MB -> {dest_mb:.2f} MB (Ahorro total: {total_pct:.1f}%)")

if __name__ == '__main__':
    main()
