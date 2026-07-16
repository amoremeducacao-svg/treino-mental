# Treino Mental

App de treino de raciocínio, memória e atenção — feito para usar no celular.

**Abrir:** https://amoremeducacao-svg.github.io/treino-mental/

## O que ele faz

- **Treino do dia** — 10 exercícios misturados, uns 5 minutos.
- **6 temas** — sequências numéricas, raciocínio com figuras, memória, analogias verbais, atenção e cálculo mental.
- **Simulado** — 20 questões com tempo, no estilo dos testes de QI, com resultado por tema no final.
- **Progresso** — dias treinados, aproveitamento e nível de cada tema.

A dificuldade sobe sozinha: acertando 80% ou mais, o nível sobe; errando muito, ele desce.
Os exercícios são gerados na hora, então nunca acabam.

## Importante

Isto é **treino, não é exame**. O app não mede QI e não diagnostica nada.

## Como funciona por dentro

Site estático, sem instalação e sem servidor: HTML, CSS e JavaScript puro.
Funciona offline (PWA) e pode ser instalado na tela inicial do celular.
Todos os dados ficam só no aparelho (`localStorage`) — nada é enviado para lugar nenhum.

- `js/exercicios.js` — os geradores de exercício
- `js/store.js` — histórico, níveis e ofensiva de dias
- `js/app.js` — telas e rodadas
- `sw.js` — o modo offline

**Ao publicar qualquer mudança, suba a versão do `CACHE` em `sw.js`** (ex.: `treino-v1` → `treino-v2`),
senão o celular continua abrindo a versão antiga que ficou salva.
