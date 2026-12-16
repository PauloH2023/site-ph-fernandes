"""Gera os quadros da Cena 3 (NEXUS) — placeholder cinematográfico.

Filme (transformação contínua):
  orbe de luz (último quadro da Cena 2) -> a câmara escura do Nexus acende ao redor
  -> o orbe se expande no globo terrestre holográfico marinho+dourado, que gira
  -> arcos de dados saem de Natal -> a câmera mergulha no globo
  -> tudo vira marinho limpo (#0A1628), o fundo da Cena 4 (Serviços)

Fundo: fotos da câmara do commit fed5187 (assets/src/camara-*.webp).
Continentes: Natural Earth 110m (domínio público) em tools/data/.
Uso:  python tools/gen_nexus.py   [mobile|desktop]   [--frames=N teste]  [--upto=K]
"""
import json, math, os, sys
import numpy as np
from PIL import Image, ImageDraw
from scipy.ndimage import gaussian_filter

UPTO = 0
ROOT = os.path.dirname(os.path.dirname(os.path.abspath(__file__)))
SRC = os.path.join(ROOT, "assets", "src")
OUT = os.path.join(ROOT, "frames", "nexus")

NAVY = np.array([10, 22, 40], np.float32) / 255
GOLD = np.array([201, 162, 39], np.float32) / 255
GOLD_HI = np.array([255, 222, 140], np.float32) / 255
CYAN = np.array([90, 220, 255], np.float32) / 255

PROFILES = {
    "desktop": dict(W=1600, H=900, N=130, q=64, cap=42, blur=1.7, focus=[0.5, 0.42], photo="camara-orbe.webp", pan=0.0,
                    g_c=(0.5625, 0.41), R=0.15, from_c=(0.645, 0.49), base=(0.5, 0.86), hide_photo_globe=False),
    "mobile": dict(W=960, H=1704, N=60, q=60, cap=34, blur=2.3, focus=[0.5, 0.45], photo="camara-globo.webp", pan=0.5,
                   g_c=(0.5, 0.468), R=0.118, from_c=(0.5, 0.385), base=(0.5, 0.71), hide_photo_globe=True,
                   lit_end=0.26),   # celular (60 quadros): a câmara acende em ~15 quadros (com 0.15 eram 8 e "estalava")
}
# R: raio do globo em fração de max(W, H)

CITIES = {  # (lon, lat)
    "Natal": (-35.2, -5.8), "São Paulo": (-46.6, -23.5), "Lisboa": (-9.1, 38.7), "Nova York": (-74.0, 40.7),
    "Londres": (-0.1, 51.5), "Cidade do Cabo": (18.4, -33.9), "Tóquio": (139.7, 35.7), "Dubai": (55.3, 25.2),
    "Cidade do México": (-99.1, 19.4), "Sydney": (151.2, -33.9),
}
ARCS = ["Lisboa", "Nova York", "São Paulo", "Londres", "Cidade do Cabo", "Dubai", "Cidade do México", "Tóquio", "Sydney"]


def smooth(a, b, x):
    t = min(max((x - a) / (b - a), 0.0), 1.0)
    return t * t * (3 - 2 * t)

def ease_io(x):
    x = min(max(x, 0.0), 1.0)
    return 4 * x ** 3 if x < .5 else 1 - (-2 * x + 2) ** 3 / 2

def lerp(a, b, t):
    return a + (b - a) * t


def land_mask(w=2048, h=1024):
    d = json.load(open(os.path.join(ROOT, "tools", "data", "ne_110m_land.geojson"), encoding="utf-8"))
    im = Image.new("L", (w, h), 0); dr = ImageDraw.Draw(im)
    def ring(coords):
        return [((lon + 180) / 360 * w, (90 - lat) / 180 * h) for lon, lat in coords]
    for f in d["features"]:
        g = f["geometry"]
        polys = [g["coordinates"]] if g["type"] == "Polygon" else g["coordinates"]
        for poly in polys:
            dr.polygon(ring(poly[0]), fill=255)
            for hole in poly[1:]:
                dr.polygon(ring(hole), fill=0)
    return np.asarray(im, np.float32) / 255


