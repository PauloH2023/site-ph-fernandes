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

**(d) Aceitação na prévia publicada:** (preenchido após o push desta etapa)

## Etapas 2 a 6
(pendentes — atualizadas conforme a maratona avança)

## O que falta para o julgamento do PH no iPhone
(atualizado no fim)
