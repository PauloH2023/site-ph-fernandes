# PENDÊNCIAS — site PH FERNANDES (branch `reconstrucao`)

Regra da casa: decisão de gosto no caminho → anotada aqui, pulada, e o trabalho continua.
Nada vai para a `main` nem para o domínio oficial sem o "pode publicar" do PH.

## Bloqueios (precisam de algo do PH)

| # | Item | O que falta | Onde mexer |
|---|---|---|---|
| B1 | Vitrine — links das demos Barbearia e Pet Shop | As demos foram construídas em 14/12 (`~/workspace/demo-don-cortez-barbearia`, pet shop em seguida), mas a criação dos repositórios no GitHub ficou bloqueada nesta sessão — sem repo, sem prévia na Vercel, sem URL. Os cartões seguem com "Demonstração — link em breve"; o "Quero um assim" (WhatsApp) funciona. | `index.html`, atributo `data-demo="https://..."` de cada `<article class="demo">`. Com a URL preenchida, o selo vira "toque e teste" e aparece "Abrir demonstração ↗". |
| B2 | ~~Briefs das landings~~ | **Resolvido em 14/12:** briefs lidos do repo privado `PauloH2023/ph-briefs`. | — |
| B3 | Telas reais do LYRA ONE | Aguardam o PR de tema do app (decisão do PH). Hoje: telas provisórias com valores fictícios. | Salvar `saldo.png`, `dividas.png`, `relatorios.png` em `assets/src/lyra-telas/` e rodar `python tools/gen_lyra.py`. |
| B4 | Demo "Gêmeas" | Citada no índice da biblioteca como demo ASSINATURA, mas sem nicho/URL conhecidos — não entrou na Vitrine. | Novo `<article class="demo">` na seção `#vitrine`. |

## Decisões de gosto tomadas (confirmar)

| # | Decisão | Alternativa |
|---|---|---|
| G1 | Preços × serviços: Landing **a partir de R$ 790** · Site institucional **a partir de R$ 1.900** · Site premium **a partir de R$ 3.900** · Aplicativo web sob medida **a partir de R$ 4.900** · Manutenção **sob consulta**. | Outra correspondência, preço fixo (sem "a partir de") ou preço para manutenção. |
| G2 | Serviços e Vitrine com cartões (pedido explícito), agora em **fluxo vertical** (grade no desktop, coluna no celular) — o trilho horizontal foi abandonado em 14/12 porque só o 1º cartão aparecia em inspeções sem rolagem real. Cartões mínimos: marinho, filete dourado fino, sem sombra. | Voltar à lista tipográfica sem cartões. |
| G3 | Um botão de WhatsApp por cartão (pedido explícito). A SKILL-30 recomenda um CTA primário por cena. | Um único "Falar comigo" por cena, cartões sem botão. |
| G4 | Vitrine posicionada entre Serviços e Sobre (nasce e termina no marinho, emendas intactas; ordem das 6 cenas originais preservada). | Depois do Contato, como apêndice. |
| G5 | Textos curtos que escrevi: descrições dos pacotes; "Toque e teste"; "Do site ao app"; rodapé ("Desenvolvedor de Produtos com IA · Natal/RN · todo o Brasil"). | Reescrever com a voz do PH. |
| G6 | Contato abre no último quadro da Cena 5 e o monograma "assenta" por crossfade (o da imagem some, o HTML assume) — em telas muito estreitas os dois têm tamanhos diferentes por um instante. | Refazer o fim da Cena 5 sem monograma desenhado (exigiria mexer numa cena aprovada). |

## Itens da inspeção (preview anq4tk0ea) — situação

