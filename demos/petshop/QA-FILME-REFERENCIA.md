# QA do FILME 1→2 da Patinhas contra a referência — mapa para a correção da arte

Data: 21/12/2026 · Quadros auditados: `demos/petshop/assets/filme-1-2/m/0001–0072.webp` (720×1280, os mesmos que estão na prévia; nada foi reconvertido, reordenado ou retocado).
Folha de contato com o número e a caixa do cachorro em cada quadro: [`qa-filme/folha-contato-72.webp`](qa-filme/folha-contato-72.webp).

**Situação:** o PH testou o filme na prévia e **reprovou** ("não tá nada igual, melhora de uns 20%"). A revisão de quadros parados não se sustentou em movimento. O defeito é da **arte**: os quadros não formam um movimento contínuo. Este documento é o mapa para o HUNK corrigir. O site não disfarça corte com transição: quando os quadros corrigidos chegarem com os mesmos nomes, basta trocar os arquivos e subir a `version` do manifest.

## Referência (o que o filme precisa ser)
- **Início = 0001 = âncora** (`protagonista-ancora.webp`): de pé, olhando a borboleta, medalha dourada de patinha, coleira de tricô bege.
- **Fim = 0072 = pulo com a medalha** (`protagonista-pulo-medalha.webp`): no ar, patas da frente esticadas, borboleta à direita.
- **No meio:** o mesmo cachorro, o mesmo enquadramento de câmera e a mesma luz, mudando **pouco a cada quadro**. Mudança típica medida entre vizinhos bons: diferença de imagem ≈ 3.92 (mediana) — o alvo é **nenhum par acima de 7.8**.

## Como foi medido
- **Diferença de imagem** (coluna "dif."): média da diferença de brilho entre o quadro e o anterior, numa cópia reduzida a 180×320 (0 = igual; 255 = oposto). É o que o olho sente como "pulo" na rolagem.
- **Cor** (Δ R / G / B): quanto o tom médio do quadro mudou em relação ao anterior, por canal (0–255). Positivo = mais quente/claro naquele canal.
- **Caixa do cachorro:** maior mancha que difere do fundo creme (fundo = mediana da moldura de 12 px), sem a sombra do chão. `y` = topo (orelhas), `alt.` = altura, `x` = faixa horizontal, tudo em pixels do quadro 720×1280. A borda esquerda às vezes encosta na sombra da parede curva, então **x é aproximado**; `y` e `alt.` são confiáveis.
- **Borboleta:** centro da 2ª maior mancha, quando está no alto do quadro (`n/d` = não detectada com segurança).
- **Limiares de salto** (qualquer um marca o par): imagem > **7.8** (2× a mediana) · altura do cachorro muda > **10%** · topo da cabeça anda > **40 px** · cor muda > **4.0** num canal.
- **Gravidade:** GRAVE = imagem > 15 ou altura > 20% · médio = imagem > 10, altura > 12% ou cor > 6 · leve = o resto acima do limiar.

## Saltos encontrados (24 pares acima do limiar)

| Par | Gravidade | O que mudou |
|---|---|---|
| 11→12 | GRAVE | imagem 16.7, cabeça +61 px, cor ±14.6 |
| 19→20 | GRAVE | imagem 21.13, altura -20%, cabeça +88 px |
| 24→25 | GRAVE | imagem 15.01, altura +10%, cabeça -77 px |
| 48→49 | GRAVE | imagem 18.57, altura +22%, cabeça -86 px, cor ±4.2 |
| 55→56 | GRAVE | imagem 16.81, cor ±4.3 |
| 56→57 | GRAVE | imagem 16.03 |
| 59→60 | GRAVE | imagem 18.21 |
| 63→64 | GRAVE | imagem 24.78, altura -36%, cabeça +270 px, cor ±22.5 |
| 25→26 | médio | imagem 14.14 |
| 28→29 | médio | imagem 11.02 |
| 31→32 | médio | imagem 12.5 |
| 34→35 | médio | imagem 12.35 |
| 44→45 | médio | imagem 14.56, altura -11%, cor ±5.9 |
| 46→47 | médio | imagem 10.64 |
| 49→50 | médio | imagem 12.07, cabeça -54 px |
| 58→59 | médio | imagem 10.11 |
| 64→65 | médio | imagem 10.73, altura -14% |
| 15→16 | leve | imagem 7.88 |
| 22→23 | leve | imagem 8.03 |
| 47→48 | leve | imagem 8.45 |
| 54→55 | leve | imagem 9.16, cor ±4.3 |
| 57→58 | leve | altura -12% |
| 60→61 | leve | imagem 8.19 |
| 62→63 | leve | imagem 7.94 |