LAND = None

def rot_mats(lon0, tilt):
    """view <- globo: gira em torno do eixo polar (lon0) e inclina (tilt)"""
    a, b = math.radians(lon0), math.radians(tilt)
    Ry = np.array([[math.cos(a), 0, -math.sin(a)], [0, 1, 0], [math.sin(a), 0, math.cos(a)]])
    Rx = np.array([[1, 0, 0], [0, math.cos(b), -math.sin(b)], [0, math.sin(b), math.cos(b)]])
    return Rx @ Ry

def ll2xyz(lon, lat):
    lo, la = np.radians(lon), np.radians(lat)
    return np.stack([np.cos(la) * np.sin(lo), np.sin(la), np.cos(la) * np.cos(lo)], -1)


def globe(W, H, cx, cy, R, lon0, grid_k, land_k, arc_k, pulse, seed=1):
    """camada aditiva (H,W,3) + opacidade do corpo (H,W) do globo holográfico"""
    pad = 1.45
    x0, x1 = int(max(0, cx - pad * R)), int(min(W, cx + pad * R + 1))
    y0, y1 = int(max(0, cy - pad * R)), int(min(H, cy + pad * R + 1))
    add = np.zeros((H, W, 3), np.float32); body = np.zeros((H, W), np.float32)
    if x1 <= x0 or y1 <= y0 or R < 1:
        return add, body
    ss = 2 if R < 260 else 1
    ys = (np.arange(y0 * ss, y1 * ss) + 0.5) / ss; xs = (np.arange(x0 * ss, x1 * ss) + 0.5) / ss
    X = (xs[None, :] - cx) / R; Y = -(ys[:, None] - cy) / R
    X, Y = np.broadcast_to(X, (len(ys), len(xs))), np.broadcast_to(Y, (len(ys), len(xs)))
    r2 = X * X + Y * Y; r = np.sqrt(r2); inside = r2 < 1
    M = rot_mats(lon0, -18).T  # view -> globo
    out = np.zeros(X.shape + (3,), np.float32)
    bod = np.zeros(X.shape, np.float32)
    for side in (1, -1):
        Z = side * np.sqrt(np.clip(1 - r2, 0, 1))
        P = np.stack([X, Y, Z], -1) @ M.T
        lat = np.degrees(np.arcsin(np.clip(P[..., 1], -1, 1))); lon = np.degrees(np.arctan2(P[..., 0], P[..., 2]))
        coslat = np.cos(np.radians(lat))
        # grade (meridianos/paralelos a cada 15°), revelada do equador para os polos
        dm = np.abs(((lon / 15) + 0.5) % 1 - 0.5) * 15 * coslat
        dp = np.abs(((lat / 15) + 0.5) % 1 - 0.5) * 15
        wl = 0.35 * 160 / max(R, 60)
        lines = np.maximum(np.exp(-(dm / wl) ** 2), np.exp(-(dp / wl) ** 2))
        reveal = np.clip((grid_k * 100 - np.abs(lat)) / 12, 0, 1)
        g = lines * reveal * inside
        if side == 1:
            # continentes em pontos dourados
            step = 1.7
            li = np.round(lat / step); clat = li * step
            lstep = step / np.maximum(np.cos(np.radians(clat)), 0.15)
            lj = np.round(lon / lstep); clon = lj * lstep
            dd = np.sqrt(((lon - clon) * coslat) ** 2 + (lat - clat) ** 2)
            dot = np.exp(-(dd / 0.48) ** 2)
            u = ((clon + 180) % 360) / 360 * (LAND.shape[1] - 1); v = (90 - clat) / 180 * (LAND.shape[0] - 1)
            land = LAND[np.clip(v.astype(int), 0, LAND.shape[0] - 1), np.clip(u.astype(int), 0, LAND.shape[1] - 1)]
            h = (np.sin(li * 12.9898 + lj * 78.233) * 43758.5453) % 1.0
            on = np.clip((land_k * 1.15 - h) / 0.15, 0, 1)
            facing = np.clip(Z, 0, 1)
            dots = dot * land * on * inside * (0.35 + 0.65 * facing)
            limb = np.clip(1 - Z, 0, 1) ** 5 * inside
            shade = 0.25 + 0.75 * facing ** 0.8          # luz lateral: relevo de esfera
            out += GOLD_HI * (dots * 1.15 * shade)[..., None] + GOLD * (g * 0.32 * (0.3 + 0.7 * facing))[..., None]
            out += GOLD * (limb * 0.16 * grid_k)[..., None]
            bod = np.maximum(bod, inside * 0.86 * smooth(0.0, 0.5, grid_k))   # corpo escuro: a esfera se lê
        else:
            out += GOLD * (g * 0.16)[..., None]   # grade do hemisfério de trás, transparente
    # halo externo: dourado + ciano discreto (~10%)
    halo = np.exp(-((r - 1) / 0.022) ** 2)
    halo2 = np.exp(-np.clip(r - 1, 0, None) / 0.18) * (r >= 1)
    out += (GOLD_HI * (halo * 0.22)[..., None] + GOLD * (halo2 * 0.08)[..., None] + CYAN * (halo2 * 0.05)[..., None]) * smooth(0, 0.6, grid_k)
    # arcos de dados a partir de Natal
    if arc_k > 0:
        acc = np.zeros(X.shape, np.float32)
        Mv = rot_mats(lon0, -18)
        a0 = ll2xyz(*CITIES["Natal"])
        n = len(ARCS)
        for k, name in enumerate(ARCS):
            p = np.clip(arc_k * (n + 2) / 3 - k / 3, 0, 1)
            if p <= 0:
                continue
            b = ll2xyz(*CITIES[name])
            om = math.acos(np.clip(np.dot(a0, b), -1, 1))
            ts = np.linspace(0, p, max(8, int(260 * p)))
            pts = (np.sin((1 - ts) * om)[:, None] * a0 + np.sin(ts * om)[:, None] * b) / math.sin(om)
            hgt = 1 + 0.16 * om * np.sin(np.pi * ts)
            pts = pts * hgt[:, None]
            V = pts @ Mv.T
            vis = (V[:, 2] > -0.05) | (V[:, 0] ** 2 + V[:, 1] ** 2 > 1.0)
            px = (cx + V[:, 0] * R - x0) * ss; py = (cy - V[:, 1] * R - y0) * ss
            ok = vis & (px >= 0) & (px < acc.shape[1]) & (py >= 0) & (py < acc.shape[0])
            np.add.at(acc, (py[ok].astype(int), px[ok].astype(int)), 0.9)
            # cabeça do arco brilhante
            if 0 < p < 1 and ok[-1]:
                acc[int(py[-1]), int(px[-1])] += 6
        acc = gaussian_filter(acc, 0.8 * ss) * 1.8 + gaussian_filter(acc, 4 * ss) * 1.4
        out += GOLD_HI * acc[..., None]
    # Natal: ponto pulsante
    nv = ll2xyz(*CITIES["Natal"]) @ rot_mats(lon0, -18).T
    if nv[2] > 0 and land_k > 0.2:
        px, py = cx + nv[0] * R, cy - nv[1] * R
        dd = np.sqrt((xs[None, :] - px) ** 2 + (ys[:, None] - py) ** 2)
        out += GOLD_HI * (np.exp(-(dd / 3.2) ** 2) * 1.6 + np.exp(-(dd / (10 + 14 * pulse)) ** 2) * 0.5 * (1 - pulse))[..., None] * smooth(0.2, 0.5, land_k)
    if ss > 1:
        out = out.reshape(out.shape[0] // ss, ss, out.shape[1] // ss, ss, 3).mean((1, 3)) if out.shape[0] % ss == 0 and out.shape[1] % ss == 0 else \
            np.asarray(Image.fromarray(np.clip(out * 80, 0, 255).astype(np.uint8)).resize((x1 - x0, y1 - y0), Image.BOX), np.float32) / 80
        bod = bod.reshape(bod.shape[0] // ss, ss, bod.shape[1] // ss, ss).mean((1, 3))
    add[y0:y1, x0:x1] = out[: y1 - y0, : x1 - x0]; body[y0:y1, x0:x1] = bod[: y1 - y0, : x1 - x0]
    return add, body


def render(P, name):
    global LAND
    if LAND is None:
        LAND = land_mask()
    W, H, N = P["W"], P["H"], P["N"]
    out = os.path.join(OUT, name); os.makedirs(out, exist_ok=True)
    lyra = os.path.join(ROOT, "frames", "lyra", name)
    last = sorted(f for f in os.listdir(lyra) if f.endswith(".webp"))[-1]
    L0 = np.asarray(Image.open(os.path.join(lyra, last)).convert("RGB").resize((W, H)), np.float32) / 255
    # foto da câmara em cover, com margem para o zoom
    ph = Image.open(os.path.join(SRC, P["photo"])).convert("RGB")
    iw, ih = ph.size; sc = max(W / iw, H / ih)
    ph = ph.resize((int(iw * sc + .5), int(ih * sc + .5)), Image.LANCZOS)
    ox, oy = int((ph.size[0] - W) * P["pan"]), (ph.size[1] - H) // 2   # pan: desloca o orbe para a direita do título
    photo = np.asarray(ph.crop((ox, oy, ox + W, oy + H)), np.float32) / 255
    bl = P.get("blur", 1.6)
    photo = gaussian_filter(photo, (bl, bl, 0))   # profundidade de campo: o globo é o foco (e cabe no orçamento de bytes)
    gcx, gcy = P["g_c"][0] * W, P["g_c"][1] * H
    R0 = P["R"] * max(W, H)
    yy, xx = np.mgrid[0:H, 0:W].astype(np.float32)
    if P["hide_photo_globe"]:  # apaga o globo parado da foto (o nosso gira no lugar)
        d = np.sqrt((xx - gcx) ** 2 + (yy - gcy) ** 2) / (R0 * 1.12)
        photo = photo * (1 - 0.92 * np.exp(-d ** 6))[..., None]
    photo_img = Image.fromarray((photo * 255).astype(np.uint8))
    fcx, fcy = P["from_c"][0] * W, P["from_c"][1] * H
    rng = np.random.default_rng(9); npart = 500 if W > H else 360
    parts = dict(x=rng.normal(0, 0.05, npart), ph=rng.uniform(0, 1, npart), sp=rng.uniform(0.6, 1.4, npart), b=rng.uniform(0.3, 1, npart))
    bx, by = P["base"][0] * W, P["base"][1] * H
    sizes = []
    for i in range(N):
        if UPTO and i >= UPTO:
            continue
        t = i / (N - 1)
        if i == N - 1:   # último quadro: marinho puro = fundo da Cena 4
            Image.fromarray((np.ones((H, W, 3)) * NAVY * 255).round().astype(np.uint8)).save(
                os.path.join(out, f"{i + 1:04d}.webp"), "WEBP", quality=P["q"], method=6)
            sizes.append(os.path.getsize(os.path.join(out, f"{i + 1:04d}.webp"))); continue
        # câmera: recua revelando a câmara, aproxima devagar, mergulha no globo
        z = lerp(1.28, 1.0, ease_io(smooth(0.0, 0.24, t))) * lerp(1.0, 1.14, ease_io(smooth(0.24, 0.80, t))) \
            * lerp(1.0, 5.2, smooth(0.80, 1.0, t) ** 2.2)
        cw, ch = W / z, H / z
        bx0 = gcx - (gcx / W) * cw; by0 = gcy - (gcy / H) * ch
        bg = np.asarray(photo_img.resize((W, H), Image.BICUBIC, box=(bx0, by0, bx0 + cw, by0 + ch)), np.float32) / 255
        lit = smooth(0.01, P.get("lit_end", 0.15), t)
        bg = bg * (0.08 + 0.92 * lit) * (1 - 0.35 * (1 - lit))
        # globo
        R = R0 * z
        lon0 = lerp(48, -150, t)          # gira: começa sobre o Brasil/Atlântico
        grid_k = smooth(0.08, 0.24, t); land_k = smooth(0.12, 0.34, t); arc_k = smooth(0.30, 0.76, t)
        pulse = (t * 9) % 1
        frame = bg
        if grid_k > 0:
            add, body = globe(W, H, gcx, gcy, R, lon0, grid_k, land_k, arc_k, pulse)
            frame = frame * (1 - body[..., None]) + NAVY * 0.6 * body[..., None] + add
            bloom = gaussian_filter(add.mean(2), 10 * (W / 1600) + 3)
            frame = frame + GOLD_HI * (bloom * 0.30)[..., None]
        # partículas subindo da plataforma para o globo
        pk = smooth(0.02, 0.10, t) * (1 - smooth(0.50, 0.70, t))
        if pk > 0:
            pb = np.zeros((H, W), np.float32)
            u = (parts["ph"] + t * 2.2 * parts["sp"]) % 1.0
            sx = gcx + (bx - gcx) * 0 + parts["x"] * W * (1 - u) * 0.6
            pxs = (sx - gcx) * z + gcx; sy = lerp(by, gcy, u); pys = (sy - gcy) * z + gcy
            ok = (pxs >= 0) & (pxs < W) & (pys >= 0) & (pys < H)
            np.add.at(pb, (pys[ok].astype(int), pxs[ok].astype(int)), parts["b"][ok] * np.sin(np.pi * u[ok]))
            frame = frame + GOLD_HI * (gaussian_filter(pb, 1.0) * 2.0 * pk)[..., None]
        # orbe da Cena 2: atravessa até o centro do globo e se expande nele
        mv = ease_io(smooth(0.01, 0.12, t))
        ocx, ocy = lerp(fcx, gcx, mv), lerp(fcy, gcy, mv)
        orb_k = 1 - smooth(0.13, 0.24, t)
        if orb_k > 0:
            r = lerp(0.09 * min(W, H), R * 0.9, ease_io(smooth(0.06, 0.18, t)))
            dd = np.sqrt((xx - ocx) ** 2 + (yy - ocy) ** 2) / r
            core = np.exp(-dd ** 2 * 2.2); halo = np.exp(-dd ** 2 * 0.25); cy_ = np.exp(-((dd - 1.6) / 0.5) ** 2)
            frame = frame + (GOLD_HI * (core * 1.0)[..., None] + GOLD * (halo * 0.25)[..., None] + CYAN * (cy_ * 0.06)[..., None]) * orb_k
        # entrada: começa idêntico ao último quadro da Cena 2
        a = smooth(0.0, 0.04, t)
        frame = L0 * (1 - a) + frame * a
        # saída: marinho limpo
        frame = frame * (1 - smooth(0.84, 0.985, t)) + NAVY * smooth(0.84, 0.985, t)
        frame = np.clip(frame, 0, 1)
        noise = np.random.default_rng(i).normal(0, 1.2 * (1 - smooth(0.9, 0.98, t)), (H, W, 1))
        rgb = (frame * 255 + noise).clip(0, 255).astype(np.uint8)
        fn = os.path.join(out, f"{i + 1:04d}.webp")
        q = P["q"]
        while True:   # teto de 60 KB por quadro
            Image.fromarray(rgb).save(fn, "WEBP", quality=q, method=6)
            if os.path.getsize(fn) <= P.get("cap", 58) * 1024 or q <= 30:
                break
            q -= 6
        sizes.append(os.path.getsize(fn))
        if i % 10 == 0:
            print(name, i, f"{sizes[-1] // 1024}KB", flush=True)
    if UPTO:
        return None
    print(name, "media", sum(sizes) // len(sizes) // 1024, "KB  max", max(sizes) // 1024,
          "KB  total", sum(sizes) // 1024 // 1024, "MB")
    return dict(count=N, width=W, height=H, path=f"{name}/", pad=4, ext="webp", version=int(__import__("time").time()), focus=P["focus"])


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
