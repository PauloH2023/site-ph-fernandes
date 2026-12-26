# PENDÊNCIAS — site PH FERNANDES (branch `reconstrucao`)

Regra da casa: decisão de gosto no caminho → anotada aqui, pulada, e o trabalho continua.
Nada vai para a `main` nem para o domínio oficial sem o "pode publicar" do PH.

## Bloqueios (precisam de algo do PH)

| # | Item | O que falta | Onde mexer |
|---|---|---|---|
| B1 | ~~Vitrine — links das demos~~ **RESOLVIDO em 14/12** | As duas demos fictícias (Don Cortez e Patinhas & Cia) agora são servidas dentro desta prévia em `/demos/barbearia/` e `/demos/petshop/` (com noindex). Os cartões mostram "toque e teste" e "Abrir demonstração ↗". Quando as demos ganharem repositório e URL próprios, basta trocar o `data-demo`. | `index.html`, `data-demo` de cada `<article class="demo">`. |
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

## Maratona — Fase A (14/12, commits 556132b e dec1931)

- **Imagem de compartilhamento (OG):** `og:image` aponta para `https://site-ph-fernandes.vercel.app/assets/og.jpg` (endereço absoluto, exigido pelo WhatsApp e pelas redes). Ela só aparece depois do merge na main. Na prévia, o cartão do link fica sem imagem, e isso é esperado.
- **QA 390/1920 (dec1931):** sem erro de JS, sem requisição falha, sem rolagem lateral. Corrigido: (1) tela e meia só de marinho entre o fim do NEXUS e o Serviços (agora o Serviços sobe por cima da metade final do NEXUS, só no modo animado); (2) o link "Abrir demonstração ↗" tinha 33 px de altura e passou a ter 44 px. Os alertas de "tela vazia" que sobraram são telas tipográficas (Serviços e Contato) sobre fundo marinho, com texto: não são vazio de verdade. O alerta "canvas não desenhou" no topo do celular é falso: a captura sai antes do primeiro quadro e o pôster com o retrato já está na tela.
- **Prévia:** https://site-ph-fernandes-nkhjszx6j-paulofjsan-9223.vercel.app/ (link de acesso válido até 15/12, 08:59).

## Incidente — prévia da Gêmeas ficou pública por ~1 minuto (14/12)

O primeiro deploy por API do projeto `landing-gemeas-salao` virou "production", e a Vercel não protege produção por padrão. Por cerca de 1 minuto, `landing-gemeas-salao.vercel.app` respondeu 200 (aberto, com noindex). Corrigido na hora: proteção da Vercel em **todos** os endereços. Os três endereços agora respondem 302 (login). A página não tem preço nem dado sensível além do WhatsApp e do endereço públicos do salão. Regra adotada: projeto de cliente real é criado já protegido, antes do primeiro deploy (feito assim com a Águia Cell).

## Correção pelo MAPA-CENAS-SITE.md (15/12)

- **Causa do "site estático" da inspeção:** hero, LYRA, NEXUS e Sobre já eram cenas presas com filme em canvas nesta branch. Mas o motor ligava o modo estático (pôster parado, sem pin) também quando o navegador rotulava a rede como `3g`, o que acontece num desktop com rede um pouco lenta. **Corrigido:** o estático agora só liga com movimento reduzido, Save-Data ou 2G de fato.
- **Atenção PH:** se no seu Windows/Mac estiver desligado "Efeitos de animação" (Windows: Configurações › Acessibilidade › Efeitos visuais) ou ligado "Reduzir movimento" (Mac/iPhone), o site mostra os pôsteres parados **por especificação** (SKILL-22). Para avaliar o filme, deixe as animações ligadas.
- **Cena 4 · Serviços:** cena presa de 300vh no desktop (≥1024px e altura ≥640px). Os 5 cartões pousam um por vez na timeline: sobe 24px com fade, depois nome → descrição → botão e **o preço por último, por máscara**. Filete dourado de 1px sob o preço do Premium: uma passada só, ≥1024px. Sem count-up, sem loop, sem replay ao voltar a rolagem. Easing único expo-out. Zero asset novo.
  - Desvio consciente: no celular, 5 cartões não cabem numa tela presa. Lá a seção corre em fluxo e cada cartão pousa ao entrar na tela (16px, durações × 0,85, sem filete), com a mesma coreografia.