Leitura dos pares, conferida na folha de contato:

### Os quatro já conhecidos, confirmados pela medição
- **11→12** (GRAVE): Troca de tom (o quadro 12 fica bem mais claro/frio no azul: Δ azul +14,6) e o cachorro baixa ~60 px. Na rolagem: "piscada" de cor.
- **19→20** (GRAVE): Mudança de pose sem quadros intermediários: de pé (19) para o agachamento de brincadeira (20). A altura cai ~20% de uma vez.
- **48→49** (GRAVE): Sai do agachado e volta sentado/de pé num quadro só; topo da cabeça sobe ~86 px e o tom muda (azul +4,2).
- **63→64** (GRAVE): **O grave.** O cachorro esticado em pé, alcançando a borboleta (63, altura ≈ 900 px), vira o cachorro pequeno do pulo (64, altura ≈ 580 px): **encolhe ~36%**, o topo desce ~270 px e o tom esquenta muito (Δ +5,5 / +14,5 / +22,5). Falta toda a transição entre o "alcance" e o "pulo pequeno" — ou a câmera precisa recuar aos poucos ao longo de vários quadros.

### Outros saltos que a medição achou (antes desconhecidos)
- **24→25** (GRAVE): imagem 15.01, altura +10%, cabeça -77 px.
- **55→56** (GRAVE): imagem 16.81, cor ±4.3.
- **56→57** (GRAVE): imagem 16.03.
- **59→60** (GRAVE): imagem 18.21.
- **25→26** (médio): imagem 14.14.
- **28→29** (médio): imagem 11.02.
- **31→32** (médio): imagem 12.5.
- **34→35** (médio): imagem 12.35.
- **44→45** (médio): imagem 14.56, altura -11%, cor ±5.9.
- **46→47** (médio): imagem 10.64.
- **49→50** (médio): imagem 12.07, cabeça -54 px.
- **58→59** (médio): imagem 10.11.
- **64→65** (médio): imagem 10.73, altura -14%.
- **15→16** (leve): imagem 7.88.
- **22→23** (leve): imagem 8.03.
- **47→48** (leve): imagem 8.45.
- **54→55** (leve): imagem 9.16, cor ±4.3.
- **57→58** (leve): altura -12%.
- **60→61** (leve): imagem 8.19.
- **62→63** (leve): imagem 7.94.

### Trechos, para o HUNK
- **01–11** (de pé, parado): contínuo — bom, pode ficar.
- **12–19** (de pé, pata levantando): começa com a piscada de cor do 12; depois contínuo.
- **20–48** (agachamento de brincadeira, idas e vindas): é o trecho mais "sacudido" — vários saltos de imagem e de cor seguidos (pose e tom variam a cada poucos quadros, sem fio).
- **49–63** (volta a ficar de pé e se estica até a borboleta): saltos de cor em sequência (55–57) e mudança de pose em 57→58 e 59→60.
- **64–72** (pulo pequeno até o 0072 da referência): cachorro bem menor e mais baixo que todo o resto; dentro do trecho o movimento é razoável, mas **a entrada (63→64) é um corte**.

## O que pedir ao HUNK (sem retrabalho do lado do site)
1. Manter **72 quadros**, os mesmos nomes `0001.webp … 0072.webp`, 720×1280, WebP, total ≤ 2,0 MB (hoje 1,88 MB).
2. **0001 = âncora** e **0072 = pulo com a medalha**, idênticos aos de hoje.
3. Mesma câmera e mesma luz do começo ao fim: **tom geral sem saltos** (nenhum canal mudando mais de 4.0 entre vizinhos) — hoje o tom oscila entre creme, pêssego e rosado.
4. **Tamanho do cachorro mudando aos poucos**: nenhum par com a altura variando mais de 10%. Se o fim precisa do cachorro menor (o pulo), a redução vem espalhada por vários quadros (câmera recuando), não num corte.
5. **Mudanças de pose com quadros intermediários** (de pé → agachado → de pé → esticado → pulo).
6. Meta medida: diferença de imagem **≤ 7.8** em todos os pares (esta mesma régua roda de novo nos quadros corrigidos — script `tools/auditar_filme.py`; uso: `python -I tools/auditar_filme.py demos/petshop/assets/filme-1-2/m saida.json folha.webp`).

