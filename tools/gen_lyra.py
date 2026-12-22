"""Gera os quadros da Cena 2 (LYRA ONE) — placeholder cinematográfico.

Filme (transformação contínua):
  monograma em luz (último quadro da Cena 1) -> a luz se estreita numa linha vertical
  -> a linha é o celular visto de lado, que gira (traseira -> frente)
  -> a tela acende e o app LYRA ONE Finance se monta: saldo -> dívidas -> relatórios
  -> o celular volta de perfil, vira linha de luz e se contrai num orbe (passagem para o NEXUS)

TELAS DO APP
  Por padrão as telas são PROVISÓRIAS (desenhadas aqui, valores fictícios).
  Para usar as telas reais, salve em assets/src/lyra-telas/ os arquivos
      saldo.png   dividas.png   relatorios.png      (ou .jpg / .webp, retrato ~9:19.5)
  e rode de novo:  python tools/gen_lyra.py
  Os quadros saem em frames/lyra/{desktop,mobile}/ + manifest.json — o código do site não muda.
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw, ImageFont, ImageFilter
from scipy.ndimage import gaussian_filter

UPTO = 0
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "src")
FONTS = os.path.join(ROOT, "tools", "fonts")
OUT = os.path.join(ROOT, "frames", "lyra")
REAL = os.path.join(SRC, "lyra-telas")

NAVY = np.array([10, 22, 40], np.float32) / 255
DEEP = np.array([4, 10, 19], np.float32) / 255
GOLD = np.array([201, 162, 39], np.float32) / 255
GOLD_HI = np.array([255, 222, 140], np.float32) / 255
CYAN = np.array([90, 220, 255], np.float32) / 255

PROFILES = {
    "desktop": dict(W=1600, H=900, N=130, q=72, focus=[0.5, 0.5], hero="desktop",
                    mono_c=(0.555, 0.5), phone_c=(0.645, 0.49), phone_h=0.74),
    "mobile": dict(W=960, H=1704, N=70, q=66, focus=[0.5, 0.36], hero="mobile",
                   mono_c=(0.5, 0.38), phone_c=(0.5, 0.385), phone_h=0.52),
}

# ---------------------------------------------------------------- utilidades
def smooth(a, b, x):
    t = min(max((x - a) / (b - a), 0.0), 1.0)
    return t * t * (3 - 2 * t)

def ease_io(x):
    x = min(max(x, 0.0), 1.0)
    return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2

def ease_out(x):
    x = min(max(x, 0.0), 1.0)
    return 1 - (1 - x) ** 3

def lerp(a, b, t):
    return a + (b - a) * t

_fc = {}
def font(size, w=600, serif=False):
    k = (size, w, serif)
    if k not in _fc:
        f = ImageFont.truetype(os.path.join(FONTS, "Fraunces.ttf" if serif else "Manrope.ttf"), size)
        try:
            if serif:
                f.set_variation_by_axes([144, w, 0, 0])
            else:
                f.set_variation_by_axes([w])
        except Exception:
            pass
        _fc[k] = f
    return _fc[k]

def rrect_mask(w, h, r, ss=3):
    m = Image.new("L", (w * ss, h * ss), 0)
    ImageDraw.Draw(m).rounded_rectangle([0, 0, w * ss - 1, h * ss - 1], r * ss, fill=255)
    return m.resize((w, h), Image.LANCZOS)

def persp_coeffs(dst, src):
    """coeficientes PIL (saída -> entrada) para 4 pares de pontos"""
    A, b = [], []
    for (x, y), (X, Y) in zip(dst, src):
        A.append([x, y, 1, 0, 0, 0, -X * x, -X * y]); b.append(X)
        A.append([0, 0, 0, x, y, 1, -Y * x, -Y * y]); b.append(Y)
    return np.linalg.solve(np.array(A, float), np.array(b, float)).tolist()

# ---------------------------------------------------------------- interface do app (provisória)
GOLD_C = (201, 162, 39); GOLD_HI_C = (230, 198, 90); CREAM = (244, 239, 228)
MIST = (143, 161, 186); LINE = (30, 48, 78); PANEL = (16, 31, 56); BG_APP = (10, 22, 40)

def brl(v):
    s = f"{v:,.2f}".replace(",", "X").replace(".", ",").replace("X", ".")
    return "R$ " + s

class Screen:
    """Desenha uma tela em 2x; cada elemento tem um instante de entrada (monta a tela)."""
    def __init__(self, W, H):
        self.W, self.H = W, H; self.s = W / 563.0

    def base(self, glow=1.0):
        im = Image.new("RGBA", (self.W, self.H), BG_APP + (255,))
        # leve brilho dourado no topo da tela
        g = np.zeros((self.H, self.W), np.float32)
        yy = np.linspace(0, 1, self.H)[:, None]
        g += np.exp(-(yy / 0.35) ** 2) * 0.10 * glow
        arr = np.asarray(im, np.float32)
        arr[..., :3] += g[..., None] * np.array(GOLD_C, np.float32)
        return Image.fromarray(arr.clip(0, 255).astype(np.uint8), "RGBA")

    def layer(self, im, a, fn, rise=26):
        a = 1.0   # telas sempre completas (pedido do PH); quem anima são os dados
        if a <= 0.001:
            return
        L = Image.new("RGBA", im.size, (0, 0, 0, 0))
        fn(ImageDraw.Draw(L), int((1 - ease_out(a)) * rise * self.s), L)
        if a < 1:
            al = np.asarray(L.getchannel("A"), np.float32) * ease_out(a)
            L.putalpha(Image.fromarray(al.astype(np.uint8)))
        im.alpha_composite(L)

    def statusbar(self, d, dy, L):
        s = self.s
        d.text((44 * s, 22 * s + dy), "9:41", font=font(int(17 * s), 700), fill=CREAM)
        for k in range(4):  # sinal
            x = self.W - 118 * s + k * 7 * s
            d.rounded_rectangle([x, 34 * s - k * 3 * s + dy, x + 4 * s, 38 * s + dy], 1 * s, fill=CREAM)
        d.rounded_rectangle([self.W - 76 * s, 24 * s + dy, self.W - 44 * s, 38 * s + dy], 4 * s, outline=CREAM, width=max(1, int(1.5 * s)))
        d.rounded_rectangle([self.W - 73 * s, 27 * s + dy, self.W - 52 * s, 35 * s + dy], 2 * s, fill=CREAM)

    def header(self, d, dy, L, title, icon):
        s = self.s
        ic = icon.resize((int(46 * s), int(46 * s)), Image.LANCZOS)
        L.paste(ic, (int(40 * s), int(74 * s + dy)), rrect_mask(ic.size[0], ic.size[1], int(12 * s)))
        d.text((98 * s, 76 * s + dy), "LYRA ONE", font=font(int(17 * s), 800), fill=CREAM)
        d.text((98 * s, 98 * s + dy), "FINANCE", font=font(int(11 * s), 700), fill=GOLD_C)
        d.text((40 * s, 150 * s + dy), title, font=font(int(30 * s), 700, serif=True), fill=CREAM)

    def tabbar(self, d, dy, L, active):
        s = self.s; y = self.H - 92 * s + dy
        d.line([(30 * s, y), (self.W - 30 * s, y)], fill=LINE, width=max(1, int(s)))
        labels = ["Saldo", "Dívidas", "Relatórios", "Perfil"]
        for k, lb in enumerate(labels):
            cx = (k + 0.5) * self.W / 4
            col = GOLD_C if k == active else MIST
            self.icone(d, k, cx, y + 29 * s, col)
            f = font(int(11 * s), 700 if k == active else 500)
            tw = d.textlength(lb, font=f)
            d.text((cx - tw / 2, y + 48 * s), lb, font=f, fill=col)

    def icone(self, d, k, cx, cy, col):
        """Ícones de linha da barra de abas (22/12: antes eram quadrados vazios)."""
        s = self.s; w = max(1, int(2 * s))
        if k == 0:    # Saldo: carteira
            d.rounded_rectangle([cx - 12 * s, cy - 8 * s, cx + 12 * s, cy + 10 * s], 4 * s, outline=col, width=w)
            d.line([(cx - 9 * s, cy - 8 * s), (cx + 6 * s, cy - 12 * s), (cx + 8 * s, cy - 8 * s)], fill=col, width=w)
            d.rounded_rectangle([cx + 3 * s, cy - 2 * s, cx + 12 * s, cy + 5 * s], 2 * s, outline=col, width=w)
        elif k == 1:  # Dívidas: cartão
            d.rounded_rectangle([cx - 12 * s, cy - 8 * s, cx + 12 * s, cy + 9 * s], 3 * s, outline=col, width=w)
            d.line([(cx - 12 * s, cy - 3 * s), (cx + 12 * s, cy - 3 * s)], fill=col, width=w)
            d.line([(cx - 8 * s, cy + 4 * s), (cx - 2 * s, cy + 4 * s)], fill=col, width=w)
        elif k == 2:  # Relatórios: barras
            for j, h in enumerate((7, 13, 10)):
                x = cx - 9 * s + j * 8 * s
                d.rounded_rectangle([x - 2 * s, cy + 9 * s - h * s, x + 2 * s, cy + 9 * s], 1 * s, fill=col)
            d.line([(cx - 13 * s, cy + 11 * s), (cx + 13 * s, cy + 11 * s)], fill=col, width=w)
        else:         # Perfil: pessoa
            d.ellipse([cx - 5 * s, cy - 11 * s, cx + 5 * s, cy - 1 * s], outline=col, width=w)
            d.arc([cx - 11 * s, cy + 1 * s, cx + 11 * s, cy + 21 * s], 180, 360, fill=col, width=w)

    # ---- tela 1: saldo
    def saldo(self, t, icon):
        s = self.s; im = self.base()
        els = [
            (0.00, lambda d, dy, L: self.statusbar(d, dy, L)),
            (0.06, lambda d, dy, L: self.header(d, dy, L, "Saldo", icon)),
            (0.16, lambda d, dy, L: (d.text((40 * s, 214 * s + dy), "SALDO TOTAL", font=font(int(12 * s), 700), fill=MIST),
                                      d.text((38 * s, 236 * s + dy), brl(12480), font=font(int(46 * s), 800), fill=CREAM),
                                      d.text((40 * s, 300 * s + dy), "+ " + brl(1215.40) + " este mês", font=font(int(14 * s), 600), fill=GOLD_HI_C))),
            (0.30, lambda d, dy, L: self.spark(d, dy, L, t)),
            (0.48, lambda d, dy, L: self.row(d, dy, 0, "Conta corrente", "Banco principal", 8230)),
            (0.56, lambda d, dy, L: self.row(d, dy, 1, "Poupança", "Reserva", 3150)),
            (0.64, lambda d, dy, L: self.row(d, dy, 2, "Carteira", "Dinheiro", 1100)),
            (0.72, lambda d, dy, L: self.tabbar(d, dy, L, 0)),
        ]
        for t0, fn in els:
            self.layer(im, smooth(t0, t0 + 0.16, t), fn)
        return im

    def spark(self, d, dy, L, t):
        s = self.s; x0, x1, y0, y1 = 40 * s, self.W - 40 * s, 350 * s + dy, 520 * s + dy
        vals = [0.30, 0.34, 0.31, 0.42, 0.40, 0.48, 0.46, 0.55, 0.60, 0.57, 0.68, 0.74, 0.72, 0.86]
        k = smooth(0.0, 0.6, t)  # a linha se desenha
        n = max(2, int(len(vals) * k + 0.999))
        pts = [(lerp(x0, x1, i / (len(vals) - 1)), lerp(y1, y0, v)) for i, v in enumerate(vals)][:n]
        fill = pts + [(pts[-1][0], y1), (pts[0][0], y1)]
        d.polygon(fill, fill=GOLD_C + (38,))
        d.line(pts, fill=GOLD_HI_C, width=max(2, int(3 * s)), joint="curve")
        px, py = pts[-1]
        d.ellipse([px - 6 * s, py - 6 * s, px + 6 * s, py + 6 * s], fill=GOLD_HI_C)
        for k2 in range(4):
            yy = lerp(y0, y1, k2 / 3)
            d.line([(x0, yy), (x1, yy)], fill=LINE + (120,), width=1)

    def row(self, d, dy, i, a, b, v):
        s = self.s; y = 560 * s + i * 92 * s + dy
        d.rounded_rectangle([30 * s, y, self.W - 30 * s, y + 78 * s], 16 * s, fill=PANEL)
        d.ellipse([48 * s, y + 21 * s, 84 * s, y + 57 * s], outline=GOLD_C, width=max(1, int(2 * s)))
        d.text((100 * s, y + 18 * s), a, font=font(int(16 * s), 700), fill=CREAM)
        d.text((100 * s, y + 42 * s), b, font=font(int(12 * s), 500), fill=MIST)
        f = font(int(16 * s), 800); txt = brl(v); tw = d.textlength(txt, font=f)
        d.text((self.W - 50 * s - tw, y + 28 * s), txt, font=f, fill=CREAM)

    # ---- tela 2: dívidas
    def dividas(self, t, icon):
        s = self.s; im = self.base()
        debts = [("Cartão de crédito", 1420, 0.62), ("Empréstimo pessoal", 1320, 0.45), ("Parcelamento", 500, 0.80)]
        els = [(0.00, lambda d, dy, L: self.statusbar(d, dy, L)),
               (0.00, lambda d, dy, L: self.header(d, dy, L, "Dívidas", icon)),
               (0.10, lambda d, dy, L: (d.text((40 * s, 214 * s + dy), "EM ABERTO", font=font(int(12 * s), 700), fill=MIST),
                                         d.text((38 * s, 236 * s + dy), brl(3240), font=font(int(46 * s), 800), fill=CREAM),
                                         d.text((40 * s, 300 * s + dy), "Quitação prevista: ago/2027", font=font(int(14 * s), 600), fill=GOLD_HI_C)))]
        for i, (nm, v, pc) in enumerate(debts):
            els.append((0.24 + i * 0.12, (lambda i, nm, v, pc: lambda d, dy, L: self.debt(d, dy, i, nm, v, pc, t))(i, nm, v, pc)))
        els.append((0.66, lambda d, dy, L: (d.text((40 * s, 830 * s + dy), "Plano de quitação", font=font(int(16 * s), 700), fill=CREAM),
                                             d.text((40 * s, 856 * s + dy), "Priorizar o cartão reduz os juros do mês.", font=font(int(13 * s), 500), fill=MIST))))
        els.append((0.00, lambda d, dy, L: self.tabbar(d, dy, L, 1)))
        for t0, fn in els:
            self.layer(im, smooth(t0, t0 + 0.16, t), fn)
        return im

    def debt(self, d, dy, i, nm, v, pc, t):
        s = self.s; y = 360 * s + i * 140 * s + dy
        d.text((40 * s, y), nm, font=font(int(17 * s), 700), fill=CREAM)
        f = font(int(17 * s), 800); txt = brl(v); tw = d.textlength(txt, font=f)
        d.text((self.W - 40 * s - tw, y), txt, font=f, fill=CREAM)
        k = pc * smooth(0.05 + i * 0.12, 0.45 + i * 0.12, t)  # barra enche
        d.rounded_rectangle([40 * s, y + 44 * s, self.W - 40 * s, y + 56 * s], 6 * s, fill=LINE)
        if k > 0.02:
            d.rounded_rectangle([40 * s, y + 44 * s, 40 * s + (self.W - 80 * s) * k, y + 56 * s], 6 * s, fill=GOLD_C)
        d.text((40 * s, y + 70 * s), f"{int(round(k * 100))}% pago", font=font(int(12 * s), 600), fill=MIST)

    # ---- tela 3: relatórios
    def relatorios(self, t, icon):
        s = self.s; im = self.base()
        els = [(0.00, lambda d, dy, L: self.statusbar(d, dy, L)),
               (0.00, lambda d, dy, L: self.header(d, dy, L, "Relatórios", icon)),
               (0.08, lambda d, dy, L: (d.text((40 * s, 214 * s + dy), "GASTOS · JUL–DEZ", font=font(int(12 * s), 700), fill=MIST))),
               (0.12, lambda d, dy, L: self.bars(d, dy, t)),
               (0.46, lambda d, dy, L: self.donut(d, dy, L, t)),
               (0.60, lambda d, dy, L: self.resumo(d, dy, t)),
               (0.00, lambda d, dy, L: self.tabbar(d, dy, L, 2))]
        for t0, fn in els:
            self.layer(im, smooth(t0, t0 + 0.16, t), fn)
        return im

    def bars(self, d, dy, t):
        s = self.s; months = ["Jul", "Ago", "Set", "Out", "Nov", "Dez"]; vals = [0.62, 0.74, 0.58, 0.81, 0.69, 0.52]
        x0, x1, base, top = 50 * s, self.W - 50 * s, 520 * s + dy, 260 * s + dy
        bw = (x1 - x0) / len(vals)
        for i, (m, v) in enumerate(zip(months, vals)):
            k = v * ease_out(smooth(0.02 + i * 0.05, 0.30 + i * 0.05, t))
            cx = x0 + bw * (i + 0.5)
            col = GOLD_HI_C if i == len(vals) - 1 else GOLD_C
            if k > 0.01:
                d.rounded_rectangle([cx - bw * 0.26, lerp(base, top, k), cx + bw * 0.26, base], 8 * s, fill=col)
            f = font(int(12 * s), 600); tw = d.textlength(m, font=f)
            d.text((cx - tw / 2, base + 12 * s), m, font=f, fill=MIST)

    def resumo(self, d, dy, t):
        s = self.s; y0 = 900 * s + dy
        d.text((40 * s, y0), "RESUMO DE DEZEMBRO", font=font(int(12 * s), 700), fill=MIST)
        rows = [("Receitas", 6850, CREAM), ("Despesas", 4210, CREAM), ("Economia", 2640, GOLD_HI_C)]
        for k, (nm, v, col) in enumerate(rows):
            y = y0 + 30 * s + k * 52 * s
            d.rounded_rectangle([30 * s, y, self.W - 30 * s, y + 44 * s], 12 * s, fill=PANEL)
            d.text((50 * s, y + 12 * s), nm, font=font(int(15 * s), 600), fill=CREAM)
            f = font(int(15 * s), 800); txt = brl(v * smooth(0.2, 0.7, t) if k == 2 else v); tw = d.textlength(txt, font=f)
            d.text((self.W - 50 * s - tw, y + 12 * s), txt, font=f, fill=col)

    def donut(self, d, dy, L, t):
        s = self.s; cx, cy, r = 150 * s, 760 * s + dy, 96 * s
        cats = [("Moradia", 38, GOLD_C), ("Alimentação", 24, GOLD_HI_C), ("Transporte", 14, (120, 96, 30)),
                ("Lazer", 10, (176, 160, 120)), ("Outros", 14, (60, 80, 112))]
        k = smooth(0.15, 0.55, t); a0 = -90
        for nm, pc, col in cats:
            a1 = a0 + 360 * pc / 100 * k
            if a1 > a0 + 0.5:
                d.pieslice([cx - r, cy - r, cx + r, cy + r], a0, a1, fill=col)
            a0 = a0 + 360 * pc / 100
        d.ellipse([cx - r * 0.62, cy - r * 0.62, cx + r * 0.62, cy + r * 0.62], fill=BG_APP)
        f = font(int(22 * s), 800); txt = "100%"; tw = d.textlength(txt, font=f)
        d.text((cx - tw / 2, cy - 14 * s), txt, font=f, fill=CREAM)
        for i, (nm, pc, col) in enumerate(cats):
            yy = cy - 90 * s + i * 38 * s
            d.rounded_rectangle([290 * s, yy + 4 * s, 304 * s, yy + 18 * s], 4 * s, fill=col)
            d.text((316 * s, yy), nm, font=font(int(14 * s), 600), fill=CREAM)
            f = font(int(14 * s), 800); txt = f"{pc}%"; tw = d.textlength(txt, font=f)
            d.text((self.W - 40 * s - tw, yy), txt, font=f, fill=CREAM)

def load_real_screens(W, H):
    out = {}
    for k in ("saldo", "dividas", "relatorios"):
        for ext in ("png", "jpg", "jpeg", "webp"):
            p = os.path.join(REAL, f"{k}.{ext}")
            if os.path.exists(p):
                im = Image.open(p).convert("RGBA"); iw, ih = im.size
                sc = max(W / iw, H / ih); im = im.resize((int(iw * sc + .5), int(ih * sc + .5)), Image.LANCZOS)
                x0 = (im.size[0] - W) // 2
                out[k] = im.crop((x0, 0, x0 + W, H)); break
    return out if len(out) == 3 else None

def real_reveal(im, a):
    """telas reais: 'montagem' por varredura suave de cima para baixo"""
    a = ease_out(a); H = im.size[1]
    yy = np.linspace(0, 1, H, dtype=np.float32)[:, None]
    m = np.clip((a * 1.25 - yy) / 0.25, 0, 1)
    arr = np.asarray(im, np.float32).copy()
    arr[..., :3] = arr[..., :3] * m[..., None] + np.array(BG_APP, np.float32) * (1 - m[..., None])
    return Image.fromarray(arr.astype(np.uint8), "RGBA")

# ---------------------------------------------------------------- celular 3D
PH_W, PH_H, PH_T, PH_R = 0.48, 1.0, 0.046, 0.078   # proporções (altura = 1)

class Phone:
    def __init__(self, TH=1240):
        self.TH = TH; self.TW = int(TH * PH_W); r = int(PH_R * TH)
        self.mask = rrect_mask(self.TW, self.TH, r)
        bez = int(0.013 * TH)
        self.SW, self.SH = self.TW - 2 * bez, self.TH - 2 * bez
        self.bez = bez
        self.smask = rrect_mask(self.SW, self.SH, r - bez)
        self.back = self.make_back()

    def make_back(self):
        TW, TH = self.TW, self.TH
        rng = np.random.default_rng(3)
        yy, xx = np.mgrid[0:TH, 0:TW].astype(np.float32)
        base = np.array([16, 28, 50], np.float32)
        brushed = gaussian_filter(rng.normal(0, 1, (TH, TW)).astype(np.float32), (0.6, 30)) * 6
        grad = (1 - yy / TH) * 10 + (xx / TW) * 6
        arr = base + (brushed + grad)[..., None]
        im = Image.fromarray(arr.clip(0, 255).astype(np.uint8)).convert("RGBA")
        d = ImageDraw.Draw(im)
        # módulo de câmera
        s = TW / 595; x0, y0 = 40 * s, 40 * s
        d.rounded_rectangle([x0, y0, x0 + 210 * s, y0 + 210 * s], 48 * s, fill=(22, 36, 62), outline=(60, 74, 100), width=int(3 * s))
        for (cx, cy) in [(x0 + 58 * s, y0 + 58 * s), (x0 + 152 * s, y0 + 105 * s), (x0 + 58 * s, y0 + 152 * s)]:
            d.ellipse([cx - 40 * s, cy - 40 * s, cx + 40 * s, cy + 40 * s], fill=(8, 12, 20), outline=(150, 124, 40), width=int(4 * s))
            d.ellipse([cx - 16 * s, cy - 16 * s, cx + 16 * s, cy + 16 * s], fill=(20, 34, 60))
            d.ellipse([cx - 6 * s, cy - 10 * s, cx + 2 * s, cy - 2 * s], fill=(90, 110, 140))
        d.ellipse([x0 + 140 * s, y0 + 30 * s, x0 + 170 * s, y0 + 60 * s], fill=(220, 200, 150))
        # monograma PH dourado ao centro
        mono = Image.open(os.path.join(SRC, "monograma.png")).convert("RGBA")
        mw = int(TW * 0.34); mono = mono.resize((mw, int(mw * mono.size[1] / mono.size[0])), Image.LANCZOS)
        im.alpha_composite(mono, (int((TW - mw) / 2), int(TH * 0.46)))
        im.putalpha(self.mask)
        return im

    def front(self, screen, yaw_deg, power):
        """face frontal: vidro preto + tela (emissiva) + ilha + reflexo que corre com o giro"""
        TW, TH = self.TW, self.TH
        im = Image.new("RGBA", (TW, TH), (6, 9, 15, 255))
        scr = screen.resize((self.SW, self.SH), Image.LANCZOS) if screen.size != (self.SW, self.SH) else screen
        if power < 1:
            arr = np.asarray(scr, np.float32).copy(); arr[..., :3] *= power; scr = Image.fromarray(arr.astype(np.uint8), "RGBA")
        im.paste(scr, (self.bez, self.bez), self.smask)
        d = ImageDraw.Draw(im); s = TW / 595
        d.rounded_rectangle([TW / 2 - 62 * s, 30 * s, TW / 2 + 62 * s, 66 * s], 18 * s, fill=(0, 0, 0))
        # reflexo diagonal no vidro (posição depende do giro)
        yy, xx = np.mgrid[0:TH, 0:TW].astype(np.float32)
        pos = 0.25 + 0.9 * math.sin(math.radians(yaw_deg) * 1.4)
        u = (xx / TW) * 0.55 + (yy / TH) * 0.45
        band = np.exp(-((u - pos) / 0.07) ** 2) * 13 + np.exp(-((u - pos - 0.16) / 0.025) ** 2) * 7
        arr = np.asarray(im, np.float32).copy(); arr[..., :3] += band[..., None] * np.array([1.0, 0.95, 0.85])
        im = Image.fromarray(arr.clip(0, 255).astype(np.uint8), "RGBA")
        im.putalpha(self.mask)
        return im

    @staticmethod
    def rot(yaw, pitch, roll):
        y, p, r = map(math.radians, (yaw, pitch, roll))
        Ry = np.array([[math.cos(y), 0, math.sin(y)], [0, 1, 0], [-math.sin(y), 0, math.cos(y)]])
        Rx = np.array([[1, 0, 0], [0, math.cos(p), -math.sin(p)], [0, math.sin(p), math.cos(p)]])
        Rz = np.array([[math.cos(r), -math.sin(r), 0], [math.sin(r), math.cos(r), 0], [0, 0, 1]])
        return Rz @ Rx @ Ry

    def render(self, W, H, center_px, height_px, yaw, pitch, roll, front_img, light=0.0):
        """devolve (rgb float HxWx3 premultiplicado, alpha HxW) do celular"""
        Z0 = 4.2; f = height_px * Z0 / PH_H
        R = self.rot(yaw, pitch, roll); C = np.array([0, 0, Z0])
        cx, cy = center_px

        def proj(P):
            Q = R @ P + C
            return (cx + f * Q[0] / Q[2], cy - f * Q[1] / Q[2]), Q[2]

        def face_corners(z, flip=False):
            xs = [-PH_W / 2, PH_W / 2, PH_W / 2, -PH_W / 2]
            if flip:
                xs = xs[::-1]
            ys = [PH_H / 2, PH_H / 2, -PH_H / 2, -PH_H / 2]
            return [proj(np.array([x, y, z]))[0] for x, y in zip(xs, ys)]

        rgb = np.zeros((H, W, 3), np.float32); A = np.zeros((H, W), np.float32)

        def put(tex, corners, tint=None):
            xs = [p[0] for p in corners]; ys = [p[1] for p in corners]
            x0, y0 = max(0, int(min(xs)) - 2), max(0, int(min(ys)) - 2)
            x1, y1 = min(W, int(max(xs)) + 3), min(H, int(max(ys)) + 3)
            if x1 - x0 < 2 or y1 - y0 < 2:
                return
            dst = [(x - x0, y - y0) for x, y in corners]
            tw, th = tex.size
            co = persp_coeffs(dst, [(0, 0), (tw, 0), (tw, th), (0, th)])
            w = tex.transform((x1 - x0, y1 - y0), Image.PERSPECTIVE, co, Image.BILINEAR)
            a = np.asarray(w.getchannel("A") if w.mode == "RGBA" else w, np.float32) / 255
            if tint is not None:
                c = np.broadcast_to(np.array(tint, np.float32), a.shape + (3,))
            else:
                c = np.asarray(w.convert("RGB"), np.float32) / 255
            sl = (slice(y0, y1), slice(x0, x1))
            rgb[sl] = rgb[sl] * (1 - a[..., None]) + c * a[..., None]
            A[sl] = A[sl] * (1 - a) + a

        n_front = R @ np.array([0, 0, -1.0]); c_front = R @ np.array([0, 0, -PH_T / 2]) + C
        front_vis = np.dot(n_front, -c_front) > 0
        # fatias do aro (extrusão do contorno arredondado), da mais distante para a mais próxima
        K = 22
        zs = np.linspace(-PH_T / 2, PH_T / 2, K)
        depth = [(R @ np.array([0, 0, z]) + C)[2] for z in zs]
        order = np.argsort(depth)[::-1]
        side = abs(math.sin(math.radians(yaw)))
        spec = math.exp(-((math.sin(math.radians(yaw * 1.0 + 25))) / 0.35) ** 2)
        for idx in order:
            u = abs(zs[idx]) / (PH_T / 2)              # 0 no meio do aro, 1 nas bordas
            round_hi = (1 - u ** 2) ** 0.5
            col = np.array([0.07, 0.10, 0.16]) * (0.7 + 0.6 * side) + GOLD * (0.10 + 0.55 * spec) * round_hi
            put(self.mask, face_corners(zs[idx]), tint=col)
        if front_vis:
            put(front_img, face_corners(-PH_T / 2))
        else:
            # traseira vista de trás: espelha para leitura correta
            put(self.back, face_corners(PH_T / 2, flip=True))
        if light > 0:
            rgb = rgb * (1 - light) + (GOLD_HI * 1.05) * A[..., None] * light
        return rgb, A

# ---------------------------------------------------------------- fundo do estúdio
def studio(P):
    W, H = P["W"], P["H"]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    g = (yy / H)[..., None]
    bg = DEEP * (1 - g) + NAVY * 0.6 * g
    # feixe de luz dourada vindo do alto à direita
    ax, ay = (0.88 * W, -0.15 * H) if W > H else (0.95 * W, -0.10 * H)
    bx, by = P["phone_c"][0] * W, 0.95 * H
    dx, dy = bx - ax, by - ay; L = math.hypot(dx, dy); dx, dy = dx / L, dy / L
    along = (xx - ax) * dx + (yy - ay) * dy
    perp = np.abs((xx - ax) * -dy + (yy - ay) * dx)
    width = 0.05 * max(W, H) + along * 0.22
    beam = np.exp(-(perp / width) ** 2) * np.clip(along / (0.3 * H), 0, 1) * np.exp(-along / (1.6 * max(W, H)))
    beam = gaussian_filter(beam, 6)
    # chão: leve brilho sob o celular
    fy = 0.90 * H
    floor = np.exp(-(((xx - P["phone_c"][0] * W) / (0.35 * W)) ** 2) - (((yy - fy) / (0.06 * H)) ** 2))
    return bg, beam.astype(np.float32), floor.astype(np.float32)

# ---------------------------------------------------------------- render da cena
def render(P, name):
    W, H, N = P["W"], P["H"], P["N"]
    out = os.path.join(OUT, name); os.makedirs(out, exist_ok=True)
    hero = os.path.join(ROOT, "frames", "hero", P["hero"])
    last = sorted(f for f in os.listdir(hero) if f.endswith(".webp"))[-1]
    H0 = np.asarray(Image.open(os.path.join(hero, last)).convert("RGB").resize((W, H)), np.float32) / 255
    lum = H0 @ np.array([0.3, 0.55, 0.15], np.float32)
    bright = np.clip((lum - 0.16) / 0.30, 0, 1)
    M = H0 * bright[..., None]
    # fundo sem o monograma: preenche o buraco com a vizinhança (convolução normalizada)
    keep = (1 - bright)
    num = gaussian_filter(H0 * keep[..., None], (24, 24, 0)); den = gaussian_filter(keep, 24)[..., None] + 1e-4
    H0fill = np.clip(num / den, 0, 1) * bright[..., None]   # entra aos poucos: no quadro 0 a imagem é idêntica à Cena 1
    H0bg = H0 * keep[..., None]
    bg, beam, floor = studio(P)
    phone = Phone(1240)
    icon = Image.open(os.path.join(SRC, "lyra-icone.png")).convert("RGBA")
    scr = Screen(phone.SW, phone.SH)
    real = load_real_screens(phone.SW, phone.SH)
    mcx, mcy = P["mono_c"][0] * W, P["mono_c"][1] * H
    pcx, pcy = P["phone_c"][0] * W, P["phone_c"][1] * H
    ph_h = P["phone_h"] * H
    rng = np.random.default_rng(5)
    nd = 220 if W > H else 160
    dust = dict(x=rng.uniform(0, W, nd), y=rng.uniform(0, H, nd), vy=rng.uniform(-0.12, -0.03, nd) * H,
                vx=rng.normal(0, 0.02, nd) * W, b=rng.uniform(0.2, 0.7, nd), ph=rng.uniform(0, 6.28, nd))
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    sizes = []
    for i in range(N):
        if UPTO and i >= UPTO:
            continue
        t = i / (N - 1)
        # --- trajetória do celular
        yaw = lerp(270, 0, ease_io(smooth(0.05, 0.24, t) ** 0.9 if t < 0.24 else 1.0))
        if t >= 0.22:
            yaw += lerp(0, -14, ease_io(smooth(0.24, 0.44, t))) + lerp(0, 26, ease_io(smooth(0.44, 0.64, t))) \
                   + lerp(0, -12, ease_io(smooth(0.64, 0.86, t)))
        yaw -= 90 * ease_io(smooth(0.86, 0.93, t))            # volta de perfil (vira linha de luz)
        pitch = lerp(10, 5, smooth(0.05, 0.30, t)); roll = lerp(-6, -2, smooth(0.05, 0.30, t))
        mv = ease_io(smooth(0.05, 0.22, t))
        cx = lerp(mcx, pcx, mv); cy = lerp(mcy, pcy, mv)
        scale = lerp(0.92, 1.0, mv) * (1 + 0.05 * ease_io(smooth(0.24, 0.86, t)))
        scale *= lerp(1.0, 0.06, ease_io(smooth(0.91, 0.975, t)))   # a luz se contrai no orbe
        light = 1 - smooth(0.06, 0.13, t) + smooth(0.88, 0.93, t)
        light = min(max(light, 0), 1)
        # --- tela: liga e monta saldo -> dívidas -> relatórios
        power = smooth(0.08, 0.14, t)   # acende ainda de costas: a frente já aparece com o saldo
        if real:
            a1 = 1.0; a2 = smooth(0.44, 0.52, t); a3 = smooth(0.64, 0.72, t)
            s1, s2, s3 = (real_reveal(real["saldo"], a1), real_reveal(real["dividas"], a2), real_reveal(real["relatorios"], a3))
        else:
            s1 = scr.saldo(smooth(0.12, 0.40, t), icon)
            s2 = scr.dividas(smooth(0.44, 0.62, t), icon) if t > 0.43 else None
            s3 = scr.relatorios(smooth(0.64, 0.82, t), icon) if t > 0.63 else None
        k12 = ease_io(smooth(0.44, 0.49, t)); k23 = ease_io(smooth(0.64, 0.69, t))
        screen = Image.new("RGBA", (phone.SW, phone.SH), BG_APP + (255,))
        def slide(img, off):
            if img is not None and -phone.SW < off < phone.SW:
                screen.alpha_composite(img, (int(off), 0))
        if k23 > 0:
            slide(s2, -k23 * phone.SW); slide(s3, (1 - k23) * phone.SW)
        elif k12 > 0:
            slide(s1, -k12 * phone.SW); slide(s2, (1 - k12) * phone.SW)
        else:
            slide(s1, 0)
        front = phone.front(screen, yaw, power)
        prgb, pa = phone.render(W, H, (cx, cy), ph_h * scale, yaw, pitch, roll, front, light)
        # --- fundo: último quadro da Cena 1 -> estúdio
        intro = smooth(0.0, 0.08, t)
        beam_k = lerp(0.0, 0.34, smooth(0.03, 0.20, t)) * (1 - 0.75 * smooth(0.86, 1.0, t))
        back = (H0bg + H0fill * smooth(0.0, 0.06, t)) * (1 - intro) + bg * intro
        WARM = np.array([0.85, 0.62, 0.22], np.float32)
        back = back + WARM * (beam * beam_k)[..., None] + WARM * (floor * 0.05 * smooth(0.2, 0.4, t) * (1 - smooth(0.86, 1, t)))[..., None]
        # poeira no feixe
        pb = np.zeros((H, W), np.float32); tt = t * 3
        dxp = (dust["x"] + dust["vx"] * tt) % W; dyp = (dust["y"] + dust["vy"] * tt) % H
        xi, yi = dxp.astype(int), dyp.astype(int)
        np.add.at(pb, (yi, xi), dust["b"] * (0.6 + 0.4 * np.sin(dust["ph"] + t * 15)))
        back = back + GOLD_HI * (gaussian_filter(pb, 1.0) * 1.6 * (0.3 + beam * 2.5) * smooth(0.03, 0.18, t))[..., None]
        # --- monograma em luz se estreitando (só no início)
        frame = back
        if t < 0.10:
            sq = ease_io(smooth(0.0, 0.06, t))
            sx = lerp(1.0, 0.025, sq); sy = lerp(1.0, (ph_h * 0.92) / (0.48 * H if W > H else 0.74 * W), sq)
            img = Image.fromarray((np.clip(M, 0, 1) * 255).astype(np.uint8))
            a_ = (1 / sx, 0, mcx - mcx / sx, 0, 1 / sy, mcy - mcy / sy)
            Ms = np.asarray(img.transform((W, H), Image.AFFINE, a_, Image.BILINEAR), np.float32) / 255
            Ms = Ms * (1 + 1.6 * sq)
            fade = 1 - smooth(0.05, 0.085, t)
            glowM = gaussian_filter(Ms.mean(axis=2), 14 * (W / 1600) + 4)
            frame = frame + (Ms + GOLD_HI * glowM[..., None] * 1.2 * sq) * fade
        # --- celular por cima (aparece como linha de luz e materializa)
        ph_vis = smooth(0.05, 0.075, t) * (1 - smooth(0.965, 0.995, t))
        frame = frame * (1 - (pa * ph_vis)[..., None]) + prgb * ph_vis
        # brilho do contorno quando é "luz"
        gl_k = light * ph_vis
        rim_k = 0.22 * power * (1 - light) * ph_vis
        if gl_k > 0.002 or rim_k > 0.002:
            gl = gaussian_filter(pa, 18 * (W / 1600) + 6)
            rim = np.clip(gl - pa, 0, 1)                  # só fora do contorno: aura, não véu
            frame = frame + GOLD_HI * (gl * gl_k * 1.4 + rim * rim_k)[..., None]
        # --- orbe final (a luz que vira o globo na Cena 3)
        ok = smooth(0.92, 0.99, t)
        if ok > 0:
            ocx, ocy = pcx, pcy
            r = (0.05 + 0.04 * ok) * min(W, H)
            dd = np.sqrt((xx - ocx) ** 2 + (yy - ocy) ** 2) / r
            core = np.exp(-dd ** 2 * 2.2); halo = np.exp(-dd ** 2 * 0.25)
            cyan = np.exp(-((dd - 1.6) / 0.5) ** 2)
            frame = frame + (GOLD_HI * (core * 1.6)[..., None] + GOLD * (halo * 0.45)[..., None]
                             + CYAN * (cyan * 0.10)[..., None]) * ok
        frame = np.clip(frame, 0, 1)
        rgb = (frame * 255 + np.random.default_rng(i).normal(0, 1.2, (H, W, 1))).clip(0, 255).astype(np.uint8)
        fn = os.path.join(out, f"{i + 1:04d}.webp")
        q = P["q"]
        while True:   # teto por quadro (orçamento da SKILL-04)
            Image.fromarray(rgb).save(fn, "WEBP", quality=q, method=6)
            if os.path.getsize(fn) <= P.get("cap", 58) * 1024 or q <= 40:
                break
            q -= 6
        sizes.append(os.path.getsize(fn))
        if i % 10 == 0:
            print(name, i, f"{sizes[-1] // 1024}KB", flush=True)
    if UPTO:
        return None
    print(name, "media", sum(sizes) // len(sizes) // 1024, "KB  max", max(sizes) // 1024,
          "KB  total", sum(sizes) // 1024 // 1024, "MB", "(telas reais)" if real else "(telas provisórias)")
    return dict(count=N, width=W, height=H, path=f"{name}/", pad=4, ext="webp", version=int(__import__("time").time()), focus=P["focus"],
                screens="reais" if real else "provisorias")


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    only = [int(a.split("=")[1]) for a in sys.argv[1:] if a.startswith("--frames=")]  # teste rápido
    UPTO = ([int(a.split("=")[1]) for a in sys.argv[1:] if a.startswith("--upto=")] or [0])[0]  # refaz só os 1ºs quadros
    which = args or list(PROFILES)
    os.makedirs(OUT, exist_ok=True)
    if only:
        for name in which:
            PROFILES[name]["N"] = only[0]
    mpath = os.path.join(OUT, "manifest.json")
    man = json.load(open(mpath)) if os.path.exists(mpath) else {}
    for name in which:
        r = render(PROFILES[name], name)
        if r:
            man[name] = r
    if not only and not UPTO:
        json.dump(man, open(mpath, "w"), indent=2)
    print(json.dumps(man, indent=2))
