"""Recorte por verde-chroma dos clipes do Patinhas (técnica do adendo de 26/12).

Pipeline (FFmpeg): chromakey + despill -> yuva444p -> borda recolhida 3px na resolução cheia
(mata a linha cinza que o despill deixa no pelo) -> recorte fixo do clipe inteiro -> 448px de largura
-> alfa limpo (abaixo de 6% vira 0, acima de 88% vira 255) -> quadros WebP COM ALFA.

Depois confere cada quadro (verde na borda, transparência fantasma, buraco no corpo, ilhas soltas,
cantos opacos) e soma o peso contra o orçamento de 2,5 MB do celular.

Uso:
  python tools/recorte_chroma.py CLIPE [CLIPE ...] --saida PASTA [--fps 12] [--qualidade 85]
         [--ffmpeg CAMINHO] [--cor 0x05A74C] [--seguir] [--sem-folha]

  --seguir: para clipe de câmera parada com o filhote atravessando o quadro — cada quadro sai
  centrado no corpo, com o chão fixo (o GSAP é quem anda com ele na tela).

  CLIPE pode ser vídeo (mp4/mov/webm) ou uma imagem parada (para teste).
  Sem --cor, a cor do fundo é medida nos cantos do 1º quadro.
"""
import argparse, json, os, shutil, subprocess, sys, tempfile
import numpy as np
from PIL import Image
from scipy import ndimage

LARGURA = 448
ORCAMENTO = 2.5 * 1024 * 1024


def achar_ffmpeg(dado):
    for c in [dado, shutil.which('ffmpeg')]:
        if c and os.path.exists(c):
            return c
    sys.exit('FFmpeg não encontrado: passe --ffmpeg CAMINHO')


def rodar(cmd):
    r = subprocess.run(cmd, capture_output=True, text=True)
    if r.returncode:
        sys.exit('FFmpeg falhou:\n' + r.stderr[-2000:])


def eh_imagem(p):
    return os.path.splitext(p)[1].lower() in ('.png', '.jpg', '.jpeg', '.webp')