| # | Item | Situação |
|---|---|---|
| 1 | Cena 1: retrato cortado à direita / close extremo | Corrigido no motor: caixa do rosto ≤ 84% da altura e ≤ 70% (deitado) / 88% (em pé) da largura, 8% de respiro à direita. Testado em 6 proporções. |
| 2 | Cena 2: celulares não aparecem | Não reproduzido num Chrome real (aparecem com roda e com salto). Sintoma bate com canvas que não desenha → alternativa `<img>` se `createImageBitmap` falhar + pôsteres com conteúdo. **Se persistir: informar o navegador usado na inspeção.** |
| 3 | Cena 3: globo estourado | Corrigido (re-render): menos bloom/halo, corpo escuro, luz lateral. |
| 4 | Cena 4: pacotes, preços, WhatsApp, case com imagem | Feito (ver G1–G3). |
| 5 | Sobre/final: foto e bio não aparecem; rodapé; transições | Foto/bio: mesmo diagnóstico do item 2. Rodapé + CTA final feitos; pistas encurtadas (hero 300vh, LYRA 340, NEXUS 340, Sobre 300, Contato 150). |

## QA mobile 390px (página inteira, 36 capturas do topo ao rodapé, Chrome com GPU)

- Sem erros de JS, sem requisições falhas, sem estouro horizontal, sem texto cortado em repouso.
- Corrigido na hora: alvo de toque do monograma da nav (40px → 44px); instante vazio no início dos Serviços.
- Restam (aceitos, por desenho): 3 capturas "quase só marinho" exatamente nas emendas (início de Serviços, Vitrine e Sobre — nascem do marinho da cena anterior; a captura seguinte, ~340px depois, já tem conteúdo); no 1º instante da página o pôster aparece antes do canvas (imagem idêntica).
- Pendente de verdade: **QA no iPhone real do PH** (SKILL-25: 3 passagens completas sem recarregar a aba, rede 4G, Reduce Motion ligado).

## Portão de qualidade — auditoria estilo Unslop + gates do Hallmark

Ferramentas lidas (não instaladas — a instalação aguarda o "pode" do PH): lista de sinais do Unslop
(Damir Sokolovsky, CC BY 4.0) e gates/tells do Hallmark (Nutlope, MIT).

Corrigidos (alto impacto visual):
- Rótulos em CAIXA ALTA com tracking largo em todas as cenas (eyebrows, selos, legendas, botões, rodapé) → caixa normal, tracking leve.
- Uma palavra dourada no meio de cada título (PRODUTOS, ONE, CONSTRÓI, AO APP, E TESTE) → títulos numa cor só; dourado só em botão, preço e selo. Reversível: classe `.gold` em `css/site.css`.
- Foco visível ausente (gate "Floor" do Hallmark) → anel dourado em links e botões.

Mantidos de propósito (conflitam com o briefing do PH — decisão dele):
- Brilhos dourados (monograma em luz, orbe, contorno do retrato) — o briefing pede "luz dourada".
- Holograma/globo para produto de IA (NEXUS) — pedido explícito no briefing.
- Títulos gigantes em caixa alta, peso 700 (Fraunces) — "títulos gigantes em caixa-alta" no briefing.
- Botões em pílula — "botão pill" no briefing.
- Rótulo acima de vários títulos (tell do Hallmark) — mantido onde informa algo (ex.: "Assistente pessoal com IA · Em desenvolvimento"); agora em caixa normal.

## Rodada de 14/12 (inspeção 96hy8caao)

| Item | Situação |
|---|---|
| Só o 1º cartão de cada pilha aparecia | Resolvido: Serviços e Vitrine em fluxo normal; todos os cartões no documento, revelados um a um; verificado 6/6 e 2/2 em 390px e 1920px |
| Vãos de ~400px dentro dos cartões | Resolvido: grade sem esticar (`align-items: start`); maior vão interno medido = 30px |
| Retrato do hero cortado à direita / close extremo | Resolvido na origem (quadros refeitos): retrato inteiro dentro do quadro, bordas esfumadas, zoom final 1,04 |
| Retrato do Sobre cortado à direita | Resolvido (quadros refeitos): foto esfumada também à direita, um pouco menor e mais ao centro |
| Emenda hero → LYRA após refazer o hero | 8 primeiros quadros de transição do LYRA refeitos (conteúdo aprovado do LYRA intocado); diferença na emenda < 1 nível |
