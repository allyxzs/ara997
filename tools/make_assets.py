#!/usr/bin/env python3
"""Desenha assets/print.png e assets/demo.gif do ARA 997 com PIL:
o tubo de ensaio com hélice de DNA e a etiqueta de arquivo."""
import math
import os

from PIL import Image, ImageDraw, ImageFont

AQUI = os.path.dirname(os.path.abspath(__file__))
ASSETS = os.path.join(AQUI, "..", "assets")
FONTE = "/usr/share/fonts/truetype/dejavu/DejaVuSerif-Bold.ttf"
MONO = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono.ttf"
MONO_B = "/usr/share/fonts/truetype/dejavu/DejaVuSansMono-Bold.ttf"
CORES = {"A": (46, 125, 107), "C": (49, 89, 127), "G": (200, 80, 46), "T": (138, 109, 31)}
SEQ = "GCGAGCGAGCGAAGTAGCGATCAGGACGTCAGACTGCCCAACTGTCAGACTGCAGGTATAATAGACTGTATATATATTTGCCC"


def fonte(caminho, tamanho):
    return ImageFont.truetype(caminho, tamanho)


def bancada(d, w, h):
    d.rectangle([0, 0, w, h], fill=(223, 232, 220))
    for y in range(0, h, 46):
        d.line([0, y, w, y], fill=(205, 219, 202), width=2)


def tubo(d, cx, topo, largura, altura, fase, n_degraus):
    # rolha
    d.rounded_rectangle([cx - largura * 0.42, topo - 46, cx + largura * 0.42, topo + 6],
                        radius=12, fill=(201, 160, 106), outline=(154, 116, 63), width=3)
    for dx, dy, r in [(-30, -28, 6), (18, -16, 7), (38, -34, 5)]:
        d.ellipse([cx + dx - r, topo + dy - r, cx + dx + r, topo + dy + r], fill=(169, 127, 73))
    # vidro + líquido âmbar
    x0, x1, y1 = cx - largura / 2, cx + largura / 2, topo + altura
    raio = largura / 2
    # vidro: boca reta, fundo semicircular
    d.rectangle([x0, topo, x1, y1 - raio], fill=(240, 248, 246))
    d.pieslice([x0, y1 - largura, x1, y1], 0, 180, fill=(240, 248, 246))
    d.line([x0, topo, x0, y1 - raio], fill=(143, 168, 160), width=5)
    d.line([x1, topo, x1, y1 - raio], fill=(143, 168, 160), width=5)
    d.arc([x0, y1 - largura, x1, y1], 0, 180, fill=(143, 168, 160), width=5)
    nivel = topo + altura * 0.24
    d.rectangle([x0 + 5, nivel, x1 - 5, y1 - raio], fill=(232, 163, 61))
    d.pieslice([x0 + 5, y1 - largura + 5, x1 - 5, y1 - 5], 0, 180, fill=(232, 163, 61))
    d.rectangle([x0 + 5, nivel, x1 - 5, nivel + 8], fill=(246, 198, 107))
    # hélice: degraus coloridos por base
    for i in range(n_degraus):
        y = nivel + 26 + i * (altura * 0.68 / max(n_degraus, 1))
        ang = fase + i * 0.55
        dx = math.sin(ang) * largura * 0.30
        base = SEQ[i % len(SEQ)]
        d.line([cx - dx, y, cx + dx, y], fill=CORES[base], width=6)
        for x in (cx - dx, cx + dx):
            d.ellipse([x - 6, y - 6, x + 6, y + 6], fill=(255, 250, 240), outline=(122, 92, 56), width=2)
    # grade de madeira
    d.rounded_rectangle([cx - largura * 0.78, y1 - 6, cx + largura * 0.78, y1 + 22],
                        radius=7, fill=(122, 92, 56))
    for dx in (-largura * 0.55, 0, largura * 0.55):
        d.ellipse([cx + dx - 11, y1 - 1, cx + dx + 11, y1 + 17], fill=(63, 47, 28))