## Tabela completa, quadro a quadro

| Quadro | dif. vs anterior | Δ cor R / G / B | topo y | alt. | x | borboleta (x,y) | salto |
|---|---|---|---|---|---|---|---|
| 1 | — | — | 252 | 953 | 0–536 | 599,259 | início (âncora) |
| 2 | 1.71 | +2.0 / +0.5 / -2.0 | 242 | 964 | 0–536 | 599,259 |  |
| 3 | 1.97 | +1.9 / +0.1 / -1.7 | 242 | 964 | 0–535 | 598,260 |  |
| 4 | 1.51 | +1.5 / +0.1 / -1.3 | 242 | 964 | 0–536 | 599,259 |  |
| 5 | 2.15 | +0.9 / -0.6 / -1.3 | 241 | 970 | 0–536 | 599,260 |  |
| 6 | 2.36 | -0.1 / -0.7 / -1.4 | 241 | 968 | 0–536 | 599,260 |  |
| 7 | 2.12 | +0.0 / +0.2 / -0.3 | 241 | 967 | 9–536 | 599,260 |  |
| 8 | 2.94 | +0.2 / +0.4 / +0.0 | 241 | 936 | 11–537 | 599,260 |  |
| 9 | 2.86 | +0.2 / +0.2 / -0.6 | 241 | 936 | 11–536 | 598,260 |  |
| 10 | 3.75 | +0.1 / -0.5 / -1.4 | 242 | 935 | 3–536 | 598,260 |  |
| 11 | 2.49 | -0.2 / -1.3 / -2.7 | 242 | 935 | 12–540 | 598,260 |  |
| 12 | 16.7 | -2.2 / +4.9 / +14.6 | 303 | 874 | 0–547 | 599,259 | GRAVE: imagem 16.7, cabeça +61 px, cor ±14.6 |
| 13 | 3.07 | +1.7 / -0.6 / -2.3 | 302 | 876 | 0–547 | 599,259 |  |
| 14 | 2.82 | +1.2 / -0.4 / -1.3 | 302 | 880 | 0–547 | 599,259 |  |
| 15 | 2.96 | +0.8 / -0.8 / -1.7 | 302 | 890 | 0–548 | 599,260 |  |
| 16 | 7.88 | +1.3 / -1.5 / -2.6 | 325 | 863 | 0–551 | 599,260 | leve: imagem 7.88 |
| 17 | 2.45 | -0.4 / -0.6 / -1.7 | 325 | 867 | 23–551 | 598,260 |  |
| 18 | 2.4 | +0.0 / -0.5 / -1.3 | 325 | 872 | 26–551 | 599,259 |  |
| 19 | 1.45 | +0.2 / -0.3 / -0.9 | 325 | 872 | 31–551 | 598,259 |  |
| 20 | 21.13 | +0.2 / -0.1 / +0.3 | 413 | 701 | 37–606 | 606,349 | GRAVE: imagem 21.13, altura -20%, cabeça +88 px |
| 21 | 7.5 | +0.1 / -0.5 / -1.7 | 432 | 682 | 33–601 | 605,339 |  |
| 22 | 2.98 | -0.3 / -0.3 / -1.1 | 431 | 689 | 34–645 | 606,339 |  |
| 23 | 8.03 | -0.0 / +0.3 / -0.0 | 446 | 666 | 34–677 | 605,339 | leve: imagem 8.03 |
| 24 | 3.32 | +0.9 / +0.3 / -0.6 | 445 | 665 | 34–688 | 606,339 |  |
| 25 | 15.01 | +1.8 / +3.3 / +2.7 | 368 | 734 | 39–566 | 605,338 | GRAVE: imagem 15.01, altura +10%, cabeça -77 px |
| 26 | 14.14 | +0.5 / +1.1 / +1.2 | 386 | 731 | 34–578 | 607,354 | médio: imagem 14.14 |
| 27 | 2.1 | +0.7 / -0.5 / -0.3 | 386 | 731 | 33–577 | 607,354 |  |
| 28 | 2.56 | -0.2 / -0.4 / -0.1 | 386 | 731 | 34–583 | 607,353 |  |
| 29 | 11.02 | +0.7 / -0.6 / -0.3 | 360 | 783 | 26–572 | 607,344 | médio: imagem 11.02 |
| 30 | 2.67 | -0.3 / +0.3 / +1.3 | 360 | 783 | 25–572 | 607,344 |  |
| 31 | 5.88 | -1.5 / -1.5 / -0.6 | 360 | 781 | 22–575 | 606,344 |  |
| 32 | 12.5 | -3.0 / -3.2 / -3.2 | 377 | 778 | 18–587 | 606,344 | médio: imagem 12.5 |
| 33 | 5.38 | -1.4 / +0.1 / +0.7 | 377 | 807 | 14–681 | 606,344 |  |
| 34 | 2.97 | -1.5 / -0.0 / +1.7 | 377 | 807 | 0–682 | 607,343 |  |
| 35 | 12.35 | -3.3 / -1.1 / -0.4 | 411 | 771 | 0–672 | 607,343 | médio: imagem 12.35 |
| 36 | 4.74 | -2.1 / -1.0 / +0.5 | 410 | 772 | 0–672 | 607,343 |  |
| 37 | 1.85 | +0.7 / +0.5 / -1.0 | 413 | 769 | 0–672 | 607,343 |  |
| 38 | 1.56 | +1.1 / -0.0 / -2.3 | 413 | 769 | 0–672 | 607,343 |  |
| 39 | 1.76 | +1.0 / -0.1 / -1.6 | 412 | 770 | 0–672 | 606,343 |  |
| 40 | 1.58 | +1.2 / -0.7 / -1.2 | 411 | 770 | 0–674 | 606,343 |  |
| 41 | 1.84 | +1.2 / -1.0 / -1.5 | 408 | 774 | 0–689 | 607,344 |  |
| 42 | 3.57 | -0.1 / -0.9 / -1.8 | 407 | 814 | 0–690 | 606,334 |  |
| 43 | 3.92 | +1.4 / +0.6 / +0.4 | 407 | 785 | 0–648 | 606,334 |  |
| 44 | 1.49 | +0.5 / +0.2 / -1.1 | 409 | 783 | 0–648 | 606,334 |  |
| 45 | 14.56 | +3.0 / +5.8 / +5.9 | 422 | 696 | 26–591 | 607,334 | médio: imagem 14.56, altura -11%, cor ±5.9 |
| 46 | 4.13 | +0.5 / +2.5 / +2.7 | 422 | 694 | 23–591 | 606,334 |  |
| 47 | 10.64 | +0.3 / +2.8 / +2.7 | 439 | 677 | 27–593 | 606,334 | médio: imagem 10.64 |
| 48 | 8.45 | +0.4 / +2.4 / +1.7 | 419 | 696 | 29–587 | 606,334 | leve: imagem 8.45 |
| 49 | 18.57 | -2.7 / -3.8 / +4.2 | 333 | 846 | 25–564 | 598,260 | GRAVE: imagem 18.57, altura +22%, cabeça -86 px, cor ±4.2 |
| 50 | 12.07 | -0.2 / +0.5 / +1.1 | 279 | 901 | 31–561 | 598,260 | médio: imagem 12.07, cabeça -54 px |
| 51 | 2.35 | -0.9 / +0.9 / +1.2 | 289 | 891 | 35–561 | 598,260 |  |
| 52 | 7.11 | -2.5 / -2.2 / -2.0 | 288 | 896 | 8–584 | 599,260 |  |
| 53 | 6.66 | -2.3 / -1.2 / -0.5 | 289 | 894 | 0–621 | 599,259 |  |
| 54 | 3.61 | -2.6 / -1.9 / +0.4 | 289 | 894 | 0–621 | 599,259 |  |
| 55 | 9.16 | +4.3 / +3.4 / +1.8 | 288 | 896 | 0–621 | 599,259 | leve: imagem 9.16, cor ±4.3 |
| 56 | 16.81 | +4.3 / +3.6 / +2.5 | 279 | 908 | 0–621 | 599,259 | GRAVE: imagem 16.81, cor ±4.3 |
| 57 | 16.03 | +3.3 / +3.0 / +2.7 | 239 | 943 | 0–574 | 599,260 | GRAVE: imagem 16.03 |
| 58 | 3.48 | +1.8 / +0.5 / +0.4 | 239 | 834 | 82–576 | n/d | leve: altura -12% |
| 59 | 10.11 | +0.5 / +0.6 / +0.4 | 239 | 831 | 47–660 | n/d | médio: imagem 10.11 |
| 60 | 18.21 | +1.0 / +2.2 / +2.9 | 214 | 844 | 58–648 | 599,260 | GRAVE: imagem 18.21 |
| 61 | 8.19 | +0.1 / +0.8 / +0.7 | 201 | 874 | 49–653 | 593,247 | leve: imagem 8.19 |
| 62 | 5.4 | +0.5 / +2.0 / +3.1 | 200 | 881 | 51–660 | 593,237 |  |
| 63 | 7.94 | +0.7 / +0.5 / +0.6 | 194 | 901 | 65–631 | 585,218 | leve: imagem 7.94 |
| 64 | 24.78 | +5.5 / +14.5 / +22.5 | 464 | 579 | 86–569 | 606,413 | GRAVE: imagem 24.78, altura -36%, cabeça +270 px, cor ±22.5 |
| 65 | 10.73 | -0.4 / -1.6 / -0.6 | 495 | 499 | 164–536 | n/d | médio: imagem 10.73, altura -14% |
| 66 | 6.94 | -0.1 / -1.6 / -2.2 | 487 | 504 | 141–544 | n/d |  |
| 67 | 1.63 | -0.1 / -1.0 / -1.4 | 488 | 502 | 141–544 | n/d |  |
| 68 | 7.44 | -1.2 / -0.9 / +0.1 | 465 | 517 | 97–545 | 605,413 |  |
| 69 | 1.86 | -0.9 / +0.0 / +0.3 | 464 | 518 | 96–544 | 605,413 |  |
| 70 | 3.17 | -0.1 / +0.7 / +0.6 | 462 | 513 | 95–545 | 605,413 |  |
| 71 | 5.92 | -1.8 / -1.9 / -1.9 | 462 | 517 | 65–572 | 605,413 |  |
| 72 | 7.21 | -1.2 / -1.6 / -1.8 | 447 | 536 | 51–588 | 601,443 |  |