- **Cena 5 · Vitrine:** trilho horizontal preso no desktop, dirigido pela rolagem vertical. Os 3 cartões (Barbearia, Pet Shop, SAPATOSA) desfilam e abrem as demos de verdade. O SAPATOSA saiu de Serviços e veio para a Vitrine, como diz o mapa, ainda discreto (nome + categoria + foto da boutique, sem telas do app). Os cartões das demos ganharam a captura da tela inicial de cada demo (38 KB e 22 KB). No celular: pilha vertical com revelação.
- **QA (Playwright com GPU, 1920×1080, 1366×768, 390×844):** os 5 cartões pousam, o preço fica sempre inteiro dentro da máscara, há 5 botões "Quero este" com destino, os 3 cartões da Vitrine aparecem inteiros, os links das demos funcionam, não há rolagem lateral nem erro de JS. Movimento reduzido: tudo visível, sem pin. Rede `3g`: animado.
- Hero/LYRA/NEXUS/Sobre: sem mudança de quadros nesta rodada (os filmes já existiam e seguem o orçamento: hero mobile 70 quadros / desktop 120; NEXUS 2,16 MB mobile / 4,31 MB desktop).

## QA cruzado 390px (15/12, prévia 72z85you7)
- Sem erro de JS, sem requisição falhando, sem rolagem lateral; filmes, pouso dos cartões de Serviços e Vitrine em pilha conferidos.
- **Defeito novo:** o topo (logo + "Falar comigo") é transparente. Nas seções em fluxo (Serviços, Vitrine), o texto dos cartões passa por baixo da pílula "Falar comigo" e fica sobreposto durante a rolagem. Sugestão: dar fundo marinho translúcido ao topo quando ele estiver sobre `.flow-section`.
- **Corrigido (15/12):** o topo ganha fundo marinho translúcido (com desfoque e filete dourado) só enquanto está sobre Serviços ou Vitrine; sobre os filmes continua transparente. Testado em 390 e 1920px e com movimento reduzido: transparente no hero, NEXUS e Sobre; com fundo em Serviços e Vitrine; sem erros.

## QA completa 390px (15/12, 7 prévias) — ver RELATORIO-QA.md
- Toques < 44px: **0** nas 7 prévias (site, Águia, Gêmeas, CoxinhAmor, Impacto, Barbearia, Pet Shop; menor altura medida: 44px em todas). Os rodapés da Impacto e da CoxinhAmor (41–42px na QA anterior) já estavam corrigidos (`6c829db`, `069aa8a`) e foram medidos de novo.
- Texto coberto: nenhum. Os alertas eram barras fixas opacas, palavras dos filmes com opacidade zero, trocas de cena ou FAQ fechado, todos conferidos em captura. Rolagem lateral: nenhuma. Imagens e requisições: 0 falhas. Erros de JS: 0.
- WhatsApp: Águia (84) 98621-7014, Gêmeas (84) 98853-7314 e Impacto (84) 99603-9644 conferem. Site (84) 99412-8005; CoxinhAmor (84) 99191-7681.
- **Só anotado (conteúdo):** Barbearia e Pet Shop com WhatsApp `[WHATSAPP DO CLIENTE]` (link `wa.me` inválido até virar cliente real); marcadores de conteúdo a validar na CoxinhAmor, na Gêmeas e na Impacto (lista no relatório).
- Nenhum código alterado e nenhuma prévia nova. A CoxinhAmor segue sem prévia na Vercel.

