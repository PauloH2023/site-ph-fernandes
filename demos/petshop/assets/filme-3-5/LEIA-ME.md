# Pacote filme-3-5-recorte-v2 — Patinhas jeito 2, LIMPEZA POR MODELO

Decisão do PH (22/12/2026, 19:59): tentar a **segmentação por modelo** antes de
considerar trocar o cachorro por um gato. Esta v2 substitui o método da v1
(subtração de placa, que bateu no teto porque o fundo gerado "respira").
**A v1 continua intacta** em `filme-3-5-recorte/` — nada foi apagado.

## O que tem aqui

- `m/` — 72 quadros **WebP com alfa, 540×960** (mobile), `0001.webp`–`0072.webp`.
- `d/` — 72 quadros **WebP com alfa, 720×1280** (desktop, resolução nativa da fonte).
- `manifest.json` — idêntico ao da v1: count 72 · pad 4 · ext webp ·
  **`"alpha": true`** · trechos **3 = [1,31] · 4 = [31,60] · 5 = [60,72]**.
- `folha-magenta.png` / `folha-xadrez.png` — folhas de contato do QA da v2.
- `folha-comparativa-v1-v2.png` — as duas folhas lado a lado (esq. v1, dir. v2).
- `metricas-recorte-v2.json` — QA comparativo completo + pesos + modelo por quadro.

## Como foi feito (método, sem maquiagem)

1. **Dois modelos por quadro** (rembg: `isnet-general-use` e `u2net`), com a
   máscara **guiada pela v1**: a v1 acertou a POSIÇÃO do cachorro (rastreamento);
   o modelo acerta o CONTORNO. Vence por quadro o modelo com maior recall do
   núcleo da v1 (u2net venceu na maioria; o isnet, sozinho, ignorou o cachorro
   em 9+ quadros e segmentou a caminha/prateleira — por isso a dupla checagem).
2. **Faixa de distância** ao núcleo (≤48 px) + fechamento/preenchimento: corta
   objeto colado que se estende pra longe do corpo.
3. **Borboleta** recuperada da v1 só com forma compacta plausível (confirmada
   visualmente em q053, na boca dele, e em q072, na borda da caminha).
4. **Sombra de contato**: reaproveitada da v1 só na faixa do chão sob o corpo,
   suavizada e com **cor neutra** (a da v1 tinha a cor do tapete da loja).
5. **Descontaminação de borda**: cor dos pixels semi-transparentes puxada pra
   cor do pelo opaco mais próximo (mata o vazamento da cor do fundo).
6. **Pós-limpeza**: componentes secundários sem forma de borboleta removidos;
   remapeamento de alfa que apaga a névoa semi-transparente entre as patas.

## QA comparativo v1 × v2 (medido, mesmo instrumento nas duas)

| Métrica | v1 (subtração) | v2 (modelo) |
|---|---|---|
| **Resíduo de cenário** (alfa fora do componente principal, média) | **14,6%** | **1,8%** |
| Piores quadros de resíduo | q068–q072: **55–57%** | q037: 6,6% (o pior) |
| **Halo** (método da v1: pixel semi com cor ≈ placa) | 31,7% | 31,1% |
| **Peso mobile `m/` (WebP q85)** | **4,18 MB** | **1,56 MB** ✅ |
| Peso desktop `d/` (q85) | 5,13 MB | 1,80 MB |
| Maior trecho mobile | 1,71 MB (cap. 3) | 0,75 MB (cap. 3) |

- **Peso resolvido sem trocar qualidade por peso:** o recorte limpo comprime
  muito melhor. Medido em 4 níveis — q85 = 1,56 MB · q75 = 1,34 MB ·
  q65 = 1,28 MB · q55 = 1,23 MB — e o zoom da borda do pelo q010 é visualmente
  igual nos quatro (a fonte já é suave por natureza). O pacote vai em **q85**,
  o mesmo padrão da v1, **dentro do teto de 2,5 MB com folga**.
- **Halo empatado no proxy — leitura honesta:** o instrumento mede "cor parecida
  com a loja", e o pelo creme do cachorro é naturalmente da cor da madeira das
  prateleiras, então ele pontua mesmo com a borda certa. Na folha sobre magenta
  e nos zooms, a borda da v2 não mostra a franja colorida da v1. Os piores
  quadros no proxy são os da travessia (q024, q046, q028, q029, q025, q041).

## O defeito que RESTA (nomeado, com quadros)

- **Beirada da caminha viajando colada no cachorro** em **q023–q030** e
  **q046–q051**: ele passa/deita colado na caminha, o tecido floral se
  re-renderiza a cada quadro e nenhum corte automático (paleta, placa, distância)
  separou essa beirada sem risco de cortar o pelo junto. É um fragmento pequeno
  embaixo/ao lado do corpo — **muito** menor que as faixas de cenário da v1, mas
  está lá. Some de vez só com limpeza manual quadro a quadro nesses ~14 quadros.
- **Pratinho colado na boca** em parte dos quadros de comer (q035–q046): ele está
  com a cabeça dentro do prato; um pedaço do prato vem junto no recorte. Na
  página, o pratinho dela fica na mesma posição, o que disfarça.
- **Caminha em q061–q072**: ele está deitado DENTRO dela; o pedaço da caminha
  sob o corpo vem no recorte (igual à v1, só que sem os fragmentos em volta).
  A caminha da página vai embaixo dele e cobre a emenda.
- Fiapos pequenos de prateleira aparecem na borda superior de alguns quadros
  (ex.: q001) — poucos pixels, visíveis só no zoom sobre fundo contrastante.

## Veredito (linguagem simples)

**A v2 chegou MUITO mais perto da referência do que a v1**: o cachorro está
limpo, inteiro e sozinho no quadro — sem faixa de loja, sem pedaço de piso,
sem fragmento voando — e o pacote mobile caiu de 4,18 MB pra **1,56 MB**,
dentro do orçamento. **Ainda não é o recorte cirúrgico da referência** por
causa da beirada da caminha nos ~14 quadros nomeados acima. A troca pelo gato
**não se justifica pelo recorte**: o que restou é defeito de interação com a
caminha (aconteceria com qualquer personagem gerado encostando nela), não do
cachorro. Próximo degrau possível, se o PH quiser: limpeza manual só dos
quadros q023–q030 e q046–q051.

## Interações (objetos são da PÁGINA, não do recorte) — igual à v1

| Objeto | Quadros | O que acontece |
|---|---|---|
| **Pratinho** (tigela vermelha) | **q031–q046** | Ele chega e fica com a cabeça nela |
| **Caminha** (floral) | **q060–q072** | q060 chega, **q061 entra nela**, deitado até o fim |
| **Borboleta** | camada do personagem | Incluída; confirmada em q053 e q072 |

## Onde colar (etapa separada — NÃO foi ligado ao site)

Mesma estrutura da v1: copiar o conteúdo para
**`demos/petshop/assets/filme-3-5-recorte/`** no repo site-ph-fernandes,
trocando os arquivos da v1 pelos desta v2 quando o PH mandar.

Trabalho e scripts: `~/workspace/marca-ph/patinhas-filme/_recorte-work/`
(recortar-v2.py, recortar-v2b.py, limpa-v2.py, fix-v2.py, fix-placa.py,
qa-v2.py, empacotar-v2.py; mestres em `v2-mestres/`; ambiente em `venv/`).
