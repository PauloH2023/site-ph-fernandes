"""Gera os quadros da Cena 1 (HERO) — placeholder cinematográfico.

Filme: retrato do PH em tela cheia -> poeira dourada converge para o centro
-> o monograma PH entrelaçado se forma traço a traço -> o retrato se apaga e
o monograma vira luz (passagem para a Cena 2).

Uso:  python tools/gen_hero.py           (gera desktop + mobile)
Saída: frames/hero/{desktop,mobile}/0001.webp ... + frames/hero/manifest.json

Para trocar por quadros reais, basta substituir as pastas e o manifest.json
(contagem, tamanho, foco). O código do site não muda.
"""
import json, math, os, sys
import numpy as np
from PIL import Image
from scipy.ndimage import gaussian_filter

ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "src")
OUT = os.path.join(ROOT, "frames", "hero")

NAVY = np.array([10, 22, 40], np.float32) / 255
DEEP = np.array([4, 10, 19], np.float32) / 255
GOLD = np.array([201, 162, 39], np.float32) / 255
GOLD_HI = np.array([255, 222, 140], np.float32) / 255

# LINHA DO TEMPO (20/12, decisão do PH: rosto livre durante o filme inteiro).
# O filme automático ASSENTA em T_DESCANSO (index.html: data-assenta) com o retrato inteiro e nada sobre o rosto.
# A passagem para o LYRA (rolagem) acontece depois: primeiro o retrato apaga (T_DARK); só então a poeira dourada
# pousa e o monograma se forma (T_MONO..T_MONO+T_MONO_SPAN+0.08) e vira luz. O último quadro é o mesmo de antes,
# então a emenda com o 1º quadro do LYRA não muda.
T_DESCANSO = 0.4348   # = quadro 31 de 70 no celular (cai num quadro inteiro: o site arredonda a posição em 1/4 de quadro)
T_DARK = (0.46, 0.64)
T_MONO, T_MONO_SPAN = 0.72, 0.16

PROFILES = {
    # foco = ponto da imagem mantido no recorte "cover" (x, y em 0..1)
    # safe = caixa do rosto (já com o zoom máximo): o site nunca a deixa sair da tela
    # retrato inteiro DENTRO do quadro (bordas esfumadas): respiro à direita em qualquer tela
    "desktop": dict(W=1600, H=900, N=120, q=30, focus=[0.5, 0.45], safe=[0.57, 0.15, 0.83, 0.73],
                    ph=1.02, pcx=0.70, pcy=0.47, mono_h=0.48, mono_c=(0.555, 0.5)),
    # celular em pé (15/12, veredito do PH): foto em largura TOTAL (sem esfumar as laterais, que apagava
    # os ombros) e um pouco mais alta, para aparecer inteira — cabeça, ombros e peito até a borda da foto
    "mobile": dict(W=960, H=1704, N=70, q=30, cap=36, focus=[0.5, 0.36], safe=[0.22, 0.10, 0.78, 0.56],
                   pw=1.0, pcx=0.5, pcy=0.36, mono_w=0.74, mono_c=(0.5, 0.38)),
}


def smooth(a, b, x):
    t = np.clip((x - a) / (b - a), 0, 1)
    return t * t * (3 - 2 * t)


def ease_io(x):
    x = np.clip(x, 0, 1)
    return np.where(x < .5, 4 * x ** 3, 1 - (-2 * x + 2) ** 3 / 2)


def load_rgb(path):
    return np.asarray(Image.open(path).convert("RGB"), np.float32) / 255