---

## Filme novo (22/12/2026): vídeo contínuo real, 72 quadros do HUNK

- Origem: `filme-patinhas/` entregue pelo dono (q001–q072, 720×1280, 6,8 MB; vídeo de 10 s). O vídeo .mp4 de referência não estava no disco, então a comparação foi feita contra os quadros extraídos dele.
- Conteúdo: protagonista com coleira de tricô e medalha dourada; olha → brinca com a borboleta (q001–~q036) → senta (~q037–q072). **Não há ergue → pula → pousa no material.**
- Fluidez (diferença média absoluta, cinza, 720×1280):
  - originais: mediana 17,12, maior passo 33,46, **1,95× a mediana** (confere com a auditoria do HUNK);
  - comparando cada passo com os 5 vizinhos de cada lado: maior razão **1,6×** (passo 59→60).
- Orçamento (SKILL-04, cena mobile ≤ 2,5 MB): recomprimidos para **540×960, WebP q30 = 2,43 MB** (antes 6,8 MB). Nos comprimidos, a mediana cai para 15,33 porque a compressão apaga ruído da parte parada; o maior passo continua igual (32,85), o que dá 2,14× pela régua global. O movimento não mudou.
- Memória (SKILL-28): 12 quadros abertos × 540×960×4 ≈ 25 MB.
- Navegador, 390×844, rolagem lenta ida e volta: 72/72 quadros vistos, maior salto 1, 0 erros, ~60 fps confirmados antes de medir.