def etiqueta(d, x, y, w, h, linhas, titulo="ETIQUETA DO ARQUIVO"):
    d.rounded_rectangle([x + 6, y + 8, x + w + 6, y + h + 8], radius=4, fill=(180, 190, 175))
    d.rounded_rectangle([x, y, x + w, y + h], radius=4, fill=(255, 250, 240),
                        outline=(216, 201, 163), width=2)
    for ly in range(y + 58, y + h - 8, 30):
        d.line([x + 14, ly, x + w - 14, ly], fill=(231, 220, 188), width=1)
    d.rectangle([x + w * 0.36, y - 14, x + w * 0.64, y + 14], fill=(240, 220, 150))
    d.text((x + 24, y + 18), titulo, font=fonte(MONO_B, 21), fill=(34, 48, 42))
    for i, (texto, cor, negrito) in enumerate(linhas):
        d.text((x + 24, y + 62 + i * 30), texto,
               font=fonte(MONO_B if negrito else MONO, 19), fill=cor)


def print_png():
    img = Image.new("RGB", (1200, 760), (223, 232, 220))
    d = ImageDraw.Draw(img)
    bancada(d, 1200, 760)
    d.text((44, 34), "ARA 997 — DNA Storage", font=fonte(FONTE, 42), fill=(34, 48, 42))
    d.text((46, 88), "arquivos em moléculas por milênios (simulação)",
           font=fonte(MONO, 21), fill=(76, 93, 82))
    # carimbo
    d.rounded_rectangle([930, 30, 1156, 82], radius=6, outline=(200, 80, 46), width=4)
    d.text((962, 42), "SIMULAÇÃO", font=fonte(MONO_B, 30), fill=(200, 80, 46))
    tubo(d, 220, 210, 190, 470, fase=0.4, n_degraus=22)
    d.text((96, 716), "A · C · G · T", font=fonte(MONO_B, 20), fill=(76, 93, 82))
    etiqueta(d, 430, 190, 700, 470, [
        ("nome: carta-para-3026.txt", (34, 48, 42), True),
        ("96 bytes UTF-8 -> 848 bases ACGT", (34, 48, 42), False),
        ("212 blocos Hamming(7,4) + CRC-16", (34, 48, 42), False),
        ("GCGAGCGAGCGAAGTAGCGATCAGGACGTCAG…", (46, 125, 107), False),
        ("mutações simuladas: 6 (1 por bloco)", (200, 80, 46), False),
        ("correções do Hamming: 6", (34, 48, 42), False),
        ("checksum CRC-16: confere", (34, 48, 42), False),
        ("recuperado igual ao original: sim ✓", (46, 125, 107), True),
        ("estimativa de brinquedo: 8,83 bases/byte", (106, 90, 51), False),
    ])
    img.save(os.path.join(ASSETS, "print.png"))


def demo_gif():
    quadros = []
    for f in range(14):
        img = Image.new("RGB", (760, 480), (223, 232, 220))
        d = ImageDraw.Draw(img)
        bancada(d, 760, 480)
        d.text((26, 18), "ARA 997 · DNA Storage", font=fonte(FONTE, 30), fill=(34, 48, 42))
        d.rounded_rectangle([560, 14, 734, 54], radius=5, outline=(200, 80, 46), width=3)
        d.text((584, 22), "SIMULAÇÃO", font=fonte(MONO_B, 21), fill=(200, 80, 46))
        degraus = min(18, 3 + f * 2)
        tubo(d, 150, 130, 140, 300, fase=f * 0.45, n_degraus=degraus)
        linhas = [("carta-para-3026.txt", (34, 48, 42), True)]
        if f >= 3:
            linhas.append(("96 bytes -> 848 bases", (34, 48, 42), False))
        if f >= 6:
            linhas.append(("mutações: 6 simuladas", (200, 80, 46), False))
        if f >= 9:
            linhas.append(("Hamming corrigiu: 6", (34, 48, 42), False))
        if f >= 11:
            linhas.append(("recuperado: igual ✓", (46, 125, 107), True))
        etiqueta(d, 300, 120, 420, 300, linhas)
        quadros.append(img)
    quadros[0].save(os.path.join(ASSETS, "demo.gif"), save_all=True,
                    append_images=quadros[1:], duration=260, loop=0)


if __name__ == "__main__":
    os.makedirs(ASSETS, exist_ok=True)
    print_png()
    demo_gif()
    print("assets gerados: print.png, demo.gif")
