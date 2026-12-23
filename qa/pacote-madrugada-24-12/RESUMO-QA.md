# QA da madrugada 24/12 (Playwright, foco emulado, cache desligado)

## Prévia reconstrucao (51e7qwr5k, commit 1f7bb0c; os commits seguintes só mexem em qa/, fora da prévia)
| Item | PC 1440×900 | Celular 390×844 |
|---|---|---|
| Erros de console | 0 | 0 |
| Arquivos com erro (4xx/5xx) | 0 | 0 |
| Rolagem para o lado | 0 px | 0 px |
| Título na 1ª pintura (3 cargas frias) | FCP = LCP = título h1: 1376 / 1036 / 1588 ms | 1128 / 824 / 880 ms |
| Cliques internos | marca, LYRA ONE, NEXUS, Serviços, Sobre, Ver serviços, Ver no site: todos na cena certa | marca, Ver serviços, Ver no site: certos (nav do celular é display:none por desenho) |
| Centralização (eixo = clientWidth/2) | Serviços título 0 · grade 0 · Vitrine título 0 (Sobre no PC é foto à esquerda/texto à direita por desenho) | Serviços 0 · grade 0 · Vitrine 0 · Sobre título 0 · foto 0 |
| Demos / sitemap / robots | 200 / 200 / 200 / 200 | 200 / 200 / 200 / 200 |
| Maior faixa vazia (régua: desvio < 5 por linha, sem a barra de rolagem) | 251 px (respiro Vitrine→Sobre; ontem 248) | 358 px na tela 01 = passagem retrato→monograma do filme da abertura |

A 1ª pintura saiu mais lenta que a de 23/12 (PC 0,81–0,98 s, celular 0,63–0,71 s), com a máquina ocupada pela limpeza dos quadros na mesma hora; o título continua sendo o que pinta primeiro.

Prints: home-rolagem-pc.webp, home-rolagem-cel.webp (16 telas cada), sobre-foto-*.png, teclado-foco-*.png.

## Prévia patinhas-limpeza (endereço fixo da branch, commit 15af173)
| Item | PC 1440 | Celular 390 |
|---|---|---|
| Quadros baixados do filme 3–5 | 72 de d/ (0001–0072), 0 de m/ | 72 de m/ (0001–0072), 0 de d/ |
| Erros de console / arquivos faltando | 0 / 0 | 0 / 0 |
| Alfa | sem quadrado em nenhum print | idem |

Prints: patinhas-limpeza-previa-cap{3,4,5}-{pc-1440,cel-390}.png. Folhas antes/depois e métricas: patinhas-limpeza/.
