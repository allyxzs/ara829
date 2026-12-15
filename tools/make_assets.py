#!/usr/bin/env python3
"""Gera assets/print.png e assets/demo.gif (820x460) do ARA 829.

Cena: o saguão do centro cultural à noite — letreiro luminoso de
cinema com lâmpadas, parede com os 29 cartazes da família 8xx,
bilheteria com grade dourada e tapete vermelho. Os números na cena
são os valores reais da demo determinística (29 agentes; busca
"video" -> 801, 806, 810, 821; Palco -> 826, 827). No GIF as
lâmpadas do letreiro piscam em perseguição e as luzes verdes de
"no ar" acendem cartaz a cartaz.
"""

from pathlib import Path

from PIL import Image, ImageDraw, ImageFont

RAIZ = Path(__file__).resolve().parent.parent
LARGURA, ALTURA = 820, 460

FUNDO = (23, 10, 14)
VINHO = (124, 29, 46)
VINHO_ESCURO = (61, 16, 28)
DOURADO = (201, 151, 63)
DOURADO_CLARO = (244, 212, 136)
CREME = (247, 236, 210)
TINTA = (51, 35, 26)
VERDE = (55, 178, 77)

# (número, cor da faixa por categoria) — os 29 cartazes 800-828
CORES = {
    "Imagem": (124, 29, 46),
    "Vídeo": (39, 75, 115),
    "Áudio": (93, 74, 138),
    "Design": (138, 90, 43),
    "Narrativa": (46, 107, 94),
    "Palco": (154, 47, 79),
    "Interativo": (51, 85, 31),
}
CATEGORIAS = [
    "Imagem", "Vídeo", "Áudio", "Áudio", "Design", "Imagem", "Vídeo",      # 800-806
    "Narrativa", "Áudio", "Imagem", "Vídeo", "Design", "Interativo", "Narrativa",  # 807-813
    "Design", "Design", "Design", "Imagem", "Interativo", "Design", "Design",     # 814-820
    "Vídeo", "Áudio", "Áudio", "Narrativa", "Narrativa", "Palco", "Palco",         # 821-827
    "Imagem",                                                              # 828
]


def fonte(nome, tamanho):
    caminhos = [
        f"/usr/share/fonts/truetype/dejavu/{nome}",
        f"/usr/share/fonts/truetype/liberation/{nome}",
    ]
    for caminho in caminhos:
        if Path(caminho).exists():
            return ImageFont.truetype(caminho, tamanho)
    return ImageFont.load_default()


SERIF_B = lambda t: fonte("DejaVuSerif-Bold.ttf", t)
SERIF = lambda t: fonte("DejaVuSerif.ttf", t)
SERIF_I = lambda t: fonte("DejaVuSerif-Italic.ttf", t)
MONO_B = lambda t: fonte("DejaVuSansMono-Bold.ttf", t)
SANS = lambda t: fonte("DejaVuSans.ttf", t)


def texto_centro(d, cx, y, texto, fnt, cor):
    caixa = d.textbbox((0, 0), texto, font=fnt)
    d.text((cx - (caixa[2] - caixa[0]) / 2, y), texto, font=fnt, fill=cor)


