# Don Cortez — a arte que falta (rodada de arte, 22/12/2026)

Hoje a cena da demo mostra **marcadores "PROVISÓRIO"** (salão em grade, cadeira desenhada, 5 ferramentas desenhadas).
A estrutura, os preços e os 15 botões de WhatsApp estão prontos e conferidos. Falta só a arte — e ela é decisão do PH.

## O que existe no PC
- `Downloads/salao-cena.webp` (1152 × 2048, 20/12): salão escuro com luz quente, **cadeira de couro café ("espresso")**
  sob a luminária e o letreiro "DON CORTEZ · BARBEARIA" na parede. É a única arte da casa encontrada.
- Nenhuma foto das 5 ferramentas e nenhuma cadeira recortada (fundo transparente).

Print comparativo (só no navegador, nada no ar): `qa-arte/barbearia-hoje-x-foto-390.webp` — HOJE (marcadores) × TESTE (a foto do salão ocupando a cena).

## Caminho A — a foto inteira vira a cena (mais rápido)
- A foto já tem a cadeira e o letreiro. Por isso a cadeira separada, o nome gigante vazado e as ferramentas da cena saem
  (senão aparecem duas cadeiras e dois "DON CORTEZ").
- Precisa chegar: **a versão deitada** da mesma foto (**1600 × 900**, cadeira e luminária na metade direita) — hoje só existe a em pé.
- Perde-se: a interação-assinatura "cada serviço acende a sua ferramenta" **na cena** (a ferramenta continua ao lado de cada serviço, na lista — e ali também precisa da arte das 5 ferramentas, ou elas saem da lista).
- Do lado do código: ~1 hora (trocar os arquivos, desligar 3 camadas, medir de novo a 390 px).

## Caminho B — o molde original "Pente Fino" (o que a estrutura espera)
Arquivos em `demos/barbearia/assets/cena/`, **mesmos nomes**, WebP:

| Arquivo | Tamanho | Fundo | Peso máx. | O que é |
|---|---|---|---|---|
| `salao-m.webp` | 900 × 1600 | opaco | 120 KB | salão escuro e quente, **sem a cadeira** e **sem letreiro** (o nome vazado é do site) |
| `salao-d.webp` | 1600 × 900 | opaco | 90 KB | o mesmo salão deitado |
| `cadeira.webp` | 700 × 900 | **transparente** | 80 KB | a cadeira de couro café ("espresso"), de frente, inteira, sem chão |
| `ferr-tesoura.webp` · `ferr-maquina.webp` · `ferr-navalha.webp` · `ferr-pinca.webp` · `ferr-toalha.webp` | 400 × 400 | **transparente** | 20 KB cada | cada ferramenta sozinha, latão/aço com luz quente, sem texto |

Do lado do código: só trocar os arquivos (o site já monta tudo); depois medir a 390 px.

## Decisão que o PH precisa tomar
1. A foto `salao-cena.webp` é a arte aprovada da casa?
2. Caminho **A** (foto inteira) ou **B** (molde com cadeira e ferramentas recortadas)?
3. Quem produz o que falta (versão deitada no A; salão vazio, cadeira recortada e 5 ferramentas no B)?