## Veredito do PH no iPhone (15/12) — alinhamento, foto do Sobre, animação
**Alinhamento (corrigido, medido em 390, 1024, 1366, 1440 e 1920px):**
- Serviços: nos cartões da mesma fileira, nome, preço, descrição e botão ficavam em alturas diferentes (até 73px de diferença no botão em 1920px). Agora as 5 linhas de cada cartão seguem a fileira (subgrid): diferença 0px.
- Serviços (desktop): o título quebrava em 4 linhas (DO / SITE / AO / APP). Agora fica em 2, como no celular e na Vitrine.
- Serviços e Vitrine: o texto de apoio tinha quebras fixas que, na coluna estreita, deixavam palavra sozinha ("medida", "constrói."). Agora corre como parágrafo. No HTML, entre as linhas, entrou só espaço em branco; o texto é o mesmo.
- Vitrine: o cartão SAPATOSA era 58 a 61px mais baixo que os outros. Agora os 3 têm a mesma altura.
- SAPATOSA: o texto ficava 2px para dentro da margem dos outros cartões. Agora está na mesma margem.
- Contato e rodapé: "PH FERNANDES" ficava 2 a 4px à esquerda do centro (espaçamento largo depois da última letra). Agora o desvio é 0px. O mesmo vale para o "Role" do hero.
- Serviços preso em 1366×768: o palco media 788px numa tela de 768, e o fim dos cartões de baixo ficava cortado. Espaços internos menores só em telas baixas (até 820px de altura), e o JS refaz a decisão de prender depois que as fontes carregam: antes ela saía com a fonte provisória. Agora toda cena presa cabe na tela; 1280×720 continua em fluxo, como antes.
- Sem mudança na margem esquerda das cenas de filme, das introduções e do topo: já batiam com a margem da página (21px no celular, 79px em 1440).

**Foto do Sobre (NÃO corrigido; decisão do PH):** a região estranha do pescoço não é o enquadramento da página. Na foto original há uma segunda pessoa ao fundo, de camiseta vinho, e a máscara `assets/src/retrato-sorrindo-mascara.png` incluiu um pedaço do ombro dela, colado ao pescoço do PH. Nos quadros gerados (`frames/sobre/`, 70 no celular e 120 no desktop), isso vira uma mancha vinho-escura com contorno duro entre a orelha e o ombro. O `object-position` não remove isso sem cortar a cabeça, e não há véu nem sombra da página sobre o pescoço. Caminho possível sem trocar a foto: corrigir a máscara (tirar a faixa da outra pessoa) e regerar os quadros com `tools/gen_sobre.py`, medindo o desempenho antes e depois. Aguarda o OK do PH.

**Animação × MAPA-CENAS-SITE (o que ainda falta; não está pronto):**
- Hero: monograma se forma e título entra por linhas. Falta o movimento de câmera sobre o retrato: nos primeiros ~420px de rolagem a imagem quase não muda.
- LYRA: a costura monograma → luz → celular existe. Falta o celular girar enquanto o app se monta: ele fica quase de frente e parado, e as telas trocam (Saldo → Dívidas → Relatórios) em vez de se montar. As telas são provisórias (decisão registrada).
- NEXUS: celular → luz → orbe → globo funciona e o globo gira. Não há WebGL (usa sequência de quadros, alternativa permitida pelo mapa).
- Serviços: no desktop, cena presa com pouso um a um. No celular não é cena presa (desvio consciente). A entrada vinda do NEXUS é um corte para marinho liso, sem a costura de luz das outras trocas.
- Vitrine: trilho horizontal só no desktop. No celular é sempre pilha vertical; o mapa previa isso só se a memória apertasse. Também não tem costura com as cenas vizinhas.
- Sobre: contorno de luz → retrato → monograma funciona. O movimento é sutil (deriva quase imperceptível). Não há o botão "Falar comigo" dentro da cena (só o do topo). O mapa pedia "sem sequência pesada", e a cena é uma sequência de 70/120 quadros. Há ainda o defeito do pescoço acima.
- Contato/rodapé: o mapa marcava 🟢, mas a decisão registrada do PH (WhatsApp/telefone e Instagram lado a lado, com ícone de celular e glifo oficial do Instagram) não está cumprida. Hoje são links de texto (WhatsApp, Instagram, GitHub).
- Não medido nesta rodada: desempenho e memória no iPhone real. A QA da SKILL-25 (3 passagens no iPhone, 4G, Reduzir Movimento) continua pendente.