def build_plate(P):
    """Retrato composto sobre o fundo marinho, no tamanho do quadro."""
    W, H = P["W"], P["H"]
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    # fundo: marinho profundo com leve gradiente
    g = (yy / H)[..., None]
    plate = DEEP * (1 - g) + NAVY * 0.55 * g
    img = Image.open(os.path.join(SRC, "retrato-hero.webp")).convert("RGB")
    iw, ih = img.size
    if "pw" in P:   # mobile: largura fixa, menor que o quadro (bordas esfumadas)
        w = int(W * P["pw"]); h = int(ih * w / iw)
    else:           # desktop: altura do quadro, retrato à direita mas inteiro dentro dele
        h = int(H * P["ph"]); w = int(iw * h / ih)
    cx = W * P["pcx"]
    face_y = 0.40 * h
    x0 = int(round(cx - w / 2)); y0 = int(round(P["pcy"] * H - face_y))
    por = np.asarray(img.resize((w, h), Image.LANCZOS), np.float32) / 255
    # máscara de borda suave (só nas bordas que ficam dentro do quadro)
    m = np.ones((h, w), np.float32)
    fx = max(40, int(w * 0.30))
    ramp = np.linspace(0, 1, fx, dtype=np.float32) ** 1.6
    if x0 > 0:
        m[:, :fx] *= ramp[None, :]
    if x0 + w < W:
        m[:, -fx:] *= ramp[::-1][None, :]
    ft = max(40, int(h * 0.16))
    if y0 > 0:       # topo da foto dentro do quadro: esfuma (sem "retângulo colado")
        m[:ft, :] *= (np.linspace(0, 1, ft, dtype=np.float32) ** 1.4)[:, None]
    fy = max(40, int(h * 0.20))
    if y0 + h < H:   # base da foto dentro do quadro: some no marinho (onde fica o texto no celular)
        m[-fy:, :] *= (np.linspace(0, 1, fy, dtype=np.float32) ** 1.4)[::-1][:, None]
    # recorta na área do quadro
    sx0, sy0 = max(0, -x0), max(0, -y0)
    dx0, dy0 = max(0, x0), max(0, y0)
    cw = min(w - sx0, W - dx0); ch = min(h - sy0, H - dy0)
    reg = plate[dy0:dy0 + ch, dx0:dx0 + cw]
    mm = m[sy0:sy0 + ch, sx0:sx0 + cw, None]
    plate[dy0:dy0 + ch, dx0:dx0 + cw] = reg * (1 - mm) + por[sy0:sy0 + ch, sx0:sx0 + cw] * mm
    face = (cx, P["pcy"] * H)
    return plate, face


def build_mono(P):
    W, H = P["W"], P["H"]
    mono = Image.open(os.path.join(SRC, "monograma.png")).convert("RGBA")
    mh = int(H * P["mono_h"]) if W > H else int(W * P["mono_w"] * mono.size[1] / mono.size[0])
    mw = int(mono.size[0] * mh / mono.size[1])
    mono = mono.resize((mw, mh), Image.LANCZOS)
    arr = np.asarray(mono, np.float32) / 255
    cx, cy = P["mono_c"][0] * W, P["mono_c"][1] * H
    x0, y0 = int(cx - mw / 2), int(cy - mh / 2)
    rgb = np.zeros((H, W, 3), np.float32); a = np.zeros((H, W), np.float32)
    rgb[y0:y0 + mh, x0:x0 + mw] = arr[..., :3]
    a[y0:y0 + mh, x0:x0 + mw] = arr[..., 3]
    # chave de revelação: varredura SIMÉTRICA do alto para baixo, pelos dois lados ao mesmo tempo.
    # (A versão anterior girava como ponteiro de relógio: a frente e o ponto de partida eram retas
    # que cortavam o monograma ao meio durante a formação. Agora não há costura, e a frente é
    # orgânica: ruído largo com peso maior.)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    sym = np.abs(np.arctan2(xx - cx, -(yy - cy))) / math.pi          # 0 no alto, 1 embaixo, contínuo
    rng = np.random.default_rng(7)
    noise = gaussian_filter(rng.random((H, W)).astype(np.float32), 0.03 * min(W, H))
    noise = (noise - noise.min()) / (noise.max() - noise.min() + 1e-6)
    key = np.clip(sym * 0.62 + noise * 0.38, 0, 1)
    return rgb, a, key, (cx, cy)


