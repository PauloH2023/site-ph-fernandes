# Relatório — Tema marinho + dourado do LYRA ONE (15/12/2026)

**Status:** troca de cores feita e enviada na branch `feat/tema-navy-gold` do repositório `PauloH2023/lyra-finance-compass` (commits `4709989` e `fab5ac1`, sobre a main `0cc6cce`). **O PR não foi aberto: travou no acesso, ver "Onde travou" item 1.** Não houve merge nem publicação, e o site em produção não foi tocado.

## Passo a passo
1. **Especificação** `ph-briefs/TAREFA-CLAUDE-TEMA-NAVY-GOLD.md`: lida inteira (280 linhas).
2. **Biblioteca PH-AI-SKILLS-LIBRARY** (clone local atualizado, `42e125d`): lidos o `INDICE.md` e os pacotes `design-premium-claude` e `ferramentas-trabalho`. Apliquei a SKILL-01 (Git/GitHub): branch nomeada, `git add` arquivo por arquivo com revisão do diff, PR com o que mudou, por quê e como testar, e merge só pelo PH. A SKILL-02 confirma o marinho + dourado como marca. Não houve conflito com a especificação.
3. **Clone:** `C:\Users\Lidiane e Bárbara\workspace\lyra-finance-compass`, fora da pasta do site. Deu certo. A main estava exatamente em `0cc6cce` (merge do PR #79), como a especificação pede.
4. **Branch:** `feat/tema-navy-gold`, criada a partir da main. Todo o trabalho foi feito só nela.
5. **Prints ANTES** → troca de cores → **testes** → **prints DEPOIS** → commits → envio da branch.

## O que mudou, arquivo por arquivo (só valores de cor)
| Arquivo | O que mudou |
|---|---|
| `public/lyra/css/style.css` (24 trocas) | **Escuro (Visual 2.0):** `--bg` `#0A0E14`→`#0B1F3A`; `--panel/--panel2` `#121822`→`#10294D`; `--line` `#1F2937`→`#1E3A5F`; `--muted` `#9BA7B9`→`#A8B8CC`; `--gold` `#D9B866`→`#C9A227`; `--blue/--blue2` `#5B9BFF`→`#C9A227`; `--primary-solid` `#3F7FE0`→`#C9A227`; tonal `rgba(91,155,255,.14)`/`#A9CBFF`→`rgba(201,162,39,.14)`/`#E7C766`. **Claro:** `--text` `#121826`→`#0B1F3A`; `--gold` e `--blue` →`#8C6D1F`; `--primary-solid` `#2F6FD6`→`#0B1F3A`; tonal dourado com texto `#8C6D1F`. **Herói da home:** azul royal (`#2F6FD6`/`#1F4FA3`) → gradiente `#0B1F3A→#16305A`, com o círculo de brilho em dourado discreto. **Gráficos:** série 1 e "positivo" → `#C9A227` (demais séries mantidas). **Pontuais:** caixas de entrada, barra inferior, hover de menu, chip de data, botão "Falar lançamento", barra da Missão Liberdade, piscar dos alertas, aviso (toast) do claro. **Token novo `--on-accent`:** cor do texto sobre o primário (navy no escuro, branco no claro), para o botão dourado ficar com texto navy, como pede a especificação. Sucesso e erro mantidos. |
| `src/styles.css` (13 trocas) | Tokens oklch da casca React. **Escuro:** fundo navy `oklch(0.239 0.058 256.7)`; primário, `--ring` e `--brand` dourado `oklch(0.728 0.138 89.7)` com texto navy; superfície elevada `#16305A`; borda e campo `#1E3A5F`; texto suave `#A8B8CC`; `--auth-surface` `#10294D`; `--auth-warning` dourado. **`--card`/`--popover` completados**, mais os respectivos `-foreground`. **Claro:** tinta, primário, `--ring` e `--brand` em navy; aviso `#8C6D1F`. **Login Afterglow:** `.auth-visual` `#0E1B33→#163055` passou a `#0B1F3A→#16305A`; `.auth-pass` `#12233F→#1B3A66` passou a `#0E2242→#16305A`; detalhes azul-claros do painel (rótulo, itálico do título, selo, ponto e brilho) → dourado. As conversões oklch foram calculadas e conferidas: dão exatamente os valores da especificação. |
| `src/lyra/plans.css` (7 trocas) | `--plans-*` → navy/dourado (`bg #0b1f3a`, `panel #10294d`, `line #1e3a5f`, `muted #a8b8cc`, `blue #c9a227`, tonal dourado, texto de destaque `#e7c766`). Selo "mais popular": dourado com texto navy. Fundo da página e link "voltar" acompanham. Claro: texto `#0b1f3a` e destaque `#8c6d1f`. |
| `src/components/auth/AuthScreen.tsx` | Só o contorno das 2 moedas do `AuthArt`: `#C9921C`→`#C9A227` (linhas 83 e 84). Desenho, animação e lógica intocados. |
| `public/manifest.webmanifest`, `public/lyra/manifest.json` | `background_color`/`theme_color` `#0A0E14`→`#0B1F3A`. |
| `src/lyra/theme.js` | Só `THEME_COLORS.dark`: `#0A0E14`→`#0B1F3A`. |
| `src/routes/__root.tsx` | Só o `content` da meta `theme-color`: `#0A0E14`→`#0B1F3A`. |

Total: 8 arquivos, 84 linhas adicionadas e 80 removidas. Conferido no diff: **toda linha alterada contém só valor de cor**. Nenhum arquivo proibido foi tocado: entitlements, billing/Stripe, lógica de auth/PIN/MFA, `app.js`, textos, rotas, traduções, testes e ícone.

## Prints (390×844, mesmo estado no antes e no depois)
Pasta `prints-tema/` dentro do repositório do LYRA, enviada num commit separado (`fab5ac1`), com README explicando o método:
- `antes-` e `depois-` de: `login-escuro`, `home-escuro`, `home-claro`, `dividas-escuro`, `relatorios-escuro` (+ `relatorios-escuro-inteira`, a página toda), `objetivos-escuro`, `planos-escuro` → **16 imagens**.
- **Método:** relógio fixo em 15/12/2026 20h. O login é a rota `/` deslogada. As telas internas foram montadas como o `CloudDashboard` monta, com dados fictícios ("Exemplo") no navegador, sem conta e sem nuvem. Nenhum erro de JS em nenhuma tela.

## Testes (as mesmas checagens do CI)
- Tipos (`tsc --noEmit`): OK.
- Testes (vitest): **295 de 295 passando**, com as trocas.
- Build de produção (`vite build`): OK.
- Nenhum teste fixa cor; nenhum teste foi alterado.

## Onde travou (anotado e pulado, sem improviso)
1. **PR não aberto.** O conector do GitHub responde 404 para este repositório, tanto para abrir quanto para listar PRs: ele não tem acesso ao `lyra-finance-compass`. O `gh` não está instalado. A alternativa seria tirar o token guardado do git para chamar a API, e isso eu não fiz. **Para abrir (1 clique):** https://github.com/PauloH2023/lyra-finance-compass/compare/main...feat/tema-navy-gold?expand=1. A descrição completa está no Anexo, abaixo, pronta para colar: título, tabela por arquivo, prints lado a lado, como testar e os pontos de decisão. Para eu conseguir abrir sozinho da próxima vez: dar ao conector do GitHub no claude.ai acesso a esse repositório.
2. **Servidor do app não subia no Windows.** O plugin `@lovable.dev/mcp-js` compara caminho com `/` contra caminho com `\`. Corrigi a comparação **só dentro de `node_modules`** desta máquina (não versionado, original guardado em `vite.js.orig`), para tirar os prints. Nada disso entrou no commit. No CI (Linux) o problema não existe.
3. **Testes no Node 26 desta máquina:** 25 testes de `localStorage` falham **também na main sem a mudança**, porque o `localStorage` embutido do Node conflita com o jsdom. Com `NODE_OPTIONS=--no-experimental-webstorage`, passam 295/295. O CI usa o bun e não é afetado. Não mexi nos testes.
4. **Arquivos gerados pelo servidor** (`routeTree.gen.ts`, `mcp.ts`, `oauth-protected-resource.ts`) foram regenerados durante os prints. Restaurei os três; ficaram fora do commit, e o clone está limpo.
5. **CI do GitHub ainda não rodou:** ele dispara com o PR (`on: pull_request`), que não foi aberto.

## Pontos para decisão do PH (não mexi)
1. **Logo do topo:** a seta azul é um SVG em `src/lyra/ui.js`, fora da lista de arquivos permitidos. Continua azul (aparece nos prints DEPOIS).
2. **Gráficos:** a série 1 dourada ficou parecida com a série 4 âmbar (`#f2a600`/`#d28e05`). Vale conferir num gráfico com 4 séries.
3. **Arte do login:** só `#C9921C` mudou, como manda a especificação. Os traços `#0E1B33`, `#2F6FD6`, `#163055` e `#D9A21E` do desenho continuam.
4. **Interpretações dos papéis da seção 2** (casos sem valor explícito):
   - tonal do tema claro em dourado com texto `#8C6D1F`;
   - herói marinho também no tema claro;
   - caixas de entrada `#0B1F3A` com borda `#1E3A5F`;
   - detalhes azul-claros do painel do login (título em itálico, rótulo, selo, ponto e brilho) passaram ao dourado, no papel de "destaque";
   - os `-foreground` de card/popover foram completados junto com `--card`/`--popover`.
5. **Branches antigas** `tema-marinho-dourado` e `prints-tema-marinho-dourado` (tentativa de 13/12, sobre uma main mais velha) e `tema-botao` continuam no repositório, intocadas.
6. **A pasta `prints-tema/`** vai junto se o PR for mesclado como está. Como está num commit separado, dá para tirá-la antes do merge, se o PH preferir.

---

## Anexo — descrição pronta do PR (colar no GitHub)

**Título:** Tema da marca: marinho #0B1F3A + dourado #C9A227 (só cores)

**Não mesclar sem o OK do PH comparando os prints.**

### O que mudou
Troca só de valores de cor (e dos tokens que carregam essas cores), conforme `TAREFA-CLAUDE-TEMA-NAVY-GOLD.md` (seções 2 e 3). Layout, textos, lógica, planos/cobrança, login/PIN/MFA, rotas, traduções, testes e ícone continuam intocados. Por arquivo: ver a tabela "O que mudou" acima (copiar igual).

### Antes × depois (390px)
| Tela | Antes | Depois |
|---|---|---|
| Login | ![](prints-tema/antes-login-escuro.png?raw=true) | ![](prints-tema/depois-login-escuro.png?raw=true) |
| Início (escuro) | ![](prints-tema/antes-home-escuro.png?raw=true) | ![](prints-tema/depois-home-escuro.png?raw=true) |
| Início (claro) | ![](prints-tema/antes-home-claro.png?raw=true) | ![](prints-tema/depois-home-claro.png?raw=true) |
| Dívidas | ![](prints-tema/antes-dividas-escuro.png?raw=true) | ![](prints-tema/depois-dividas-escuro.png?raw=true) |
| Relatórios | ![](prints-tema/antes-relatorios-escuro.png?raw=true) | ![](prints-tema/depois-relatorios-escuro.png?raw=true) |
| Objetivos | ![](prints-tema/antes-objetivos-escuro.png?raw=true) | ![](prints-tema/depois-objetivos-escuro.png?raw=true) |
| Planos | ![](prints-tema/antes-planos-escuro.png?raw=true) | ![](prints-tema/depois-planos-escuro.png?raw=true) |

(Os caminhos relativos funcionam na descrição do PR do próprio repositório. Se não aparecerem, troque `prints-tema/` por `https://github.com/PauloH2023/lyra-finance-compass/blob/fab5ac1fbfe082a49fe62798b27da1e53d6d2146/prints-tema/`.)

### Como testar
- Abrir a prévia da branch no celular, nos temas escuro e claro: login, Início, Dívidas, Mais › Relatórios, Finanças › Objetivos e Mais › Planos.
- Local: `tsc --noEmit` OK; 295/295 testes; `vite build` OK. (Com Node 26 no Windows, rodar os testes com `NODE_OPTIONS=--no-experimental-webstorage`; a main sem esta mudança tem o mesmo comportamento.)

### Pontos para decisão
Os itens 1 a 6 da seção "Pontos para decisão do PH" acima.

🤖 Generated with [Claude Code](https://claude.com/claude-code)
