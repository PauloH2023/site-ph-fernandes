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

---

# Blocos 4 e 5 — 22/12/2026

## Bloco 4 — Capítulos 3–5 da Patinhas prontos pro filme que falta: 95% (falta só o material do HUNK)
**Feito (commit `20a25cb`):**
- O motor do filme virou uma função usada por duas trilhas: a **1→2** de sempre e a **3–5**. Na 3–5, cada capítulo tem a sua pista de rolagem e toca o seu trecho: capítulo 3 = **ergue**, 4 = **pula**, 5 = **POUSA**.
- **Liga sem mexer em HTML:** basta pôr os quadros em `demos/petshop/assets/filme-3-5/m/` e trocar `count`/`version` no `manifest.json` dessa pasta. Os trechos já vêm como 1–24 / 25–48 / 49–72 e se ajustam só com números.
- **Nada novo no ar:** com `count` 0, a página ficou idêntica à anterior. Medi a mesma altura e os mesmos prints em 390, 844×390 e 1440 px, com 0 erros.
- **Corrigido durante o bloco:** a regra de margem do 1º cartão contava a pista nova (a página ficou 168 px mais curta). Depois da correção, a página voltou a ser idêntica.
- **Teste só no navegador, com quadros de teste** (o filme 1→2 de trás para a frente; nada gravado no site), rolagem lenta nas duas direções:
  - cada capítulo toca só o seu trecho, avançando de 1 em 1 quadro;
  - nenhum cartão passa sobre o filme;
  - o filme 1→2 continua com 72 de 72 quadros;
  - 0 erros.
- **O pouso fica até o fim:** no capítulo 5, o cachorro pousado continua visível acima do degradê creme do fechamento, no padrão já aprovado da cena 5.
- **Download:** o filme 3–5 só começa a baixar quando o visitante chega perto do capítulo 3 (SKILL-04).
- **Especificação para o HUNK:** a seção **FILME 3–5** foi escrita no `demos/petshop/ESPEC-CENAS-3-5.md`. O plano antigo das 3 fotos ficou marcado como "plano anterior".

**O que precisa chegar do HUNK (para ligar sem retrabalho):**

| Item | Exigência |
|---|---|
| Quadros | **72** (q001–q072), espaçamento igual, 720 × 1280, WebP |
| Movimentos | q001–q024 **ergue** · q025–q048 **pula** · q049–q072 **POUSA**, com os últimos ~8 quase parados |
| Emenda | o q001 começa onde o filme 1→2 termina: cachorro sentado, mesma loja, mesma câmera e mesmo tamanho |
| Pouso | de q049 a q072, o cachorro inteiro fica **entre 8% e 62% da altura** do quadro, porque o fechamento cobre dali para baixo |
| Enquadramento | o cachorro inteiro sempre dentro do quadro, entre 15% e 85% da largura |
| Fluidez | nenhum passo maior que 2× a mediana, **incluindo a emenda** |
| Pasta | **`filme-patinhas-3-5/`** na raiz do site, com `quadros/` + `auditoria-fluidez.json` (mesmo formato do 1→2) |

**Um alerta para o HUNK:** no último quadro do 1→2, o cachorro está entre ~47% e 82% da altura. Para pousar entre 8% e 62%, a câmera precisa recuar ou subir aos poucos durante o pulo.

**Uma escolha que fiz:** nas cenas com filme, as legendas antigas (prateleira, carro, caminha) ficam escondidas. Hoje elas também não aparecem, então para o visitante nada muda. Se você quiser legendas novas para ergue, pula e pousa, o texto é decisão sua.

## Bloco 5 — Don Cortez: 40% (parada automática na arte)
**Feito (commit `bf4e763`):**
- **Preços conferidos:** os 15 botões de WhatsApp repetem exatamente o preço visível de cada serviço e plano (Corte R$ 55 … VIP R$ 219,90/mês). Todos vão para o (84) 99129-1566.
- **Tipografia no eixo:** a 360, 390, 430 e 844×390 px, nenhuma linha centralizada passa de 12 px do eixo; o limite é 20.
- **QA a 390 px:**
  - LCP de 1,4 s localmente e 1,6 s com 4G simulado;
  - rolagem completa a 60 quadros por segundo, com um único intervalo de 50 ms;
  - 0 tarefas longas, 0 erros, sem rolagem lateral.

**Parada automática (decisão de visual):** a cena da demo ainda mostra os marcadores **"PROVISÓRIO"**. Eles já estavam na prévia desde 20/12; não é novidade desta rodada.
- A única arte da casa no PC é `Downloads/salao-cena.webp`: salão escuro com a cadeira café ("espresso") e o letreiro DON CORTEZ.
- Ela é uma foto inteira e **não encaixa no molde** (salão vazio + cadeira recortada + 5 ferramentas recortadas) sem decidir o visual.
- **As 5 ferramentas não existem** em lugar nenhum. Não inventei arte.
- `demos/barbearia/ESPEC-ARTE.md` traz os 2 caminhos, com tamanhos e pesos:
  - **A:** a foto inteira vira a cena. Falta só a versão deitada, e a ferramenta sai da cena.
  - **B:** o molde original, com salão vazio, cadeira recortada e 5 ferramentas.
- O print comparativo está em `demos/barbearia/qa-arte/barbearia-hoje-x-foto-390.webp`. Foi feito só no navegador e não está no ar.

## Resumo das duas rodadas
| Bloco | % | Situação |
|---|---|---|
| 1 · Filme novo da Patinhas | 50% | filme trocado e auditado; parado no pouso (sem material) |
| 2 · Os 3 defeitos | 45% | deitado corrigido; frases tortas não reproduzidas; monograma parado (decisão sua) |
| 3 · QA final | 90% | tudo medido; falta o seu teste no iPhone |
| 4 · Capítulos 3–5 | 95% | prontos; falta o vídeo do HUNK |
| 5 · Don Cortez | 40% | preços, WhatsApp, eixo e QA ok; arte parada (decisão sua) |

**Espera o dono:**
- teste no iPhone (Chrome): o filme novo da Patinhas e o modo deitado nas 3 páginas;
- a posição do monograma;
- o print da frase torta;
- na Don Cortez: se a `salao-cena.webp` é a arte aprovada, e caminho A ou B.

**Espera o HUNK:** o vídeo **ergue → pula → POUSA**, com 72 quadros na pasta `filme-patinhas-3-5/`, pela tabela acima.