def make_particles(P, a, key, n_mono, n_dust):
    W, H = P["W"], P["H"]
    rng = np.random.default_rng(11)
    ys, xs = np.nonzero(a > 0.55)
    idx = rng.choice(len(xs), n_mono, replace=len(xs) < n_mono)
    tx, ty = xs[idx].astype(np.float32), ys[idx].astype(np.float32)
    k = key[ys[idx], xs[idx]]
    # origem: espalhada, com viés para o lado iluminado (direita) no desktop
    if W > H:
        sx = np.clip(rng.normal(W * 0.62, W * 0.28, n_mono), -50, W + 50)
    else:
        sx = rng.uniform(-40, W + 40, n_mono)
    sy = rng.uniform(-40, H + 40, n_mono)
    land = T_MONO + T_MONO_SPAN * k + rng.uniform(-0.01, 0.01, n_mono)
    dur = rng.uniform(0.08, 0.10, n_mono)
    swirl = rng.uniform(-1, 1, n_mono) * min(W, H) * 0.18
    bright = rng.uniform(0.5, 1.0, n_mono)
    dust = dict(x=rng.uniform(0, W, n_dust), y=rng.uniform(0, H, n_dust),
                vx=rng.normal(0, W * 0.02, n_dust), vy=rng.uniform(-H * 0.10, -H * 0.02, n_dust),
                b=rng.uniform(0.15, 0.55, n_dust), ph=rng.uniform(0, 6.28, n_dust))
    return dict(tx=tx, ty=ty, sx=sx, sy=sy, land=land, dur=dur, swirl=swirl, b=bright), dust


def splat(buf, x, y, w):
    H, W = buf.shape
    xi = np.round(x).astype(int); yi = np.round(y).astype(int)
    ok = (xi >= 0) & (xi < W) & (yi >= 0) & (yi < H) & (w > 0.002)
    np.add.at(buf, (yi[ok], xi[ok]), w[ok])


