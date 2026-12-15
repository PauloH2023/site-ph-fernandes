# Relatório de QA — 390px (15/12/2026)

As prévias são as 7 listadas no pedido (o pedido falava em "6"): site novo, Águia Cell, Gêmeas, CoxinhAmor, Impacto, Barbearia e Pet Shop.

**Como foi medido:** cada build local (`dist/` das landings; a raiz do site na branch `reconstrucao`, com as demos em `/demos/barbearia/` e `/demos/petshop/`) foi aberto no Chrome com GPU, em 390×844 (tela de celular, toque ligado). A página foi rolada inteira de 280 em 280px e, a cada passo, foram conferidos:
1. **Toque:** altura de todo `a`, `button`, `input`, `select`, `summary`, `[role=button]` visível;
2. **Texto coberto:** em cada linha de texto inteira na tela, 3 pontos, para ver se outra camada está por cima. Cada caso foi reconferido com a página parada por 1,5s e conferido em captura;
3. **Rolagem lateral:** `scrollWidth` e uma tentativa de rolar 500px para o lado;
4. **Imagens:** cada `<img>` carregada e nenhuma requisição falha (inclui fundos em CSS e quadros dos filmes);
5. **WhatsApp:** número de todo link `wa.me`.

## Resultado

| Prévia | Toque < 44px | Texto coberto | Rolagem lateral | Imagens / requisições | WhatsApp | Erros JS |
|---|---|---|---|---|---|---|
| Site novo | 0 (menor: 44px, 15 tocáveis) | nenhum | não (390px) | 11/11; 0 falhas | (84) 99412-8005 — anotado | 0 |
| Águia Cell | 0 (menor: 44px, 24) | nenhum | não | sem `<img>`; 0 falhas | **(84) 98621-7014 ✔** (15 links) | 0 |
| Gêmeas Salão | 0 (menor: 44px, 29) | nenhum | não | sem `<img>`; 0 falhas | **(84) 98853-7314 ✔** (19 links) | 0 |
| CoxinhAmor | 0 (menor: 44px, 135) | nenhum | não | 3/3; 0 falhas | (84) 99191-7681 — anotado (3 links) | 0 |
| Impacto Uniformes | 0 (menor: 44px, 27) | nenhum | não | 3/3; 0 falhas | **(84) 99603-9644 ✔** (3 links) | 0 |
| Barbearia Don Cortez | 0 (menor: 44px, 26) | nenhum | não | 10/10; 0 falhas | marcador `[WHATSAPP DO CLIENTE]` — anotado (15 links) | 0 |
| Pet Shop Patinhas & Cia | 0 (menor: 44px, 29) | nenhum | não | 9/9; 0 falhas | marcador `[WHATSAPP DO CLIENTE]` — anotado (16 links) | 0 |

As cópias das demos servidas dentro do site (`/demos/barbearia/`, `/demos/petshop/`) deram o mesmo resultado dos repositórios próprios.

## Alertas do detector descartados (conferidos em captura)
- **Texto rolando sob barra fixa opaca:** topo do site (marinho, só sobre Serviços/Vitrine), faixa do botão flutuante (Águia, Gêmeas, Barbearia, Pet Shop), topo, filtros e barra do carrinho (CoxinhAmor, Impacto). O texto some por baixo da barra e volta ao rolar. É o comportamento aprovado: nada aparece através da barra e, no fim da página, nenhum conteúdo fica preso sob a barra de baixo (o rodapé termina acima dela em todas).
- **Filmes do hero (CoxinhAmor e Impacto):** as palavras gigantes do palco ("Parta ao meio.", "CORTE", "ESTAMPA"…) ficam empilhadas no mesmo lugar e só uma aparece por vez. As demais estão com opacidade zero. As capturas mostram uma palavra por tela, sem sobreposição.
- **Trocas de cena do site (hero → LYRA → NEXUS → Sobre → Contato):** a cena seguinte sobe por cima da anterior durante a rolagem. É a transição das cenas aprovadas.
- **Respostas do FAQ fechadas e legendas só para leitor de tela:** são textos recortados, que não aparecem na tela.

## Correções desta rodada
- **Nenhuma alteração de código nesta rodada:** não houve defeito de layout a corrigir.
- A correção de toque pendente da QA anterior (links do rodapé da Impacto e da CoxinhAmor, de 41–42px para 44px) já estava nos commits `6c829db` (Impacto) e `069aa8a` (CoxinhAmor) e foi medida de novo aqui: 44px.

## Links de prévia
Nenhuma prévia foi alterada nesta rodada, então **não há link novo**. Os links atuais (todos privados, pedem login da Vercel):
- Site novo + demos Barbearia e Pet Shop: `site-ph-fernandes-p7mkcd3b7-paulofjsan-9223.vercel.app` (commit `b459ff0`)
- Impacto: `impacto-uniformes-previa-ick4n3pri-paulofjsan-9223.vercel.app` (commit `6c829db`, já com o rodapé de 44px)
- Águia Cell: `aguia-cell-previa-2g3ifo1xk-paulofjsan-9223.vercel.app`
- Gêmeas: `landing-gemeas-salao-ef53dvxoz-paulofjsan-9223.vercel.app`
- CoxinhAmor: **sem prévia na Vercel** (não há repositório no GitHub; ver o PENDENCIAS da CoxinhAmor). A correção do rodapé existe só no build local.

## Só anotado (conteúdo — não mexido)
- **Barbearia e Pet Shop:** todos os botões de WhatsApp apontam para o marcador `[WHATSAPP DO CLIENTE]` (demos fictícias). Ao tocar, abre um `wa.me` inválido. Também há marcadores `[ENDEREÇO DO CLIENTE]` e `[INSTAGRAM DO CLIENTE]` (Barbearia).
- **CoxinhAmor:** número (84) 99191-7681; marcadores `[MASCOTE/LOGO OFICIAL]`, `[FOTO DO PRODUTO]`, `[DEPOIMENTO REAL — inserir com autorização]` e respostas "a validar" no FAQ.
- **Gêmeas:** marcador `[A VALIDAR COM O SALÃO]` no FAQ.
- **Impacto:** fotos `[FOTO DO PRODUTO]` e preços "Sob consulta"/"a validar" no catálogo.
- **Site novo:** número (84) 99412-8005 em todos os 10 botões.

## Limites desta QA
- Feita no Chrome com emulação de celular, não no iPhone real. A QA no iPhone do PH continua pendente (PENDENCIAS, SKILL-25).
- O detector confere texto sob camadas, não contraste de cor nem texto cortado por `overflow`.