## Rodada 15/12 (noite) — foto, emendas e monograma
- **Foto (NÃO alterada, aguarda o PH):** o hero usa `assets/src/retrato-hero.webp`, que é **idêntica byte a byte** à foto do hero do primeiro commit do site (`fed5187`). Ou seja, o hero já usa a primeira foto de retrato, e os quadros do hero não têm faixa escura. A faixa escura grudada à cabeça e ao pescoço está na foto do **Sobre** (`retrato-sorrindo.jpg`, máscara com pedaço da pessoa ao fundo). Fotos do PH no projeto: `retrato-hero.webp` (hero; 1º commit), `retrato-sorrindo.jpg` + `retrato-sorrindo-mascara.png` (Sobre; já no 1º commit, mas sem recorte) e `foto-ph.webp` (recorte da mesma foto do hero, usado na página leve da `main`).
- **Emendas suavizadas:** NEXUS → Serviços e Vitrine → Sobre tinham uma linha reta onde dois marinhos diferentes se encontravam. Agora há um degradê de 30% da tela em cada costura (só CSS). Medido no celular e no desktop: nenhuma emenda restante. O filete dourado de 1px do rodapé é divisória do desenho e ficou.
- **Monograma do hero sem corte:** a revelação girava como ponteiro de relógio, com a frente e o ponto de partida em linha reta, o que cortava o monograma ao meio durante a formação (defeito gravado nos quadros, não no canvas). Agora é uma varredura simétrica do alto para baixo, com frente orgânica e transição macia (`tools/gen_hero.py`), e os quadros foram regerados. Conferido: o primeiro e o último quadro são idênticos aos anteriores (a emenda com o LYRA não muda); os quadros só mudam do 13 em diante. Celular 1,9 MB (era 1,94) e desktop 2,83 MB (era 2,84), dentro do orçamento.

## Decisão do PH sobre as fotos (15/12) — feito
- **Hero:** fica o retrato do site (`retrato-hero.webp`), sem mudança.
- **Sobre:** sem foto. A selfie saiu e o retrato não foi repetido. Sobre e Contato viraram **uma cena tipográfica só** (`#sobre`, com `#contato` dentro): o monograma dourado surge e fica parado; abaixo dele entra "Quem constrói" com a bio, que sai, e no mesmo lugar entra o contato (Contato · PH FERNANDES · Falar comigo). Textos e link do WhatsApp iguais aos de antes. Fundo marinho com brilho dourado suave.
- Os quadros `frames/sobre/` (4,2 MB, onde a selfie aparecia) e o `frames/contato/manifest.json`, que só reaproveitava esses quadros, foram **apagados**: a foto deixou de ser publicada. A página ficou 4,2 MB mais leve.
- Ficam no repositório, **sem publicar** (pastas no `.vercelignore`): `assets/src/retrato-sorrindo.jpg`, a máscara e `tools/gen_sobre.py`. Apagar de vez só se o PH pedir.
- Conferido em 390 e 1440px: o monograma não se move durante a cena; os dois grupos de texto nunca aparecem juntos; nenhuma requisição falha; no movimento reduzido os grupos ficam empilhados, sem sobrepor.
- Isto muda a avaliação da animação no MAPA: o item "Sobre sem deriva/parallax" e o defeito do pescoço deixam de existir. O pedido do mapa de um botão "Falar comigo" no ato final está cumprido pelo contato na mesma cena.

