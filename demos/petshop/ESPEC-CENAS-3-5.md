# Especificação das cenas 3, 4 e 5 da Patinhas (para o HUNK produzir certo de primeira)

> **22/12/2026 — o plano mudou.** Os capítulos 3–5 agora recebem a **continuação do filme** (vídeo real na loja:
> ergue → pula → POUSA), e não mais 3 fotos paradas em estúdio creme. A especificação que vale está na seção
> **"FILME 3–5"** logo abaixo. O plano antigo das fotos (mais adiante) continua aceito pelo código, mas não é o que
> está sendo produzido.

## FILME 3–5 — o que precisa chegar (vale a partir de 22/12/2026)

**Um vídeo contínuo só**, do mesmo jeito do filme 1→2 aprovado para montagem (`filme-patinhas/`):

| Item | Exigência |
|---|---|
| Protagonista | o mesmo do filme 1→2: coleira de tricô colorida + medalha dourada; **só a borboleta** na ação (sem bola) |
| Lugar e câmera | a mesma loja, a mesma câmera vertical 9:16 e o mesmo tamanho de cachorro do filme 1→2 |
| Emenda | o **quadro 1 começa onde o filme 1→2 termina** (q072: cachorro sentado, olhando a borboleta, mesma posição e tamanho) |
| Quadros | **72 quadros, q001 … q072**, extraídos em **espaçamento igual**, 720 × 1280, WebP |
| Movimentos | **q001–q024 ergue** (de sentado a em pé, atento) · **q025–q048 pula** (impulso e voo) · **q049–q072 POUSA** (toca o chão, amortece e fica parado; os últimos ~8 quadros quase parados) |
| Enquadramento | o cachorro **inteiro dentro do quadro o tempo todo** (nada saindo pela borda), entre **15% e 85% da largura** |
| O pouso | de q049 a q072 o cachorro inteiro (patas incluídas) fica **entre 8% e 62% da altura** do quadro. Motivo: no capítulo 5 o fechamento ("Seu pet merece esse dia de beleza." + botão) sobe com um degradê creme e cobre o quadro de ~62% para baixo. No q072 do filme 1→2 ele está a ~47–82% da altura: a câmera pode recuar/subir **suavemente** durante o pulo para o pouso terminar mais alto |
| Fluidez | mesma régua de `auditoria-fluidez.json`: **nenhum passo > 2× a mediana**, **incluindo a emenda** q072 (1→2) → q001 (3–5) |
| Entrega | pasta **`filme-patinhas-3-5/`** na raiz do site, com `quadros/q001.webp … q072.webp` + `auditoria-fluidez.json` (mesmo formato do 1→2) |

**Peso:** pode vir pesado (o 1→2 veio com 6,8 MB). O site recomprime para 540 × 960, WebP q30 (o 1→2 ficou com 2,43 MB, dentro do teto de 2,5 MB da SKILL-04). Esse filme só começa a baixar quando o visitante chega perto do capítulo 3.

**Como liga no site (sem mexer em HTML nem em código):**
1. Recomprimir os 72 quadros para `demos/petshop/assets/filme-3-5/m/0001.webp … 0072.webp` (540 × 960, q30).
2. Em `demos/petshop/assets/filme-3-5/manifest.json`: `count` 72, `version` = data do dia e conferir `trechos` (`"3": [1, 24]`, `"4": [25, 48]`, `"5": [49, 72]`; se os movimentos caírem em outros quadros, só ajustar os números).
3. Pronto: cada capítulo ganha a sua pista de rolagem e toca o seu trecho; o filme apaga quando os cartões do capítulo sobem e volta no começo do capítulo seguinte; no capítulo 5 o cachorro pousado **fica até o fim**, acima do fechamento. Enquanto `count` = 0, os capítulos ficam exatamente como hoje.

Testado em 22/12/2026 só no navegador, com quadros de teste (o filme 1→2 de trás pra frente, nada gravado no site), a 390 × 844, rolagem lenta nas duas direções: cada capítulo toca só o seu trecho (1–24, 25–48, 49–72), maior salto 1 quadro, nenhum cartão sobre o filme, último quadro (72) na tela no fim, 0 erros. Com `count` = 0: página idêntica à anterior (mesma altura e mesmos prints em 390, 844 × 390 e 1440).

---

## (plano anterior, 21/12) — 3 fotos paradas
Data: 21/12/2026 · Para: HUNK (produção de arte) · Site: demo Patinhas & Cia (`demos/petshop/`).

