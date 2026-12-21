# Relatório da maratona do FILME 1→2 (Patinhas) — 21/12/2026

Branch `reconstrucao` · main **intocada** (continua em `79d0842`) · nada publicado além da prévia · nada enviado a ninguém.
As mudanças guardadas do site (`js/site.js`, `assets/icon-48.png`, `assets/posters/`) seguem fora dos commits, como combinado. As 8 cópias do zip continuam em Downloads.

**Sobre o filme:** o PH reprovou o filme na prévia ("não tá nada igual, melhora de uns 20%"). Este relatório **não dá % de aprovação do filme** — quem aprova é o PH, no iPhone, depois que o HUNK corrigir a arte. O que está abaixo é o que ficou medido, suave e pronto para receber os quadros corrigidos sem retrabalho.

## Prévia (só leitura, protegida)
https://site-ph-fernandes-mfjacnysa-paulofjsan-9223.vercel.app/demos/petshop/?_vercel_share=GKt3iNCmZhuzHm2k5rxxjFKi2q2iG2EE
(abre sem login; aberto e testado num navegador limpo; vale até 22/12/2026 às 8h59. Se a Vercel derrubar antes, pedir um link novo.)

## Resumo por parte

| Parte | Feito | % | Commit |
|---|---|---|---|
| 0 — Verificar | git, manifest (72 / 20261221), 72 quadros e as 8 cópias do zip conferidos. Nada refeito. | 100% | — |
| 1 — Lições na biblioteca | 3 lições nas fichas 02, 04 e 32 do pacote animacao-cinematografica-web | 90% | biblioteca `ff3e8e9` |
| 2 — Auditoria contra a referência | `demos/petshop/QA-FILME-REFERENCIA.md` + folha de contato + régua reproduzível | 100% | `c5cd4ec` |
| 3 — Reprodução suave | janela adiantada, fila curta de decodificação, véu preso à rolagem | 100% do código | `84b5050` |
| 4 — Capítulos 3–5 prontos pra arte | estrutura "pendente/pronta" + `demos/petshop/ESPEC-CENAS-3-5.md` | 100% da estrutura | `502c52b` |
| 5 — Fechamento | QA da página inteira, prévia nova verificada, este relatório | 100% | este commit |

## Parte 1 — Lições na biblioteca (90%)
- Registradas na branch `licoes/filme-patinhas-2026-12-21` da PH-AI-SKILLS-LIBRARY (commit `ff3e8e9`, já no GitHub):
  - **SKILL-02:** a variação "o cachorro inteiro na tela", com a sobra preenchida pela borda do próprio quadro reduzida a 16 tons e esticada.
  - **SKILL-04:** baixar 6 quadros por vez, do esboço ao detalhe (17,9 s → 5,3 s no 4G).
  - **SKILL-32:** conferir os ~60 quadros por segundo antes de medir (uma aba em segundo plano roda a ~2 e simula travamento).
- **Falta (10%):** o pull request para a main da biblioteca. A integração do GitHub recusou criar o PR (403, sem permissão). O PH abre em um clique: https://github.com/PauloH2023/PH-AI-SKILLS-LIBRARY/pull/new/licoes/filme-patinhas-2026-12-21

## Parte 2 — Auditoria do filme (o mapa do HUNK)
- Medidos os 72 quadros: diferença de imagem entre vizinhos, mudança de tom e caixa do cachorro (topo, altura, faixa horizontal).
- Limiar: o dobro da mudança típica entre vizinhos (mediana 3,92 → limiar 7,8), altura mudando mais de 10%, cabeça andando mais de 40 px ou tom mudando mais de 4.
- **24 saltos acima do limiar. 8 são graves:** 11→12, 19→20, 24→25, 48→49, 55→56, 56→57, 59→60 e **63→64**, o pior: o cachorro encolhe **36%** e o topo da cabeça desce 270 px num quadro só.
- Os 4 saltos que já conhecíamos foram confirmados; 20 são novos. O trecho 20–48 (agachamento de brincadeira) é o mais "sacudido".
- Nenhum quadro foi alterado, reordenado ou disfarçado.
- O documento traz o pedido para o HUNK: mesmos nomes, 72 quadros, ≤ 2,0 MB, 0001 e 0072 iguais aos de hoje, nenhum par acima de 7,8. A mesma régua roda de novo nos quadros corrigidos com `tools/auditar_filme.py`.

## Parte 3 — Reprodução suave (medida a 390 × 844, 3 passadas completas)

