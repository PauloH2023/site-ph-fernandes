"""Gera os quadros da Cena 5 (QUEM CONSTRÓI) — retrato real do PH sorrindo.

Filme (transformação contínua):
  marinho limpo (fim da Cena 4) -> um contorno de luz dourada acende na silhueta do PH
  -> a luz de preenchimento revela o rosto sorrindo -> a câmera recua devagar
  -> o retrato volta à sombra e o monograma PH se forma grande no centro (gancho da Cena 6)

Foto: assets/src/retrato-sorrindo.jpg (commit fed5187). O fundo doméstico da selfie vira
marinho pelo recorte assets/src/retrato-sorrindo-mascara.png (MediaPipe + contorno manual,
que exclui a pessoa ao fundo). A pessoa e o rosto são os da foto: nada é inventado.
Uso:  python tools/gen_sobre.py [mobile|desktop] [--frames=N] [--upto=K]
"""
import json, math, os, sys, time
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

UPTO = 0
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "src")
OUT = os.path.join(ROOT, "frames", "sobre")

NAVY = np.array([10, 22, 40], np.float32) / 255
DEEP = np.array([4, 10, 19], np.float32) / 255
GOLD = np.array([201, 162, 39], np.float32) / 255
GOLD_HI = np.array([255, 222, 140], np.float32) / 255

PROFILES = {
    # safe = caixa do rosto (com o zoom máximo): o site nunca a deixa sair da tela
    # retrato inteiro dentro do quadro, esfumado dos dois lados: respiro à direita
    "desktop": dict(W=1600, H=900, N=120, q=70, cap=44, focus=[0.5, 0.4], safe=[0.50, 0.03, 0.79, 0.61],
                    ph=1.04, pcx=0.66, top=0.035, fade_l=0.30, fade_r=0.20, fade_b=0.0, mono_c=(0.5, 0.5), mono_h=0.56),
    "mobile": dict(W=960, H=1704, N=70, q=66, cap=34, focus=[0.5, 0.3], safe=[0.18, 0.03, 0.74, 0.43],
                   pw=0.92, pcx=0.5, top=0.03, fade_l=0.12, fade_r=0.18, fade_b=0.30, mono_c=(0.5, 0.36), mono_w=0.72),
}


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)

def ease_io(x):
    x = float(np.clip(x, 0, 1))
    return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2


def build(P):
    W, H = P["W"], P["H"]
    ph = Image.open(os.path.join(SRC, "retrato-sorrindo.jpg")).convert("RGB")
    mk = Image.open(os.path.join(SRC, "retrato-sorrindo-mascara.png")).convert("L")
    iw, ih = ph.size
    if "pw" in P:
        w = int(W * P["pw"]); h = int(ih * w / iw)
    else:
        h = int(H * P["ph"]); w = int(iw * h / ih)
    x0 = int(P["pcx"] * W - w / 2); y0 = int(P["top"] * H)
    phr = np.asarray(ph.resize((w, h), Image.LANCZOS), np.float32) / 255
    mkr = np.asarray(mk.resize((w, h), Image.LANCZOS), np.float32) / 255
    # bordas da foto que caem dentro do quadro somem na sombra (luz baixa de estúdio)
    yy, xx = np.mgrid[0:h, 0:w].astype(np.float32)
    edge = np.ones((h, w), np.float32)
    if P["fade_l"]:
        edge *= smooth(0, P["fade_l"], xx / w) ** 1.3
    if P.get("fade_r"):
        edge *= (1 - smooth(1 - P["fade_r"], 1.0, xx / w)) ** 1.3
    if P["fade_b"]:
        edge *= 1 - smooth(1 - P["fade_b"], 1.0, yy / h) ** 0.8
    a = mkr * edge
    # gradação: sombras puxadas para o marinho, luzes quentes (pele preservada)
    lum = phr @ np.array([0.3, 0.59, 0.11], np.float32)
    graded = phr * (0.92 + 0.10 * lum[..., None]) + NAVY * 0.10 * (1 - lum[..., None])
    rgb = np.zeros((H, W, 3), np.float32); A = np.zeros((H, W), np.float32)
    sx0, sy0 = max(0, -x0), max(0, -y0); dx0, dy0 = max(0, x0), max(0, y0)
    cw = min(w - sx0, W - dx0); ch = min(h - sy0, H - dy0)
    rgb[dy0:dy0 + ch, dx0:dx0 + cw] = graded[sy0:sy0 + ch, sx0:sx0 + cw]
    A[dy0:dy0 + ch, dx0:dx0 + cw] = a[sy0:sy0 + ch, sx0:sx0 + cw]
    face = (P["pcx"] * W + (0.46 - 0.5) * w, y0 + 0.25 * h)   # centro aproximado do rosto
    return rgb, A, face