def medir_cor(ff, clipe, tmp):
    p = os.path.join(tmp, 'q1.png')
    rodar([ff, '-hide_banner', '-loglevel', 'error', '-y', '-i', clipe, '-frames:v', '1', p])
    a = np.asarray(Image.open(p).convert('RGB')).astype(int)
    h, w, _ = a.shape
    k = max(8, min(h, w) // 40)
    cantos = np.concatenate([a[:k, :k], a[:k, -k:], a[-k:, :k], a[-k:, -k:]]).reshape(-1, 3)
    cor, desvio = np.median(cantos, 0).astype(int), cantos.std(0)
    if cor[1] < max(cor[0], cor[2]) + 40:
        sys.exit(f'O fundo medido nos cantos não é verde: RGB {tuple(cor)}')
    return '0x%02X%02X%02X' % tuple(cor), desvio.max()


def recortar(ff, clipe, pasta, cor, fps, tmp):
    """1ª passada: recorte com alfa na resolução cheia (PNG). Devolve a lista de quadros."""
    os.makedirs(pasta, exist_ok=True)
    filtro = (f'[0]chromakey={cor}:0.10:0.06,despill=type=green:mix=0.5:expand=0,format=yuva444p,split[c][m];'
              '[m]alphaextract,erosion,erosion,erosion,gblur=sigma=0.8[a];[c][a]alphamerge')
    if not eh_imagem(clipe) and fps:
        filtro += f',fps={fps}'
    rodar([ff, '-hide_banner', '-loglevel', 'error', '-y', '-i', clipe, '-filter_complex', filtro,
           os.path.join(pasta, 'c%04d.png')])
    return sorted(os.path.join(pasta, f) for f in os.listdir(pasta) if f.startswith('c'))


def tocam_a_borda(quadros, folga=2):
    """Quadros em que o filhote encosta na borda do vídeo (entrando ou saindo): sairiam com pedaço faltando."""
    fora = []
    for i, q in enumerate(quadros, 1):
        al = np.asarray(Image.open(q))[..., 3] > 16
        if al[:folga].any() or al[-folga:].any() or al[:, :folga].any() or al[:, -folga:].any():
            fora.append(i)
    return fora


def caixa_comum(quadros, margem=0.04):
    """Uma caixa fixa para o clipe inteiro (o personagem não 'pula' dentro do canvas)."""
    x0 = y0 = 10 ** 9; x1 = y1 = 0
    for q in quadros:
        al = np.asarray(Image.open(q))[..., 3]
        ys, xs = np.nonzero(al > 16)
        if len(xs):
            x0, y0, x1, y1 = min(x0, xs.min()), min(y0, ys.min()), max(x1, xs.max()), max(y1, ys.max())
    w, h = Image.open(quadros[0]).size
    mx, my = int((x1 - x0) * margem), int((y1 - y0) * margem)
    return max(0, x0 - mx), max(0, y0 - my), min(w, x1 + mx + 1), min(h, y1 + my + 1)


def caixas_seguindo(quadros, margem=0.06, suave=7):
    """Modo --seguir (clipe com câmera parada e o filhote atravessando o quadro): uma janela de tamanho
    fixo acompanha o corpo, centrada no centro de massa do alfa (estável: não oscila com as patas), com o
    chão na mesma altura em todos os quadros. Quem desloca o personagem na tela é o GSAP, não o quadro."""
    cx, larg, y0, y1 = [], 0, 10 ** 9, 0
    for q in quadros:
        al = np.asarray(Image.open(q))[..., 3] > 16
        ys, xs = np.nonzero(al)
        if not len(xs):
            cx.append(None); continue
        cx.append(xs.mean())
        larg = max(larg, xs.max() - xs.min())
        y0, y1 = min(y0, ys.min()), max(y1, ys.max())
    validos = [c for c in cx if c is not None]
    cx = [c if c is not None else validos[0] for c in cx]
    k = np.ones(suave) / suave
    liso = np.convolve(np.pad(cx, suave // 2, mode='edge'), k, mode='valid')
    w, h = Image.open(quadros[0]).size
    meia = int(larg * (1 + 2 * margem) / 2)
    my = int((y1 - y0) * margem)
    caixas = []
    for c in liso:
        x0 = int(round(c)) - meia
        caixas.append((x0, max(0, y0 - my), x0 + 2 * meia, min(h, y1 + my + 1)))
    return caixas  # pode passar da borda do quadro: a área de fora vira transparente


def exportar(quadros, caixa, saida, qualidade):
    """caixa: uma tupla (a mesma para todos) ou uma lista com uma caixa por quadro."""
    os.makedirs(saida, exist_ok=True)
    lista = []
    for i, q in enumerate(quadros, 1):
        cx = caixa[i - 1] if isinstance(caixa, list) else caixa
        im = Image.open(q).convert('RGBA').crop(cx)
        alt = round(im.height * LARGURA / im.width)
        # redução em alfa pré-multiplicado: a cor de fundo não vaza para a borda
        pm = np.asarray(im).astype(np.float32)
        pm[..., :3] *= pm[..., 3:4] / 255
        r = Image.fromarray(pm.astype(np.uint8)).resize((LARGURA, alt), Image.LANCZOS)
        a = np.asarray(r).astype(np.float32)
        al = a[..., 3:4]
        a[..., :3] = np.where(al > 0, a[..., :3] * 255 / np.maximum(al, 1), 0)
        al = a[..., 3]
        a[..., 3] = np.where(al < 16, 0, np.where(al > 224, 255, al))
        # miolo do corpo sempre opaco: o ruído da compressão do vídeo não vira ponto transparente que pisca
        miolo = ndimage.binary_erosion(ndimage.binary_fill_holes(a[..., 3] > 0), iterations=3)
        a[miolo, 3] = 255
        # pontinhos soltos (menos de 0,5% do corpo) saem; o corpo é o maior pedaço
        lab, n = ndimage.label(a[..., 3] > 0)
        if n > 1:
            tam = ndimage.sum(a[..., 3] > 0, lab, range(1, n + 1))
            for k, t in enumerate(tam, 1):
                if t < tam.max() * 0.005:
                    a[lab == k, 3] = 0
        a[a[..., 3] == 0, :3] = 0
        destino = os.path.join(saida, f'{i:04d}.webp')
        Image.fromarray(a.clip(0, 255).astype(np.uint8), 'RGBA').save(destino, 'WEBP', quality=qualidade, method=5)
        lista.append(destino)
    return lista


def conferir(arquivo):
    a = np.asarray(Image.open(arquivo).convert('RGBA')).astype(int)
    al = a[..., 3]
    borda = (al > 0) & (al < 255)
    verde = a[..., 1] - np.maximum(a[..., 0], a[..., 2])
    corpo = ndimage.binary_fill_holes(al > 0)
    miolo = ndimage.binary_erosion(corpo, iterations=3)
    lab, n = ndimage.label(al > 0)
    tam = ndimage.sum(al > 0, lab, range(1, n + 1)) if n else []
    return {
        'verde_na_borda': int((verde[borda] > 8).sum()),
        'fantasma': int(((al > 0) & (al < 16)).sum()),
        'buracos_no_corpo': int((miolo & (al < 200)).sum()),
        'ilhas_soltas': int(sum(1 for t in tam if t < max(tam) * 0.02)) if n else 0,
        'cantos_opacos': int(sum(al[y, x] > 0 for y, x in [(0, 0), (0, -1), (-1, 0), (-1, -1)])),
        'kb': round(os.path.getsize(arquivo) / 1024, 1),
    }


def folha(arquivos, destino, n=8):
    passo = max(1, len(arquivos) // n)
    sel = arquivos[::passo][:n]
    ims = [Image.open(f).convert('RGBA') for f in sel]
    w, h = ims[0].size
    s = Image.new('RGB', (w * len(ims), h * 2))
    for i, im in enumerate(ims):
        for j, c in enumerate([(246, 239, 228), (20, 24, 30)]):
            bg = Image.new('RGBA', im.size, c + (255,)); bg.alpha_composite(im)
            s.paste(bg.convert('RGB'), (i * w, j * h))
    s.save(destino)


def main():
    ap = argparse.ArgumentParser()
    ap.add_argument('clipes', nargs='+')
    ap.add_argument('--saida', required=True)
    ap.add_argument('--fps', type=int, default=12)
    ap.add_argument('--qualidade', type=int, default=85)
    ap.add_argument('--ffmpeg')
    ap.add_argument('--cor')
    ap.add_argument('--sem-folha', action='store_true')
    ap.add_argument('--seguir', action='store_true', help='janela que acompanha o filhote (câmera parada, ele atravessa o quadro)')
    o = ap.parse_args()
    ff = achar_ffmpeg(o.ffmpeg)
    relatorio, total = {}, 0
    with tempfile.TemporaryDirectory() as tmp:
        for k, clipe in enumerate(o.clipes, 1):
            nome = os.path.splitext(os.path.basename(clipe))[0]
            cor, desvio = (o.cor, None) if o.cor else medir_cor(ff, clipe, tmp)
            brutos = recortar(ff, clipe, os.path.join(tmp, f'b{k}'), cor, o.fps, tmp)
            cortados = tocam_a_borda(brutos)
            brutos = [q for i, q in enumerate(brutos, 1) if i not in cortados]
            if not brutos:
                sys.exit(f'{nome}: o filhote encosta na borda do vídeo em todos os quadros')
            caixa = caixas_seguindo(brutos) if o.seguir else caixa_comum(brutos)
            saida = os.path.join(o.saida, nome)
            arqs = exportar(brutos, caixa, saida, o.qualidade)
            checks = [conferir(a) for a in arqs]
            peso = sum(os.path.getsize(a) for a in arqs)
            total += peso
            ruins = [i + 1 for i, c in enumerate(checks)
                     if c['verde_na_borda'] > 20 or c['fantasma'] or c['buracos_no_corpo'] or c['ilhas_soltas'] or c['cantos_opacos']]
            relatorio[nome] = {'cor_do_fundo': cor, 'variacao_do_fundo': None if desvio is None else round(float(desvio), 2),
                               'quadros': len(arqs), 'descartados_por_tocar_a_borda': cortados, 'tamanho': list(Image.open(arqs[0]).size), 'caixa_no_original': 'segue o filhote' if o.seguir else list(map(int, caixa)),
                               'peso_mb': round(peso / 1048576, 3), 'quadros_com_problema': ruins,
                               'pior_verde_na_borda': max(c['verde_na_borda'] for c in checks)}
            if not o.sem_folha:
                folha(arqs, os.path.join(o.saida, f'folha-{nome}.png'))
    relatorio['_total'] = {'peso_mb': round(total / 1048576, 3), 'orcamento_mb': 2.5, 'cabe': total <= ORCAMENTO}
    with open(os.path.join(o.saida, 'relatorio-recorte.json'), 'w', encoding='utf-8') as f:
        json.dump(relatorio, f, ensure_ascii=False, indent=2)
    print(json.dumps(relatorio, ensure_ascii=False, indent=2))


if __name__ == '__main__':
    main()