O site já está pronto para receber estas cenas. Hoje os capítulos 3, 4 e 5 rodam sem foto (o visitante não vê placeholder nenhum). Quando os arquivos chegarem, **não há retrabalho de código**: é pôr os arquivos com o nome certo e trocar uma palavra no HTML (ver "Como entra no site", no fim).

---

## Regras que valem para as três cenas

**Personagem (continuidade com as cenas aprovadas).** É o **mesmo cachorro da âncora** (`protagonista-ancora.webp` = quadro 0001 do filme): pelagem caramelo, orelhas em pé, **medalha dourada em forma de patinha** na coleira de tricô bege. A **borboleta laranja** (a mesma da âncora e do pulo) aparece em todas as cenas. Mesmo tamanho de cachorro entre as cenas: ele não pode "crescer" ou "encolher" de uma cena para outra (foi o defeito do filme — ver `QA-FILME-REFERENCIA.md`).

**Luz e fundo.** A mesma linguagem da âncora: estúdio com fundo creme claro e luz macia. Os cenários (prateleira, carro, caminha) entram **sobre esse creme**, sem paredes escuras nem cores saturadas no fundo. As bordas da foto (as 3 laterais e o topo) precisam terminar em creme liso: o site mede a cor da borda da própria foto e pinta o resto da tela com ela, para não haver emenda.

**Nada de texto na imagem.** Sem letreiros, sem logomarcas, sem rótulos legíveis (embalagens com rótulo liso ou sem marca). Todo texto do site está no HTML.

**Dois arquivos por cena** (o mesmo momento, em dois enquadramentos):

| Arquivo | Dimensão | Formato | Peso máximo | Uso |
|---|---|---|---|---|
| `cena-N-…-m.webp` | **900 × 1600** (em pé, 9:16) | WebP, qualidade ~74 | **80 KB** | celular em pé (o principal) |
| `cena-N-…-d.webp` | **1600 × 900** (deitado, 16:9) | WebP, qualidade ~74 | **50 KB** | celular deitado e computador |

Referência de peso: as cenas aprovadas pesam 58 KB e 29 KB (em pé) e 23 KB e 14 KB (deitado). Soma das cenas 3 a 5: até 390 KB, bem dentro do orçamento de 2,5 MB por cena no celular.

### Onde o cachorro pode ficar — em pé (`-m`, 900 × 1600)

O site mostra a foto **inteira**, sem cortar, apoiada na parte de baixo da tela, entre o cabeçalho e a faixa do botão "Agendar banho" (medido a 390 × 844: a foto ocupa 390 × 693 px na tela). O que passa por cima dela:

- **Cenas 3 e 4:** a legenda da cena (uma frase curta, em itálico) sobe pela **faixa de baixo**, de ~67% a ~95% da altura da foto, e some antes de chegar ao cachorro. Depois os cartões sobem e a foto apaga antes de eles chegarem ao cachorro (isso o site já garante, medido).
- **Cena 5:** o fechamento (frase, título "Seu pet merece esse dia de beleza." e o botão) fica **por cima da metade de baixo** da foto, num degradê creme.

| Cena | Cachorro + borboleta inteiros dentro de (altura da foto, de cima para baixo) | Na largura | Parte de baixo da foto |
|---|---|---|---|
| 3 | **8% a 65%** | **15% a 85%** | 65%–100%: chão/creme calmo (a legenda passa ali) |
| 4 | **8% a 65%** | **15% a 85%** | 65%–100%: chão/creme calmo |
| 5 | **8% a 52%** | **15% a 85%** | 52%–100%: creme calmo e liso (o texto e o botão ficam ali) |

Em pixels do arquivo 900 × 1600: cenas 3 e 4 → cachorro entre y = 128 e y = 1040, x = 135 a 765; cena 5 → y = 128 a 832.
Tamanho do cachorro: parecido com o do pulo (`cena-2-caminho-m.webp`), cerca de **40% a 55% da altura da foto** nas cenas 3 e 4, e um pouco menor na 5 (deitado na caminha).

### Onde o cachorro pode ficar — deitado (`-d`, 1600 × 900)

O site encosta a foto **à direita** e esfuma o lado esquerdo (os primeiros 22% da foto viram creme), porque à esquerda ficam os textos.

