# Site PH Fernandes — contexto do projeto (ler ANTES de explorar)

Site flagship da empresa PH Fernandes — phfernandes.dev.br. Este arquivo existe pra você NÃO gastar etapas explorando: leia ele, o `PENDENCIAS.md` e o `CHECKLIST-ANTI-CARA-DE-IA.md`, e vá direto ao trabalho.

## Stack
- **HTML + CSS + JS puro, sem framework e sem bundler** — NÃO introduzir build, Vite ou framework sem ordem expressa do dono
- Animação: **GSAP + ScrollTrigger** (em `vendor/`) · Deploy: Vercel (`vercel.json`)

## Estrutura (branch de trabalho: `reconstrucao`)
`index.html` a página · `css/` estilos · `js/` scripts · `assets/` imagens · `frames/` quadros dos filmes · `demos/` demos de cliente · `qa/` conferências · `tools/` utilidades

## Marca
- **PH FERNANDES** por extenso · Monograma **dourado sobre marinho**
- **Mobile primeiro (80/20)** — o juiz do site é o **Chrome no iPhone do dono**, nunca o desktop nem o Safari

## A técnica do filme (regra de ouro)
- Personagem **RECORTADO, sem fundo**, andando **SOBRE** as cenas da página: canvas fixo só do personagem + timeline do GSAP ScrollTrigger conforme a rolagem
- **NUNCA** filme com fundo embutido (personagem colado na cena) — foi o erro da v1
- Orçamento do filme no mobile: **≤ 2,5 MB** no total

## Regras da casa
- **NUNCA merge pra `main` e NUNCA mexer em DNS** sem aprovação expressa do dono — a prévia vive na branch `reconstrucao`
- Textos finais passam pelo revisor · Antes de entregar, rodar o `CHECKLIST-ANTI-CARA-DE-IA.md` (nada com cara de IA)
- Código comentado e organizado — o dono, leigo, precisa achar qualquer coisa sem ajuda
