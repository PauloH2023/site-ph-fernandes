# Pacote filme-3-5 — Patinhas (capítulos 3, 4 e 5)

Fonte: **rodada 6** (`video6-filme-completo/patinhas-filme-batidas.mp4`) — o filme decidido.
Auditoria dele: fluidez **1,84×**, zero passos >2×, câmera travada. Batidas: pulo ✔ ·
pratinho ✔ · caminha/deita ✔ (o segundo pulo não aconteceu — virou caminhada; aceito assim).

**Resolução real da fonte (medida com ffprobe): 720×1280** (h264, 24 fps, 10,0 s).
Ou seja: a fonte é maior que o mobile (540×960), mas **não é Full HD** — o teto real de
qualidade deste filme é 720×1280, e nenhum quadro "maior" foi fabricado.

## O que tem aqui

- `m/` — **72 quadros** WebP **540×960** (mobile), nomes `0001.webp`–`0072.webp` (pad 4),
  extraídos nos mesmos instantes da auditoria (t = duração × (i+0,5)/72).
- `d/` — **72 quadros** WebP **720×1280** (desktop), mesmos nomes, **mesmos instantes**,
  extraídos na resolução nativa da fonte. Ganho real sobre o mobile: 1,33× em cada
  dimensão (720/540) = **+78% de pixels** por quadro — é o máximo que a fonte entrega.
- `manifest.json` — count 72 · pad 4 · ext webp · version **20261222** · mapa de trechos ·
  caminhos `"mobile": {"path": "m/"}` e `"desktop": {"path": "d/"}`.
- **Peso mobile: 2.350.670 bytes ≈ 2,35 MB** (teto da casa: 2,5 MB por cena ✔).
  Qualidade WebP 26: a q30 padrão estourou o teto (2,69 MB) neste filme, por ter mais
  detalhe de cenário; q26 é o ponto mais alto que cabe no orçamento.
- **Peso desktop: 4.841.028 bytes ≈ 4,84 MB** (orçamento desktop: ~5 MB ✔).
  Qualidade WebP 44: a q50 estourou (5,16 MB); q44 é o ponto mais alto dentro do orçamento.

## Frase de QA pro site

**O palco no PC não deve exibir o filme maior que a resolução real dos quadros
(720×1280)** — se a caixa do filme na tela passar de 720 px de largura (× o DPR do
aparelho), a imagem volta a esticar e a perder qualidade, mesmo com o conjunto `d/`.
No PC, o motor deve carregar a pasta `d/`; no celular, a pasta `m/`.

## Trechos por capítulo (quadros contados a partir de 1, como o motor espera)

| Capítulo | Trecho | O que mostra |
|---|---|---|
| 3 | **1–31** | Pulo com pouso (aéreo no q013, pouso limpo no q025) + caminhada até a tigela (q031 já está com a cabeça baixando nela) |
| 4 | **31–60** | Pratinho (q031–q046, cabeça na tigela) + caminhada pela loja (q047–q060) |
| 5 | **60–72** | Chegada à caminha (q060), entra nela (q061) e fica deitado até o fim (q067–q072, borboleta na borda) |

Fronteiras conferidas visualmente nos quadros do próprio pacote.

## Onde colar (janela do site, repo site-ph-fernandes)

Copiar o conteúdo desta pasta para **`demos/petshop/assets/filme-3-5/`**, ficando:

```
demos/petshop/assets/filme-3-5/manifest.json
demos/petshop/assets/filme-3-5/m/0001.webp … 0072.webp
demos/petshop/assets/filme-3-5/d/0001.webp … 0072.webp
```

É o mesmo padrão do `assets/filme-1-2/`: o motor lê o manifest, baixa os quadros da pasta
do caminho escolhido (`m/` no celular, `d/` no PC) e cada capítulo toca o seu trecho do
mapa `"trechos"` conforme a rolagem.