def desenhar(quadro=0, total_quadros=12):
    img = Image.new("RGB", (LARGURA, ALTURA), FUNDO)
    d = ImageDraw.Draw(img, "RGBA")
    # brilho quente atrás do letreiro
    for raio in range(330, 60, -30):
        d.ellipse([410 - raio, 66 - raio // 2, 410 + raio, 66 + raio // 2],
                  fill=(90, 31, 43, 26))

    # ---- letreiro luminoso ----
    d.rounded_rectangle([150, 14, 670, 122], radius=14, fill=VINHO,
                        outline=DOURADO, width=4)
    d.rounded_rectangle([160, 24, 660, 112], radius=10, outline=(201, 151, 63, 120), width=1)
    # lâmpadas em perseguição (alternam a cada quadro)
    posicoes = [(x, 30) for x in range(172, 652, 32)] + \
               [(x, 110) for x in range(172, 652, 32)] + \
               [(162, y) for y in (52, 84)] + [(658, y) for y in (52, 84)]
    for i, (x, y) in enumerate(posicoes):
        acesa = (i + quadro) % 2 == 0
        if acesa:
            d.ellipse([x - 9, y - 9, x + 9, y + 9], fill=(255, 205, 80, 70))
            d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=(255, 217, 112))
        else:
            d.ellipse([x - 5, y - 5, x + 5, y + 5], fill=(122, 85, 20))
    texto_centro(d, 410, 36, "FAMÍLIA ARA 8XX · CRIAÇÃO & MÍDIA", SANS(12), DOURADO_CLARO)
    texto_centro(d, 410, 50, "Central Criativa", SERIF_B(36), (255, 243, 214))
    texto_centro(d, 410, 88, "ARA 829 · 127.0.0.1:8290 · sessão local, sem nuvem",
                 SERIF_I(13), (240, 207, 154))

    # ---- parede de cartazes (29) ----
    texto_centro(d, 262, 132, "E M   C A R T A Z", SERIF_B(14), DOURADO_CLARO)
    acesos = round((quadro + 1) / total_quadros * 29) if total_quadros else 29
    for i in range(29):
        coluna, linha = i % 10, i // 10
        x = 34 + coluna * 47
        y = 156 + linha * 74
        numero = 800 + i
        giro = ((numero % 5) - 2)  # leve desalinho de cartaz pregado
        d.rounded_rectangle([x, y + giro, x + 40, y + 64 + giro], radius=3, fill=CREME)
        cor = CORES[CATEGORIAS[i]]
        d.rounded_rectangle([x, y + giro, x + 40, y + 20 + giro], radius=3, fill=cor)
        d.rectangle([x, y + 14 + giro, x + 40, y + 20 + giro], fill=cor)
        texto_centro(d, x + 20, y + 4 + giro, str(numero), MONO_B(12), (255, 255, 255))
        # linhas do "título" do cartaz
        for j, larg in enumerate((30, 24, 27)):
            d.line([x + 20 - larg // 2, y + 32 + j * 9 + giro,
                    x + 20 + larg // 2, y + 32 + j * 9 + giro],
                   fill=(150, 120, 90), width=3)
        # luzinha de "no ar"
        if i < acesos:
            d.ellipse([x + 30, y + 52 + giro, x + 38, y + 60 + giro], fill=VERDE)
        else:
            d.ellipse([x + 30, y + 52 + giro, x + 38, y + 60 + giro],
                      outline=(170, 150, 120), width=1)

    # ---- bilheteria ----
    bx0, by0, bx1, by1 = 540, 140, 788, 384
    d.rounded_rectangle([bx0, by0, bx1, by1], radius=10, fill=(44, 19, 12),
                        outline=(138, 90, 43), width=3)
    d.rounded_rectangle([bx0 + 44, by0 - 14, bx1 - 44, by0 + 14], radius=14,
                        fill=VINHO, outline=DOURADO, width=2)
    texto_centro(d, (bx0 + bx1) // 2, by0 - 8, "BILHETERIA", SERIF_B(14), DOURADO_CLARO)
    # janela com grade dourada
    d.rounded_rectangle([bx0 + 16, by0 + 26, bx1 - 16, by0 + 118], radius=8,
                        fill=(20, 8, 11), outline=DOURADO, width=2)
    for x in range(bx0 + 34, bx1 - 20, 26):
        d.line([x, by0 + 28, x, by0 + 116], fill=(201, 151, 63, 90), width=3)
    texto_centro(d, (bx0 + bx1) // 2, by0 + 36, "29 agentes em cartaz", SERIF_B(19), CREME)
    texto_centro(d, (bx0 + bx1) // 2, by0 + 64, "800–828 · portas 8000–8280", MONO_B(13), DOURADO_CLARO)
    texto_centro(d, (bx0 + bx1) // 2, by0 + 86, "só em 127.0.0.1", SERIF_I(13), (201, 168, 106))
    # dados reais da demo, como quadro de avisos da bilheteria
    avisos = [
        ("busca video", "801·806·810·821"),
        ("busca voz", "802 · 822"),
        ("categoria Palco", "826 · 827"),
        ("Design / Go", "7 / 8 agentes"),
    ]
    y = by0 + 124
    for rotulo, valor in avisos:
        d.text((bx0 + 22, y), rotulo, font=SANS(13), fill=(201, 168, 106))
        caixa = d.textbbox((0, 0), valor, font=MONO_B(13))
        d.text((bx1 - 22 - (caixa[2] - caixa[0]), y), valor,
               font=MONO_B(13), fill=CREME)
        y += 20
        d.line([bx0 + 22, y - 5, bx1 - 22, y - 5], fill=(138, 90, 43, 120), width=1)
    # ingressos de exportação
    for i, rotulo in enumerate(("catálogo .md", "catálogo .json")):
        x = bx0 + 22 + i * 112
        d.rounded_rectangle([x, by1 - 42, x + 104, by1 - 14], radius=5, fill=CREME)
        texto_centro(d, x + 52, by1 - 36, rotulo, SANS(12), VINHO_ESCURO)

    # ---- tapete vermelho ----
    d.polygon([(120, ALTURA), (700, ALTURA), (640, 398), (180, 398)], fill=(93, 20, 34))
    d.polygon([(210, ALTURA), (222, ALTURA), (262, 398), (254, 398)], fill=DOURADO)
    d.polygon([(598, ALTURA), (610, ALTURA), (566, 398), (558, 398)], fill=DOURADO)
    texto_centro(d, 410, 424, "quem está no ar? a Central sonda as portas locais e acende a luz verde",
                 SERIF_I(14), (240, 207, 154))
    return img


def main():
    assets = RAIZ / "assets"
    assets.mkdir(exist_ok=True)
    # print: cena completa, todas as luzinhas acesas
    desenhar(quadro=11).save(assets / "print.png")
    quadros = [desenhar(quadro=i) for i in range(12)]
    quadros[0].save(
        assets / "demo.gif",
        save_all=True,
        append_images=quadros[1:],
        duration=150,
        loop=0,
    )
    print("assets/print.png e assets/demo.gif gerados (820x460, 12 quadros)")


if __name__ == "__main__":
    main()
