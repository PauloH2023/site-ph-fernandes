# PENDÊNCIAS — site PH FERNANDES (branch `reconstrucao`)

Regra da casa: decisão de gosto no caminho → anotada aqui, pulada, e o trabalho continua.
Nada vai para a `main` nem para o domínio oficial sem o "pode publicar" do PH.

## Bloqueios (precisam de algo do PH)

| # | Item | O que falta | Onde mexer |
|---|---|---|---|
| B1 | Vitrine — links das demos Barbearia e Pet Shop | Nenhuma demo publicada foi encontrada (Vercel: só site, sapatosa, lyra-finance; GitHub: só site, biblioteca, Primavera-estoque; Lovable: LYRA, Jarvis, MEI na Mão). Os cartões mostram "Demonstração — link em breve" e só o botão "Quero um assim" (WhatsApp) funciona. | `index.html`, atributo `data-demo="https://..."` de cada `<article class="demo">`. Com a URL preenchida, o selo vira "toque e teste" e aparece "Abrir demonstração ↗". |
| B2 | Tarefas 1 e 2 (landings Don Cortez e Patinhas & Cia) | Os briefs `BARBEARIA-BRIEF-CLAUDE.md` e `PETSHOP-BRIEF-CLAUDE.md` (pasta `clientes`) não estão neste computador, nem no repositório PH-AI-SKILLS-LIBRARY, nem no Google Drive conectado. | Colocar os dois arquivos em `~/workspace/clientes/` (ou colar no chat). |
| B3 | Telas reais do LYRA ONE | Aguardam o PR de tema do app (decisão do PH). Hoje: telas provisórias com valores fictícios. | Salvar `saldo.png`, `dividas.png`, `relatorios.png` em `assets/src/lyra-telas/` e rodar `python tools/gen_lyra.py`. |
| B4 | Demo "Gêmeas" | Citada no índice da biblioteca como demo ASSINATURA, mas sem nicho/URL conhecidos — não entrou na Vitrine. | Novo `<article class="demo">` na seção `#vitrine`. |

## Decisões de gosto tomadas (confirmar)

| # | Decisão | Alternativa |
|---|---|---|
| G1 | Preços × serviços: Landing **a partir de R$ 790** · Site institucional **a partir de R$ 1.900** · Site premium **a partir de R$ 3.900** · Aplicativo web sob medida **a partir de R$ 4.900** · Manutenção **sob consulta**. | Outra correspondência, preço fixo (sem "a partir de") ou preço para manutenção. |
| G2 | Serviços e Vitrine em trilho horizontal com cartões (pedido explícito de cards). O briefing original dizia "zero cards, zero caixas": os cartões ficaram no mínimo — marinho, filete dourado fino, sem sombra. | Voltar à lista tipográfica sem cartões. |
| G3 | Um botão de WhatsApp por cartão (pedido explícito). A SKILL-30 recomenda um CTA primário por cena. | Um único "Falar comigo" por cena, cartões sem botão. |
| G4 | Vitrine posicionada entre Serviços e Sobre (nasce e termina no marinho, emendas intactas; ordem das 6 cenas originais preservada). | Depois do Contato, como apêndice. |
| G5 | Textos curtos que escrevi: descrições dos pacotes; "Toque e teste"; "Do site ao app"; rodapé ("Desenvolvedor de Produtos com IA · Natal/RN · todo o Brasil"). | Reescrever com a voz do PH. |
| G6 | Contato abre no último quadro da Cena 5 e o monograma "assenta" por crossfade (o da imagem some, o HTML assume) — em telas muito estreitas os dois têm tamanhos diferentes por um instante. | Refazer o fim da Cena 5 sem monograma desenhado (exigiria mexer numa cena aprovada). |

## Itens da inspeção (preview anq4tk0ea) — situação

Preenchido ao final da rodada de correções (ver seção "Rodada de correções" abaixo).