def build_mono(P):
    W, H = P["W"], P["H"]
    mono = Image.open(os.path.join(SRC, "monograma.png")).convert("RGBA")
    if W > H:
        mh = int(H * P["mono_h"]); mw = int(mono.size[0] * mh / mono.size[1])
    else:
        mw = int(W * P["mono_w"]); mh = int(mono.size[1] * mw / mono.size[0])
    arr = np.asarray(mono.resize((mw, mh), Image.LANCZOS), np.float32) / 255
    cx, cy = P["mono_c"][0] * W, P["mono_c"][1] * H
    x0, y0 = int(cx - mw / 2), int(cy - mh / 2)
    rgb = np.zeros((H, W, 3), np.float32); a = np.zeros((H, W), np.float32)
    rgb[y0:y0 + mh, x0:x0 + mw] = arr[..., :3]; a[y0:y0 + mh, x0:x0 + mw] = arr[..., 3]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    key = ((np.arctan2(yy - cy, xx - cx) + math.pi * 0.5) % (2 * math.pi)) / (2 * math.pi)
    return rgb, a, key


def render(P, name):
    W, H, N = P["W"], P["H"], P["N"]
    out = os.path.join(OUT, name); os.makedirs(out, exist_ok=True)
    rgb0, A0, face = build(P)
    # contorno de luz (fora da silhueta, mais forte do lado da luz: direita)
    sw = 12 * W / 1600 + 4
    halo = np.clip(gaussian_filter(A0, sw) - A0 * 0.85, 0, 1)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    side = np.clip(0.35 + 0.9 * (xx - face[0]) / (0.35 * W), 0.2, 1.2)
    rim = halo * side
    mrgb, ma, key = build_mono(P)
    rng = np.random.default_rng(21); nd = int(240 * (W / 1600 if W > H else 0.9))
    dust = dict(x=rng.uniform(0, W, nd), y=rng.uniform(0, H, nd), vy=rng.uniform(-0.10, -0.02, nd) * H,
                vx=rng.normal(0, 0.015, nd) * W, b=rng.uniform(0.2, 0.7, nd), ph=rng.uniform(0, 6.28, nd))
    rr = np.sqrt(((xx - W / 2) / W) ** 2 + ((yy - H / 2) / H) ** 2)
    vign = (1 - smooth(0.35, 0.85, rr) * 0.5)[..., None]
    # fundo: marinho do fim da Cena 4 -> estúdio marinho com um calor dourado atrás do PH
    warm = np.exp(-(((xx - face[0]) / (0.45 * W)) ** 2 + ((yy - face[1]) / (0.55 * H)) ** 2))[..., None]
    sizes = []
    for i in range(N):
        if UPTO and i >= UPTO:
            continue
        t = i / (N - 1)
        if i == 0:   # 1º quadro: marinho puro = fim da Cena 4
            fr = np.ones((H, W, 3), np.float32) * NAVY
        else:
            studio = NAVY * (1 - smooth(0.0, 0.10, t)) + (DEEP * 0.6 + NAVY * 0.4) * smooth(0.0, 0.10, t)
            bg = studio + GOLD * warm * (0.24 * smooth(0.04, 0.26, t) * (1 - 0.6 * smooth(0.80, 1.0, t)))
            # câmera: recua devagar (1.10 -> 1.0) em torno do rosto
            z = 1.10 - 0.10 * ease_io(t / 0.85)
            cw, chh = W / z, H / z
            bx = min(max(face[0] - (face[0] / W) * cw, 0), W - cw); by = min(max(face[1] - (face[1] / H) * chh, 0), H - chh)
            def zoom(arr, mode="RGB"):
                im = Image.fromarray((np.clip(arr, 0, 1) * 255).astype(np.uint8), mode)
                return np.asarray(im.resize((W, H), Image.BICUBIC, box=(bx, by, bx + cw, by + chh)), np.float32) / 255
            prgb = zoom(rgb0); pa = zoom(A0, "L"); rimz = zoom(np.clip(rim, 0, 1), "L")
            # luz: contorno primeiro, preenchimento depois; no fim volta à sombra
            rim_k = float(smooth(0.03, 0.14, t)) * (1 - 0.35 * float(smooth(0.30, 0.50, t))) + 0.5 * float(smooth(0.74, 0.86, t)) * (1 - float(smooth(0.90, 1.0, t)))
            fill = float(smooth(0.10, 0.28, t)) * (1 - 0.88 * float(smooth(0.74, 0.92, t)))
            fk = min(1.0, fill * (0.94 + 0.06 * math.sin(t * 6.0)))
            # silhueta: sombra quando apagada, foto quando iluminada
            fr = bg * (1 - pa[..., None]) + (prgb * fk + bg * 0.55 * (1 - fk)) * pa[..., None]
            fr = fr + GOLD_HI * (rimz * 1.25 * rim_k)[..., None]
            fr = fr * vign
            # poeira dourada
            pb = np.zeros((H, W), np.float32); tt = t * 3
            dxp = (dust["x"] + dust["vx"] * tt) % W; dyp = (dust["y"] + dust["vy"] * tt) % H
            np.add.at(pb, (dyp.astype(int), dxp.astype(int)), dust["b"] * (0.6 + 0.4 * np.sin(dust["ph"] + t * 14)))
            fr = fr + GOLD_HI * (gaussian_filter(pb, 1.0 * W / 1600 + 0.6) * 1.5 * float(smooth(0.05, 0.25, t)))[..., None]
            # monograma se forma no fim (varredura, como na Cena 1) e acende
            if t > 0.70:
                rev = np.clip((t - (0.74 + 0.16 * key)) / 0.06, 0, 1) * ma
                glow = gaussian_filter(rev, 10 * W / 1600 + 3)
                gk = 0.4 * float(smooth(0.80, 0.95, t)) + 0.5 * float(smooth(0.92, 1.0, t))
                fr = fr * (1 - rev[..., None]) + mrgb * rev[..., None] * (1 + 0.4 * float(smooth(0.9, 1, t)))
                fr = fr + GOLD_HI * (glow * 1.5 * gk)[..., None]
        fr = np.clip(fr, 0, 1)
        noise = 0 if i == 0 else 1.2
        rgb = (fr * 255 + np.random.default_rng(i).normal(0, noise, (H, W, 1))).round().clip(0, 255).astype(np.uint8)
        fn = os.path.join(out, f"{i + 1:04d}.webp")
        q = P["q"]
        while True:   # teto por quadro (orçamento da SKILL-04)
            Image.fromarray(rgb).save(fn, "WEBP", quality=q, method=6)
            if os.path.getsize(fn) <= P["cap"] * 1024 or q <= 30:
                break
            q -= 6
        sizes.append(os.path.getsize(fn))
        if i % 10 == 0:
            print(name, i, f"{sizes[-1] // 1024}KB", flush=True)
    if UPTO:
        return None
    print(name, "media", sum(sizes) // len(sizes) // 1024, "KB  max", max(sizes) // 1024,
          "KB  total %.2f MB" % (sum(sizes) / 1048576))
    return dict(count=N, width=W, height=H, path=f"{name}/", pad=4, ext="webp", version=int(time.time()),
                focus=P["focus"], safe=P["safe"])


if __name__ == "__main__":
    args = [a for a in sys.argv[1:] if not a.startswith("--")]
    only = [int(a.split("=")[1]) for a in sys.argv[1:] if a.startswith("--frames=")]
    UPTO = ([int(a.split("=")[1]) for a in sys.argv[1:] if a.startswith("--upto=")] or [0])[0]
    which = args or list(PROFILES)
    os.makedirs(OUT, exist_ok=True)
    if only:
        for nm in which:
            PROFILES[nm]["N"] = only[0]
    mpath = os.path.join(OUT, "manifest.json")
    man = json.load(open(mpath)) if os.path.exists(mpath) else {}
    for nm in which:
        r = render(PROFILES[nm], nm)
        if r:
            man[nm] = r
    if not only and not UPTO:
        json.dump(man, open(mpath, "w"), indent=2)
    print(json.dumps(man, indent=2))
