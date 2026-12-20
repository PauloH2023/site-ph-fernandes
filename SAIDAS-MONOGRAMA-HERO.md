# Monograma sobre o rosto no hero — as 2 saídas (para o PH decidir)

Preparado em 20/12/2026. **Nada foi executado:** o hero continua como está.

## O problema, medido

No quadro final do filme do hero (celular em pé), o monograma dourado fica bem em cima do rosto.
Isso não é acaso, é parâmetro: no gerador dos quadros (`tools/gen_hero.py`, perfil `mobile`) o rosto
está a 36% da altura (`pcy=0.36`) e o centro do monograma a 38% (`mono_c=(0.5, 0.38)`), com 74% da
largura da tela. Os dois caem no mesmo lugar. No computador o monograma fica à esquerda do retrato
(`mono_c=(0.555, 0.5)` × rosto em `pcx=0.70`) e encosta nele, mas não o cobre por inteiro.

> [A VALIDAR] Não há neste PC nenhum registro do que são os layouts "B corrigida" e "C". As saídas
> abaixo valem para qualquer um dos dois; a escolha entre B e C continua sendo sua.

---

## Saída (a) — refazer os quadros do hero sem o monograma sobre o rosto

**O que é:** mudar a posição do monograma no gerador (por exemplo, acima da cabeça ou na faixa abaixo
do rosto, conforme o layout que você escolher), gerar de novo os 70 quadros do celular (e os 120 do
computador, se o layout pedir), comprimir no mesmo padrão da Etapa 6 (q30) e subir com versão nova.

**+ Positivo**
- Resolve na raiz: o filme inteiro (enquanto toca e parado) já nasce com o rosto livre.
- Não cria camada extra: zero byte a mais (o hero no celular segue ~1,3 MB).
- Nada de "dois monogramas" na tela ao mesmo tempo (o defeito G6 do Contato mostra como isso fica ruim).

**− Negativo**
- Mexe numa cena aprovada: precisa da sua aprovação de novo no iPhone.
- O último quadro do hero é a emenda com o LYRA ("o monograma vira luz → passagem para a Cena 2").
  Se o monograma mudar de lugar, o começo do LYRA pode precisar acompanhar, ou a emenda dá um salto.
  Isso tem de ser conferido quadro a quadro.
- O script de compressão q30 da Etapa 6 não está neste PC: a compressão vai ser refeita com o mesmo
  alvo (qualidade 30) e medida antes de subir.

**Custo de tempo:** ~2 a 3 horas de produção (gerar, comprimir, medir em 390px e conferir a emenda
com o LYRA), mais 1 rodada de aprovação sua.

---

## Saída (b) — pôr o layout escolhido por cima do filme

**O que é:** o filme continua igual. Quando ele assenta, uma camada do site (HTML) assume a tela:
o retrato limpo (o quadro 1 do próprio filme, que ainda não tem monograma) + o monograma em HTML na
posição do layout escolhido (B corrigida ou C), numa troca suave (crossfade).

**+ Positivo**
- Não regera nenhum quadro e não mexe na emenda com o LYRA.
- O layout fica fácil de ajustar depois (posição, tamanho, texto), sem gerar filme de novo.
- O monograma em HTML fica nítido em qualquer tela.

**− Negativo**
- Corrige só o estado parado: enquanto o filme toca (~4 s no celular), o monograma ainda passa por cima do rosto.
- Na troca existe um instante com dois monogramas (o do filme sumindo, o do HTML surgindo), o mesmo
  tipo de defeito do G6 no Contato.
- Mais uma camada para manter sincronizada com o filme (código a mais no `js/site.js`).
- Peso: ~+30 a 60 KB (retrato parado do quadro 1 já existe no cache; o monograma em SVG é leve).

**Custo de tempo:** ~1,5 a 2 horas, mais 1 rodada de aprovação sua.

---

## Recomendação

**(a) refazer os quadros.** É a única saída em que o rosto fica livre o tempo todo, inclusive nos ~4 s
em que o filme toca, que é exatamente o que o cliente vê nos 3 primeiros segundos. A (b) é mais rápida,
mas deixa o defeito visível durante o filme e cria o instante de dois monogramas.

**Para começar qualquer uma das duas, preciso de:** qual layout (B corrigida ou C) e, se possível, um
print ou rascunho de onde o monograma deve ficar.
