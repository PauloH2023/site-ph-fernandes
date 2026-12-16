# AVISO — Etapa 6 (16/12/2026, noite)

## NAO fazer deploy desta branch antes de restaurar 1 arquivo

Na noite de 16/12, um teste de subida de arquivo binario pelo conector do GitHub gravou `frames/hero/mobile/0061.webp` como TEXTO (base64 literal, 15.928 bytes) em vez do WebP comprimido (11.944 bytes). O conector so escreve texto — binario nao passa por ele.

- Commit do teste: 0855a2d9 (quadro corrompido) — o deploy de previa gerado DESTE commit tem 1 quadro quebrado no hero/mobile.
- A previa boa continua sendo a do commit 18830ff (Etapa 5).
- O site oficial (main) NAO foi tocado.

## Correcao (1 minuto, no git local)

Restaurar o arquivo a partir do pacote da Etapa 6 (zip no Google Drive do PH, pasta Projetos: `etapa6-pacote-subida.zip`) ou do commit 18830ff:

    git checkout 18830ff -- frames/hero/mobile/0061.webp

## Subida completa da Etapa 6 (quando for fazer)

O pacote verificado esta no zip do Drive: 580 quadros comprimidos (q30, total 14,2 MB -> 10,0 MB) + os 3 manifests com `version` nova (1797457857). Ordem: 1 commit por cena, hero primeiro, manifest junto com os quadros da mesma cena. Depois dos commits, apagar este AVISO.
