# Clipes do Patinhas — onde deixar e como gravar

Coloque os clipes **nesta pasta** (`assets/src/patinhas-clipes/`). Ela não vai para o ar (`.vercelignore`).

## Como gerar cada clipe
- **O filhote:** o mesmo dos capítulos 1–2. Referência: `qa/portao-demos-26-12/cachorro-fonte-verde.png`.
- **Fundo:** verde **#00B140**, liso e igual de ponta a ponta, sem chão, sombra, degradê, objetos ou borboleta.
- **Câmera:** parada, sem zoom nem tremor.
- **Ação:** o filhote anda de lado, da esquerda para a direita.
- **Corpo sempre inteiro no quadro:** os quadros em que ele encosta na borda do vídeo, entrando ou saindo, são descartados pelo script.
- **Luz:** neutra e quente no pelo, sem verde refletido no filhote.
- **Formato:** MP4 ou MOV, 720p ou mais, de 3 a 6 segundos por clipe, sem áudio.

Dê nomes pela ordem da história: `01-anda.mp4`, `02-...`.

## O que acontece depois
```
python tools/recorte_chroma.py assets/src/patinhas-clipes/*.mp4 --seguir --saida assets/src/patinhas-recorte --ffmpeg CAMINHO/ffmpeg.exe
```

O script faz o seguinte:
- **Recorte:** `chromakey` + `despill` no FFmpeg, com saída `yuva444p`.
- **Borda:** recolhe a borda em 3px, o que tira a linha cinza que fica no pelo.
- **Janela:** acompanha o filhote, com o chão fixo.
- **Saída:** quadros WebP com alfa, de 448px de largura.
- **Conferência de cada quadro:**
  - verde na borda;
  - transparência fantasma;
  - buraco no corpo;
  - pontos soltos;
  - cantos opacos.
- **Peso:** soma tudo contra o orçamento de 2,5 MB do celular.

Ao final, ele grava `relatorio-recorte.json` e uma folha de conferência sobre o creme da página e sobre um fundo escuro.