| Regra | Valor |
|---|---|
| Cachorro + borboleta | entre **45% e 92% da largura** (x = 720 a 1470) e **10% a 88% da altura** (y = 90 a 790) |
| Faixa esquerda da foto (0–30%) | creme calmo, sem nada importante (some no esfumado) |
| Referência | no pulo (`cena-2-caminho-d.webp`) o cachorro está centrado em ~72% da largura |

---

## Cena 3 — a prateleira (capítulo "Ração e produtos")

- **Arquivos:** `cena-3-prateleira-m.webp` e `cena-3-prateleira-d.webp`
- **Legenda que já está no site:** "Ela pousou na prateleira. Ele ficou de olho."
- **O que a cena mostra:** a borboleta **pousada** numa prateleira baixa de produtos de pet shop (sacos de ração, frascos de xampu, petiscos — **sem marca, rótulos lisos**), e o cachorro **sentado no chão**, olhando para cima, para a borboleta, atento e curioso. Ele ainda não tomou banho (pelagem como na âncora).
- **Composição em pé:** prateleira no terço de cima/meio, de um lado; borboleta sobre ela; cachorro sentado embaixo, olhando para cima; tudo dentro de 8%–65% da altura.
- **Composição deitado:** prateleira e cachorro na metade direita; esquerda em creme.

## Cena 4 — a volta pra casa (capítulo "Clube")

- **Arquivos:** `cena-4-volta-m.webp` e `cena-4-volta-d.webp`
- **Legenda que já está no site:** "De volta pra casa, cheiroso — e a borboleta foi junto."
- **O que a cena mostra:** o cachorro **depois do banho** — pelagem fofa e brilhante, com um **lacinho** (o banho do site inclui "lacinho/gravata") — voltando para casa no **Táxi-Dog**: com a cabeça na janela de um carro claro, feliz, e a borboleta voando junto, do lado de fora. O carro aparece só em parte (a janela e um pedaço da porta), em tom claro, sobre o creme — sem logotipo, sem placa legível.
- **Composição em pé:** janela do carro no meio da foto; cabeça e patas da frente do cachorro para fora; borboleta acima, perto do focinho; tudo dentro de 8%–65%.
- **Composição deitado:** carro e cachorro na metade direita.

## Cena 5 — a caminha (fechamento)

- **Arquivos:** `cena-5-caminha-m.webp` e `cena-5-caminha-d.webp`
- **Legenda que já está no site:** "Fim do dia. Cheiroso, em casa, na caminha."
- **O que a cena mostra:** o cachorro **limpinho, enrolado na própria caminha** (caminha redonda, de tecido claro), olhos quase fechando, satisfeito; a **borboleta pousada na borda da caminha**, perto dele. Clima de fim de dia: a mesma luz macia, só um pouco mais quente.
- **Composição em pé:** caminha e cachorro no alto (8%–52% da altura); **a metade de baixo é creme liso** (é onde ficam o título e o botão "Agendar banho").
- **Composição deitado:** caminha na metade direita; esquerda em creme.

---

## Checagem antes de entregar (o HUNK confere)

- [ ] 6 arquivos, nomes exatos: `cena-3-prateleira-m/d`, `cena-4-volta-m/d`, `cena-5-caminha-m/d` (`.webp`)
- [ ] Dimensões exatas: 900 × 1600 e 1600 × 900
- [ ] Pesos: até 80 KB (em pé) e 50 KB (deitado)
- [ ] Mesmo cachorro da âncora (medalha de patinha dourada, coleira bege), mesmo tamanho entre as cenas
- [ ] Borboleta laranja presente nas três
- [ ] Cachorro e borboleta dentro das áreas da tabela (em pé e deitado)
- [ ] Bordas da foto em creme liso; nenhum texto, marca ou placa legível

## Como entra no site (lado do código — já pronto)

1. Copiar os 6 arquivos para `demos/petshop/assets/historia/`.
2. Em `demos/petshop/index.html`, nos capítulos que receberam arte, trocar `data-arte="pendente"` por `data-arte="pronta"` (o nome da cena já está em `data-cena`).
3. Pronto: o site monta a figura igual às cenas 1 e 2, mede o creme da borda, dá o respiro antes dos cartões e apaga a foto presa à rolagem. Testado em 21/12/2026 com uma imagem de teste: 0 erros, 0 cartão sobre a foto (rolagem lenta e rápida, ida e volta), cena 3 e 4 sozinhas na tela por ~300 px de rolagem a 390 × 844, cena 5 por todo o fechamento.
4. Enquanto um capítulo continuar `pendente`, nada muda para o visitante.