## Veredito do PH no celular em pé (15/12) — hero e responsividade
- **Hero em pé, foto inteira (commit `3646e01`):** a foto aparecia como só a cabeça, porque as laterais eram esfumadas em 30% (os ombros sumiam) e o véu da página escurecia a metade de baixo da tela. Agora os quadros do celular foram regerados com a foto em largura total e um pouco mais alta, e o véu fica só atrás do título. Desktop e horizontal idênticos (diferença 0,0). Os 6 primeiros quadros do LYRA foram refeitos para a emenda (diferença 0,67 nível, igual à de antes). Peso do hero no celular: 2,0 MB (limite 2,5).
- **Dimensionamento fluido:** unidade `--u` = 1px no desktop (nada muda; captura da página inteira idêntica em 1440 e 1920). No celular em pé ela vale 1/390 da largura: 390px ficou idêntico pixel a pixel; 360px encolhe 7,7%; 430px cresce 10%. No celular deitado acompanha a altura. Vale para botões, textos de apoio, rótulos, cartões, espaçamentos, monograma do topo e rodapé. Os títulos já eram fluidos. Botões e links nunca abaixo de 44px (conferido de 320 a 932px). Nenhuma rolagem lateral em 320, 360, 390, 430, 740×360, 844×390 e 932×430.

## Hero em modelo híbrido (16/12) — teste real, aguarda o julgamento do PH no iPhone
- **Filme sozinho:** o filme do hero (mesmos quadros) toca automaticamente: 24 fps no desktop (5 s), 18 fps no celular (3,9 s). Começa quando os quadros já chegaram (não engasga) e depois da entrada do título, e **assenta no último quadro** (monograma em luz), sem loop. O pôster (quadro 1) pinta na hora.
- **Híbrido com a rolagem:** a rolagem só adianta o filme. Quem rola antes do fim vê o filme correr junto e o LYRA assumir no quadro certo, sem corte. Saiu da cena e voltou ao topo: toca de novo. A pista do hero caiu de 300vh para 200vh.
- **Botões reais por cima:** "Falar comigo" (WhatsApp) e "Ver serviços" (#servicos), fora dos textos animados. Testado em 360 a 1920px: tocáveis em todos os instantes do filme; o toque em "Ver serviços" no meio do filme leva a Serviços.
- **Retrato em pé:** o PH aparece inteiro (quadros do celular da rodada anterior). O texto fica abaixo do rosto em 360×640, 375×667, 390×664, 393×659, 430×739 e 430×932.
- **Movimento reduzido / Save-Data:** pôster parado, nenhum quadro do filme baixado. No celular em pé, só título e botões (como a 1ª tela do animado); o texto de apoio continua para leitor de tela.
- **Fluidez (Chrome com GPU, CPU 4× mais lenta, sem capturas):** 60 quadros/s estáveis, nenhum quadro acima de 50 ms. A QA real no iPhone continua pendente.
- **Defeito antigo corrigido junto:** cada filme pedia os quadros duas vezes na 1ª carga e perdia os 6 primeiros (nunca chegavam; o motor mostrava o vizinho). Era o "canvas não desenhou no topo" que o QA de 14/12 tinha marcado como alarme falso. Agora todos os quadros chegam.
- **Peso do hero:** quadros iguais (celular 2.019 KB, desktop 2.826 KB). Código +1,6 KB comprimido (site.js 8,4 → 9,1 KB; site.css 8,8 → 9,5 KB). Na prática o celular baixa 206 KB a mais (desktop 128 KB): são os 6 primeiros quadros que antes se perdiam.
- **Continua valendo depois desta missão:** botão do Sobre, ícones do Contato, transição do Nexus.

## Patinhas · filhote recortado (26/12)
- **Poses do passo:** 2 de 3 no ar (`demos/petshop/assets/ator/`, manifest com `"ciclo": true` — o site alterna as poses a cada meio passo). A 3ª pose (meio do passo, pernas juntas) **falta**: o ElevenLabs grátis liberou só 1 imagem no dia 26/12. Gerar no próximo dia com limite, mesma referência e mesmo prompt; recortar com `tools/recorte_chroma.py --seguir` e alinhar à pose 1 (topo e pata na mesma linha) antes de ligar.
- **Clipes do dono** (verde #00B140, câmera parada) em `assets/src/patinhas-clipes/` → quando chegarem, substituem as poses e o manifest volta para `"ciclo": false`.
