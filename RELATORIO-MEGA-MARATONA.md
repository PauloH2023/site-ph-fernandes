# Relatório da mega maratona do site — 22/12/2026

Branch `reconstrucao`. A main não foi tocada. Nada foi publicado além da prévia, e DNS, MX, SPF e DKIM não foram mexidos.
O `js/site.js`, o `assets/icon-48.png` e o `assets/posters/` continuam guardados fora dos commits. A pasta `filme-patinhas/` (os originais do HUNK, 6,8 MB) também ficou fora dos commits.

Antes de começar, consultei a biblioteca (pacote `animacao-cinematografica-web`, INDICE + SKILL-04, 20 e 28).

## Bloco 1 — Filme novo da Patinhas: 50%
**Feito (commit `d5bf907`):**
- O filme 1→2 reprovado saiu. No lugar dele entraram os 72 quadros do vídeo contínuo real: coleira de tricô, medalha dourada e só a borboleta. A reprodução suave (SKILL-28) não mudou.
- **Auditoria de fluidez, refeita por mim:**
  - maior passo de 1,95× a mediana, igual à auditoria do HUNK;
  - comparando cada passo com os vizinhos: no máximo 1,6×.
- **Orçamento de bytes (SKILL-04):** os quadros chegaram com 6,8 MB, e o teto da cena no celular é 2,5 MB. Recomprimi para 540×960 em WebP q30: **2,43 MB**. A imagem fica um pouco mais macia, sem blocos visíveis.
  - Nos quadros comprimidos, a régua global marca 2,14×. O maior passo é o mesmo; o que cai é a mediana, porque a compressão apaga ruído da parte parada. O movimento não mudou.
- **No navegador (390 px):**
  - rolagem lenta: 72 de 72 quadros, maior salto de 1 quadro, 0 erros;
  - 4G simulado: o filme liga em 2,2 s e chega inteiro em 5,0 s.

**Parada automática — trecho que falta:** o vídeo entregue tem **olha → brinca → senta**. Do quadro ~37 ao 72 ele fica sentado. **Não há ergue → pula → pousa.** Por isso não montei a travessia dos capítulos 3–5 e não inventei o pouso. Os capítulos 3–5 continuam como estavam (pendentes, sem placeholder visível).
**O que falta:** um vídeo contínuo com ergue → pula → POUSA, do mesmo protagonista, na mesma loja e com a mesma câmera.

Duas observações:
- No fundo da loja aparecem bolinhas nas prateleiras e no chão. O cachorro não brinca com elas.
- O vídeo .mp4 de referência não está no PC. A comparação lado a lado foi feita contra os quadros extraídos dele.

## Bloco 2 — Os 3 defeitos: 45%
**(b) Modo deitado — corrigido o que é exclusivo do iPhone (commit `569b288`):**
- **Causa:** as 3 páginas vão até as bordas físicas (`viewport-fit=cover`), mas a margem lateral não respeitava a área da câmera. Deitado, o texto encostava ou entrava sob a franja, que ocupa ~47–59 px.
- **Correção:** a margem agora é o maior valor entre a de hoje e a área segura + 16 px, igual dos dois lados.
- **Sem câmera nada muda:** medi a margem idêntica em 390 e 844 px nas 3 páginas.
- **No emulador, deitado (844×390 e 932×430):** sem estouro lateral e sem erro. A virada retrato ↔ deitado no meio da página não quebra.
- Não travei em retrato. A experiência deitada funciona, então a trava não foi necessária.
- **Limite:** o emulador não simula a câmera. A confirmação é no iPhone.

**(a) Frases tortas — não reproduzi:**
- Medi linha por linha todos os textos centralizados do site e das duas demos, em 360, 390, 430 e 844×390. Nenhuma linha passou de **12 px** do eixo; o limite é 20.
- Os únicos itens fora do eixo são pares lado a lado de propósito (telefone/Instagram, WhatsApp/GitHub, dois botões). Como grupo, ficam a 0–13 px do eixo.
- Testei também a fonte 3% mais larga, simulando o WebKit do iPhone: nenhuma linha transborda.
- Não mudei código por palpite. **Preciso de um print da frase torta**, tirado no iPhone, para achar a causa.

**(c) Monograma sobre o rosto — parada automática:** a posição do monograma é decisão sua. Isso já estava em aberto em `SAIDAS-MONOGRAMA-HERO.md`, com os layouts "B corrigida" ou "C", que não estão registrados neste PC.
- O roteiro pede "sem cobrir o rosto", mas não diz onde.
- Mexer nisso refaz quadros de uma cena aprovada e pode mudar a emenda com o LYRA.
- Nada foi tocado no hero.

## Bloco 3 — QA final: 90% (falta só o seu teste no iPhone)
Medido numa cópia limpa do último commit (sem o `js/site.js` guardado), a 390×844, com 4G simulado (9 Mb/s):

| Página | LCP | Filme | Erros | Falhas | Rolagem lateral | WhatsApp (84) 99129-1566 |
|---|---|---|---|---|---|---|
| Site PH Fernandes | 1,8 s | hero começa 4,1 s, **assenta 6,3 s** (régua da Etapa 6: 6,3 s) | 0 | 0 | não | 15/15 |
| Patinhas | 1,5 s | liga 2,2 s, inteiro 5,0 s | 0 | 0 | não | 16/16 |
| Don Cortez | 1,6 s | — | 0 | 0 | não | 15/15 |

- **Preços no site renderizado:** R$ 790, R$ 1.900, R$ 3.900 e R$ 4.900, e nenhum outro valor.
- **Antes de medir:** conferi a aba a ~60 quadros por segundo (SKILL-32).

## O que depende de você
1. **Testar no iPhone (Chrome):** o filme novo da Patinhas e o modo deitado nas 3 páginas.
2. **Escolher a posição do monograma:** layout B corrigida ou C, ou um print de onde ele deve ficar.
3. **Mandar o print da frase torta.**
4. **Material novo para o pouso:** pedir ao HUNK um vídeo com ergue → pula → pousa.
