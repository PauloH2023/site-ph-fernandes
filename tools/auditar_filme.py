# Auditoria do filme 1→2: diferença entre quadros consecutivos + caixa do cachorro por quadro.
# uso: python -I auditoria.py <pasta_quadros> <saida_json> <saida_folha.webp>
import sys, json, os
import numpy as np
from PIL import Image, ImageDraw, ImageFilter
from scipy import ndimage

pasta, saida, folha = sys.argv[1], sys.argv[2], sys.argv[3]
fs = sorted(f for f in os.listdir(pasta) if f.endswith('.webp'))
dados, prev = [], None
for k, f in enumerate(fs):
    im = Image.open(os.path.join(pasta, f)).convert('RGB')
    W, H = im.size
    a = np.asarray(im, dtype=np.int16)
    # fundo: mediana da moldura (bordas de 12 px), em vez de um pixel só
    borda = np.concatenate([a[:12].reshape(-1, 3), a[-12:].reshape(-1, 3), a[:, :12].reshape(-1, 3), a[:, -12:].reshape(-1, 3)])
    fundo = np.median(borda, axis=0)
    dist = np.abs(a - fundo).sum(axis=2)
    masc = dist > 90
    masc = ndimage.binary_opening(masc, iterations=2)
    rot, n = ndimage.label(masc)
    caixa = borbo = None
    if n:
        tam = ndimage.sum(masc, rot, range(1, n + 1))
        cao = int(np.argmax(tam)) + 1                                   # maior mancha = cachorro (+ sombra colada)
        ys, xs = np.where(rot == cao)
        # sombra no chão é baixa e clara: corta linhas de baixo com pouca massa
        linhas = np.bincount(ys, minlength=H)
        ult = ys.max()
        while ult > ys.min() and linhas[ult] < 0.06 * (xs.max() - xs.min() + 1):
            ult -= 1
        sel = ys <= ult
        x0, x1, y0, y1 = int(xs[sel].min()), int(xs[sel].max()), int(ys[sel].min()), int(ult)
        caixa = dict(x=x0, y=y0, w=x1 - x0 + 1, h=y1 - y0 + 1, area=int(sel.sum()))
        # borboleta: segunda maior mancha acima do cachorro, pequena
        outras = [(tam[i], i + 1) for i in range(n) if i + 1 != cao and 300 < tam[i] < 0.05 * W * H]
        if outras:
            _, bi = max(outras)
            by, bx = np.where(rot == bi)
            borbo = dict(x=int(bx.mean()), y=int(by.mean()))
    peq = np.asarray(im.resize((180, 320)), dtype=np.float32)
    cinza = peq.mean(axis=2)
    d = None if prev is None else dict(
        dif=round(float(np.abs(cinza - prev[0]).mean()), 2),
        cor=[round(float(x), 1) for x in (peq.reshape(-1, 3).mean(0) - prev[1].reshape(-1, 3).mean(0))])
    prev = (cinza, peq)
    dados.append(dict(q=k + 1, arq=f, caixa=caixa, borboleta=borbo, fundo=[int(x) for x in fundo], **({'vs_anterior': d} if d else {})))
json.dump(dados, open(saida, 'w', encoding='utf-8'), ensure_ascii=False, indent=0)

# folha de contato: 72 quadros, 12 por linha, número e caixa do cachorro desenhados
cw, ch = 120, 213
sh = Image.new('RGB', (cw * 12, ch * 6), 'white')
for k, f in enumerate(fs):
    im = Image.open(os.path.join(pasta, f)).convert('RGB').resize((cw, ch))
    dr = ImageDraw.Draw(im)
    c = dados[k]['caixa']
    if c:
        s = cw / 720
        dr.rectangle([c['x'] * s, c['y'] * s, (c['x'] + c['w']) * s, (c['y'] + c['h']) * s], outline=(0, 150, 255))
    dr.rectangle([0, 0, 26, 13], fill='white'); dr.text((2, 1), str(k + 1), fill='black')
    sh.paste(im, ((k % 12) * cw, (k // 12) * ch))
sh.save(folha, quality=70)
print(len(fs), 'quadros')
