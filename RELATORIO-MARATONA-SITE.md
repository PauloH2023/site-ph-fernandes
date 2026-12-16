# Relatório — Maratona do site (padrão Premium, modelo híbrido)

Branch `reconstrucao`, só prévia: sem merge e sem publicar no site oficial. Este arquivo é atualizado a cada etapa.

## Correção urgente — número do WhatsApp (16/12)
- Pedido: todos os links de WhatsApp em `wa.me/5584994128005`; a prévia estaria apontando para 5584998210710.
- **O número 5584998210710 não existe em nenhuma versão do site.** Procurei também nas variações (98210710, 9821-0710, 99821-0710) e não achei em:
  - nenhum arquivo do projeto, nem em todo o histórico do git (todas as branches);
  - a `main`, o site oficial no ar e os outros projetos do workspace.
- Na página há 11 links de WhatsApp, e **todos** apontam para `wa.me/5584994128005`: topo, hero (Falar comigo), 5 pacotes "Quero este", 2 "Quero um assim" da Vitrine, Contato e rodapé.
- Conferência no link publicado: ver "Etapa 1 — aceitação na prévia publicada", abaixo.
- **Pergunta para o PH:** onde aparece o 5584998210710? Pode ser um link salvo de outra página, uma conversa antiga do WhatsApp ou o cartão do contato. Um print ajuda a localizar.

## Etapa 1 — Filme do hero (status: corrigido; aceitação abaixo)
**(a) Deploy:** a prévia do link das 5h30 era o commit final da missão híbrida (`fc76327`). Não era deploy antigo.

**(b) Causa-raiz** (reproduzida com rede de celular simulada, 4G de 1,6 Mb/s): em 390px a versão publicada **não mexeu em 30 s**, ficando parada no pôster (quadro 0001), exatamente o sintoma do PH. No meu PC, com rede rápida, a mesma versão tocava, por isso os testes da missão anterior passaram. Três motivos se somavam:
1. **O filme só começava com TODOS os quadros baixados** (2 MB no celular, 2,8 MB no desktop).
2. **Os quadros do LYRA baixavam ao mesmo tempo que os do hero.** A cena LYRA é encadeada ao hero e seu topo fica encostado na borda de baixo da tela ao abrir a página; o navegador conta "encostar" como visível e disparava o download (1,1 MB), que ao terminar puxava também o NEXUS. O hero dividia a banda e completava muito depois.
3. **Os quadros chegavam fora da ordem do filme** (do grosso para o fino), então o começo era o último a ficar completo.

Também vale saber: o link de compartilhamento das 5h30 passou a mandar para o login da Vercel. Quem o abre sem estar logado não vê a prévia.

**(c) Correção** (`795a173`):
- O filme automático baixa os quadros **na ordem em que toca**.
- Dá play **como um vídeo bem feito**: mede a velocidade real da rede e começa quando o restante vai chegar antes do fim do filme. Se a previsão errar, o relógio espera o quadro seguinte (buffer) em vez de pular ou travar.
- O filme assenta exatamente no último quadro.
- A cena seguinte só baixa quando o hero termina ou quando a pessoa rola ~15% da tela.
- **Painel de diagnóstico:** acrescentar `?diag=1` ao link mostra na tela o modo (animado ou parado, e por quê), os quadros recebidos e o estado do filme (esperando, tocando, assentou). Se ainda falhar no iPhone do PH, um print desse painel aponta a causa.

**Medido em rede simulada** (Chrome com GPU, painel `?diag=1`):

| Rede | Celular 390px: começa / assenta | Desktop 1440px: começa / assenta |
|---|---|---|
| Wi-Fi (30 Mb/s) | 2,0 s / 5,7 s | 3,2 s / 6,9 s |
| 4G normal (9 Mb/s) | 1,9 s / 5,9 s | 2,4 s / 7,9 s |
| 4G lento (1,6 Mb/s) | 13,4 s / 17,2 s | 16,5 s / 21,3 s |

Antes, no 4G lento, a versão publicada não tinha começado em 30 s. O que ainda sobra no 4G lento é limite físico do peso dos quadros: atacado na Etapa 6.

**(d) Aceitação na prévia publicada** (`site-ph-fernandes-exycsxe1m`, commit `efc778c`): **PASSOU.**
- 12 s parado no topo. A mudança da imagem a cada segundo foi:
  - 390px: 7 → 15 → 31 → 2 → **0, 0, 0…** (o filme toca e assenta);
  - 1440px: 0,5 → 5 → 15 → 18 → **0, 0, 0…** (idem).
- Pelo painel: com rede livre começa em 3,8 s (celular) e 2,4 s (desktop) e assenta em 7,3 s nos dois. Com 4G (9 Mb/s): 2,2 s / 6,3 s no celular e 2,5 s / 7,4 s no desktop.
- Quadros recebidos: 70/70 e 120/120, sem falha e sem erro de JS.
- **WhatsApp no link publicado:** 11 links (topo, hero, 5 pacotes, 2 da Vitrine, Sobre/Contato, rodapé), todos em `wa.me/5584994128005`. O número 98210710 aparece 0 vezes no HTML montado.