def render(P, name):
    W, H, N = P["W"], P["H"], P["N"]
    out = os.path.join(OUT, name); os.makedirs(out, exist_ok=True)
    plate, face = build_plate(P)
    mrgb, ma, key, mc = build_mono(P)
    s = 1.0 if W > H else 0.75 * W / 720
    parts, dust = make_particles(P, ma, key, int(2600 * s), int(260 * s))
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    rr = np.sqrt(((xx - W / 2) / W) ** 2 + ((yy - H / 2) / H) ** 2)
    vign = (1 - smooth(0.35, 0.85, rr) * 0.55)[..., None]
    rc = np.sqrt(((xx - mc[0]) / max(W, H)) ** 2 + ((yy - mc[1]) / max(W, H)) ** 2)
    halo = np.exp(-(rc / 0.22) ** 2)[..., None]
    sizes = []
    for i in range(N):
        t = i / (N - 1)
        # 1) retrato: push-in lento + escurece para o marinho
        z = 1 + 0.04 * float(ease_io(t))   # zoom final contido: olhos sempre no quadro
        fx, fy = face
        cw, ch = W / z, H / z
        x0 = min(max(fx - (fx / W) * cw, 0), W - cw); y0 = min(max(fy - (fy / H) * ch, 0), H - ch)
        im = Image.fromarray((plate * 255).astype(np.uint8)).resize((W, H), Image.BICUBIC,
                                                                    box=(x0, y0, x0 + cw, y0 + ch))
        base = np.asarray(im, np.float32) / 255
        dark = float(smooth(T_DARK[0], T_DARK[1], t))
        base = base * (1 - 0.90 * dark) + NAVY * 0.35 * dark
        frame = base * vign
        # 2) halo de luz dourada no centro (cresce no final = passagem para "luz")
        hal = 0.05 * float(smooth(0.60, 0.80, t)) + 0.55 * float(smooth(0.86, 1.0, t))
        frame = frame + GOLD * halo * hal
        # 3) monograma revelado em varredura, sincronizado com as partículas
        rev = np.clip((t - (T_MONO + T_MONO_SPAN * key)) / 0.08, 0, 1) * ma   # transição macia
        glow_k = 0.35 * float(smooth(0.70, 0.88, t)) + 1.3 * float(smooth(0.88, 1.0, t))
        glow = gaussian_filter(rev, 10 * s) * 1.6
        frame = frame * (1 - rev[..., None]) + (mrgb * (1 + 0.6 * float(smooth(0.85, 1, t)))) * rev[..., None]
        frame = frame + GOLD_HI * glow[..., None] * glow_k
        # 4) partículas: poeira ambiente + ouro que converge para o traço
        pb = np.zeros((H, W), np.float32)
        tt = t * 3.0
        dxp = (dust["x"] + dust["vx"] * tt) % W; dyp = (dust["y"] + dust["vy"] * tt) % H
        dbr = dust["b"] * (0.6 + 0.4 * np.sin(dust["ph"] + t * 18)) * (1 - 0.6 * float(smooth(0.85, 1, t)))
        splat(pb, dxp, dyp, dbr)
        u = np.clip((t - (parts["land"] - parts["dur"])) / parts["dur"], 0, 1)
        e = ease_io(u)
        px = parts["sx"] + (parts["tx"] - parts["sx"]) * e
        py = parts["sy"] + (parts["ty"] - parts["sy"]) * e
        ang = np.arctan2(parts["ty"] - parts["sy"], parts["tx"] - parts["sx"]) + math.pi / 2
        sw = np.sin(math.pi * e) * parts["swirl"]
        px = px + np.cos(ang) * sw; py = py + np.sin(ang) * sw
        vis = np.clip((t - (parts["land"] - parts["dur"] - 0.06)) / 0.06, 0, 1)
        fade = 1 - 0.85 * np.clip((t - parts["land"]) / 0.10, 0, 1)
        splat(pb, px, py, parts["b"] * vis * fade * 1.4)
        core = gaussian_filter(pb, 0.8 * s + 0.3)
        wide = gaussian_filter(pb, 5 * s)
        frame = frame + GOLD_HI * (core * 2.2)[..., None] + GOLD * (wide * 9)[..., None]
        # tom final: filme marinho + leve granulação
        frame = np.clip(frame, 0, 1)
        rgb = (frame * 255 + np.random.default_rng(i).normal(0, 1.2, (H, W, 1))).clip(0, 255).astype(np.uint8)
        fn = os.path.join(out, f"{i + 1:04d}.webp")
        q = P["q"]
        while True:   # teto de 60 KB por quadro
            Image.fromarray(rgb).save(fn, "WEBP", quality=q, method=6)
            if os.path.getsize(fn) <= P.get("cap", 58) * 1024 or q <= 40:
                break
            q -= 6
        sizes.append(os.path.getsize(fn))
        if i % 20 == 0:
            print(name, i, f"{sizes[-1] // 1024}KB", flush=True)
    print(name, "media", sum(sizes) // len(sizes) // 1024, "KB  max", max(sizes) // 1024,
          "KB  total", sum(sizes) // 1024 // 1024, "MB")
    return dict(count=N, width=W, height=H, path=f"{name}/", pad=4, ext="webp", version=int(__import__("time").time()), focus=P["focus"], safe=P["safe"])


if __name__ == "__main__":
    which = sys.argv[1:] or list(PROFILES)
    mpath = os.path.join(OUT, "manifest.json")
    man = json.load(open(mpath)) if os.path.exists(mpath) else {}
    for name in which:
        man[name] = render(PROFILES[name], name)
    json.dump(man, open(mpath, "w"), indent=2)
    print(json.dumps(man, indent=2))
