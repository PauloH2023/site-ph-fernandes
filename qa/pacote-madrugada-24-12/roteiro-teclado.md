# Roteiro de teclado — home (Fase 2, madrugada 24/12)

Playwright, foco emulado (Emulation.setFocusEmulationEnabled + bringToFront), tecla Tab com 1,5 s entre paradas.
Em cada parada foi medido: o elemento está na tela, opacidade efetiva > 0,9 e contorno de foco presente.

## Antes da correção (PC 1440×900)
23 paradas. **Pulados pelo teclado** (o motor esconde com visibility:hidden o que ainda não entrou na rolagem):
- LYRA ONE · "Quero um app assim"
- NEXUS · "Acompanhar o Nexus"
- Rodapé · WhatsApp, Instagram, GitHub

## Depois (js/teclado.js: se o próximo está escondido, rola até o ponto da cena em que ele aparece e foca)

| Seção | Paradas, em ordem (= ordem visual) |
|---|---|
| Topo (nav) | PH FERNANDES (início) · LYRA ONE · NEXUS · Serviços · Sobre · Falar comigo |
| Abertura | Falar comigo · Ver serviços |
| LYRA ONE | Quero um app assim |
| NEXUS | Acompanhar o Nexus |
| Serviços | Quero este ×5 (Landing, Institucional, Premium, App web, Manutenção) |
| Vitrine | Quero um assim · Abrir demonstração (Barbearia) · Quero um assim · Abrir demonstração (Pet Shop) · Quero um app assim · Ver no site ↓ |
| Sobre / Contato | Falar comigo (Quem constrói) · Falar comigo (Contato) · WhatsApp · Instagram |
| Rodapé | WhatsApp · Instagram · GitHub |

| Variação | Paradas | Problemas (fora da tela / invisível / sem contorno) | Erros de console |
|---|---|---|---|
| PC 1440×900, Tab | 28 | 0 | 0 |
| PC 1440×900, Shift+Tab (do fim ao começo) | 27 + ponto de partida | 0 | 0 |
| PC 1440×900, movimento reduzido | 28 | 0 | 0 |
| Celular 390×844, Tab | 24 (a nav do celular é display:none por desenho; sem botão de menu) | 0 | 0 |

Outros itens da Fase 2 (medidos, já estavam certos — nada mudou):
- texto alternativo: 0 imagens sem alt; decorativas com alt="" (monograma da nav, dentro de link com aria-label; brilho do monograma); canvas dos filmes aria-hidden.
- títulos: h1 → h2 → h3, sequência 1 2 2 2 3 3 3 3 3 2 3 3 3 2, sem salto.
- movimento reduzido: html.static, os 3 filmes ficam ocultos e cada cena mostra o pôster (hero 0001, lyra 0046, nexus 0084), todos carregados.

Prints: teclado-foco-{lyra,nexus,rodape}-{pc-1440,cel-390}.png