| Medida | Rolagem lenta (ida e volta) | Rolagem rápida (~3.700 e ~7.500 px/s) |
|---|---|---|
| Quadros vistos | 72 de 72 | — |
| Maior salto entre medições | **1 quadro** (meta atingida) | até ~25: física; a 7.500 px/s a pista inteira passa em ~0,13 s |
| Atraso do quadro em relação à rolagem | 0 | ao parar: 0, em até 120 ms (12 de 12 paradas) |
| Cachorro some | nunca | nunca |
| Cartão ou legenda sobre o cachorro | 0 | 0 |
| Desvio do eixo da tela | 8 px (limite 20) | 8 px |
| Erros de console | 0 | 0 |

O que mudou no motor:
- **Janela adiantada:** 8 quadros abertos à frente no sentido da rolagem e 3 atrás. São ~44 MB, dentro do limite de ~150 MB da SKILL-28; os comprimidos (1,9 MB) ficam guardados.
- **Fila curta de abertura:** no máximo 3 quadros abrindo por vez, sempre o mais perto do alvo. Antes, numa rolagem rápida o quadro certo chegava até 63 quadros atrasado por ~0,6 s.
- **Véu preso à rolagem:** o filme apaga enquanto o primeiro cartão sobe de 92% para 76% da tela. O cartão nunca encosta no cachorro, em nenhuma velocidade.
- **Mantidos:** download de 6 por vez do esboço ao detalhe, sobra da tela preenchida com a borda do quadro, poster-first e degradação (sem quadros, volta a troca de fotos; com "reduzir movimento", nada de filme).

## Parte 4 — Capítulos 3–5 prontos pra arte
- Cada capítulo agora declara o nome da cena:
  - `data-cena="assets/historia/cena-3-prateleira"`
  - `cena-4-volta`
  - `cena-5-caminha`
- Enquanto `data-arte="pendente"`, o visitante vê exatamente o que vê hoje (medido: nenhuma imagem, nenhuma legenda de cena, 0 placeholder).
- Com `data-arte="pronta"` e os arquivos no lugar, a figura nasce igual às cenas 1 e 2, inclusive no modo estático. O site faz o resto sozinho:
  - o mesmo enquadramento (foto inteira, apoiada embaixo; deitado à direita, com esfumado);
  - o creme do fundo medido na borda da própria foto;
  - um respiro antes dos cartões;
  - a foto entra e sai presa à rolagem.
- **Três defeitos achados e corrigidos antes de a arte existir**, testando com uma imagem de teste só no navegador:
  - as cenas 3 e 4 apareceriam por só ~90 px de rolagem;
  - a cena 5 nunca apareceria;
  - cartões passariam sobre a foto na entrada e na saída.
- **Depois:** 0 sobreposição (lenta e rápida, ida e volta). Cenas 3 e 4 sozinhas na tela por ~300 px de rolagem e a cena 5 durante todo o fechamento.
- `demos/petshop/ESPEC-CENAS-3-5.md` traz:
  - 900 × 1600 e 1600 × 900 em WebP, até 80 KB e 50 KB;
  - a área exata do cachorro, em pé e deitado;
  - o conteúdo de cada cena, tirado das legendas que já estão no site;
  - continuidade com a âncora e uma lista de conferência.

## Parte 5 — QA final (na prévia, navegador limpo, 390 × 844)

| Página | Erros | Links internos | Âncoras visíveis | WhatsApp no nº certo | Largura |
|---|---|---|---|---|---|
| Site PH Fernandes | 0 | ok | ok (o "Loja" fica escondido até a loja existir, como previsto) | 15/15 | 390 |
| Patinhas | 0 | ok | ok | 16/16 | 390 |
| Don Cortez | 0 | ok | ok | 15/15 | 390 |

- **Preços no site renderizado:** R$ 790, R$ 1.900, R$ 3.900 e R$ 4.900 presentes.
- **Filme na prévia:** 72 quadros, maior salto 1, atraso 0, manifest 72 / 20261221.
- **Documentos internos** (auditoria, especificação, folha de contato, script): fora da prévia (404).

## O que depende do HUNK (e só dele)
1. **Quadros corrigidos do filme**, pelo mapa de `QA-FILME-REFERENCIA.md`. Do lado do site: copiar para `assets/filme-1-2/m/` com os mesmos nomes, subir a `version` do manifest e rodar `tools/auditar_filme.py` de novo.
2. **A arte das cenas 3, 4 e 5**, pela folha `ESPEC-CENAS-3-5.md`. Do lado do site: copiar os 6 arquivos e trocar `pendente` → `pronta`.

## O que só o PH faz
- Testar no iPhone depois da arte corrigida (o juiz é o aparelho real) e aprovar ou reprovar o filme.
- Abrir o pull request da biblioteca (link acima).
- Dar o "pode publicar". Nada vai para a main nem para o site oficial sem isso.