## Etapa 2 — Fila conhecida (status: feito)
- **Sobre:** "Falar comigo" logo abaixo da bio ("Quem constrói").
- **Contato:** WhatsApp/telefone e Instagram lado a lado. O ícone de celular desenhado acompanha "(84) 99412-8005" e leva ao WhatsApp; o glifo do Instagram acompanha "@phfernandes.dev.br". Toque de 44px, lado a lado de 360 a 1440px. No celular deitado, a cena passa a monograma à esquerda e textos à direita (empilhada não cabia em 390px de altura).
- O monograma continua parado durante a cena e os grupos de texto nunca se sobrepõem (360×640, 390×844, 1440×900).
- **Entrada do Nexus:** a emenda LYRA → NEXUS já era contínua (0,3 nível). O "corte seco" era no celular: a câmara acendia em só 8 quadros (do 5 ao 9), com saltos de até 23,5 níveis por quadro. Agora acende em ~15 quadros, e o maior salto caiu para 14,3 (−39%). Primeiro e último quadro idênticos; desktop intocado; peso no celular 2.209 → 2.128 KB.
- Agora são 13 links de WhatsApp, todos em `wa.me/5584994128005`.

## Etapa 3 — Híbrido nas outras cenas (status: feito)
- **LYRA e NEXUS** ganharam o motor do hero, com uma diferença necessária: o filme toca sozinho até um **quadro de descanso**, e não até o último quadro.
  - LYRA descansa nas telas do app, com o título e "03 Relatórios"; NEXUS descansa no globo, com o título e o texto.
  - Depois, a **rolagem** leva a passagem para a cena seguinte, como antes (LYRA vira luz; NEXUS mergulha no globo). Assim as costuras sem corte continuam.
  - Se o filme fosse até o fim sozinho, o NEXUS assentaria no marinho vazio do mergulho, e os textos "01/02/03" do LYRA se desencontrariam das telas. Por isso, nessas duas cenas, os **textos andam com o filme**.
  - Pista de rolagem: 340vh → 240vh nas duas.
- **Botões reais por cima**, tocáveis o tempo todo e levando ao WhatsApp com mensagem própria: "Quero um app assim" (LYRA) e "Acompanhar o Nexus" (NEXUS). No celular em pé, os textos sobem para dar lugar ao botão.
- **Serviços/Premium** não tem filme. A engrenagem equivalente: **ao entrar na cena, os 5 cartões pousam sozinhos**, um a um, com o preço por último em cada um, e assentam. No desktop, a pista presa caiu de 300vh para 160vh. No celular, cada cartão pousa ao entrar na tela.
- **Testado** (390 e 1440px, parado após chegar em cada cena):
  - LYRA e NEXUS tocam sozinhos e assentam em 2 a 4 s, com os textos certos visíveis;
  - botão tocável, com 52px;
  - Serviços no desktop: 5/5 cartões pousados sem rolar;
  - regressão: o hero toca, assenta e repete ao voltar; QA de 390px com 21 tocáveis, nenhum abaixo de 44px, sem rolagem lateral e sem erro; no modo parado os botões não cobrem texto (360, 390, 1440).
- "O PH inteiro no quadro": só o hero tem o retrato do PH (feito na rodada anterior). As outras cenas não mostram pessoa.
- Agora são 15 links de WhatsApp, todos em `wa.me/5584994128005`.

## Etapa 4 — Microtransição do "Quero este" (status: feito)
- **Conflito do pedido, como resolvi:** "filete de ~1 s e abre o WhatsApp" contra "a transição nunca pode atrasar a ida ao WhatsApp". Esperar 1 s para abrir também faria o Safari do iPhone **bloquear** a abertura (janela aberta fora do toque). Por isso **o toque abre o WhatsApp na hora** (link normal) e o filete de luz dourada atravessa o cartão **ao mesmo tempo**: ~1 s no Premium e ~0,6 s nos demais. A borda do cartão e o botão acendem junto.
- **2º toque** durante a luz vai direto, sem repetir a transição.
- **Mensagem do Premium:** "Quero o Site Premium" (as dos outros pacotes não mudaram).
- **Testado** (390 e 1440px):
  - o WhatsApp abre em 150 a 475 ms, que é o tempo do próprio teste abrir a aba, nunca depois da luz;
  - a luz aparece no toque e some no tempo previsto;
  - o 2º toque abre sem repetir a transição;
  - nenhum erro.
- Com movimento reduzido, não há filete.

## Etapa 5 — QA completo (status: feito)
Página inteira em 360×740, 390×844 e 430×932 (em pé) e 740×360, 844×390 e 932×430 (deitado), mais 1024×768:

| Item | Resultado |
|---|---|
| Toque < 44px | **0** em todos os tamanhos (21 a 25 tocáveis) |
| Rolagem lateral | **nenhuma** (scrollWidth = largura da tela; rolagem forçada 0px) |
| Imagens / requisições falhas | 10/10 carregadas; 0 falhas |
| Erros de JS (rolando a página toda) | **0** nos 6 tamanhos |
| Movimento reduzido (390 e 844×390) | modo parado; **0 quadros de filme baixados**; só pôsteres |
| Save-Data (390 e 844×390) | idem: modo parado, 0 quadros de filme |
| Escala fluida | botões, textos e cartões acompanham a largura (em pé) e a altura (deitado); medição da rodada anterior, sem mudança de regra desde então |

- **Achado e corrigido:** em 932×430 (iPhone grande deitado) aparecem os links de navegação do topo, e eles tinham **15px** de altura de toque. Agora têm 44px, sem mudança visual.

## Etapa 6
(pendente)

## O que falta para o julgamento do PH no iPhone
(atualizado no fim)
