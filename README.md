# 🍿 TeteuFlix

> Sua Netflix pessoal do cinema: os filmes em cartaz nos **Cinemark de Aracaju**
> (Shopping Jardins + RioMar) numa plataforma estilo streaming, com sessões,
> mapa da sala e a poltrona em **3D 360°** antes de você sair de casa.

O TeteuFlix nasceu como um projeto pessoal para responder a uma pergunta
simples — *"o que está passando no cinema hoje, e onde eu sento?"* — sem
precisar navegar pelo site de cada shopping. Você abre, vê o catálogo em
fileiras como num streaming, escolhe o filme, confere as sessões dos dois
cinemas, clica numa poltrona do mapa da sala e gira a poltrona em 3D para
ver todos os ângulos dela.

## ✨ Funcionalidades

- **Catálogo estilo Netflix** — tema escuro, filme em destaque no topo e
  fileiras de **Estreias da semana**, **Em cartaz** e **Em breve**.
- **Detalhe completo do filme** — pôster, sinopse, duração, classificação
  indicativa, direção, elenco, trailer e botão para comprar o ingresso na
  página oficial.
- **Sessões dos dois cinemas** — Cinemark Shopping Jardins e Cinemark RioMar
  Aracaju, com data, sala e formato (DUB, LEG, 3D, VIP, INF…).
- **Busca e filtros** — por título, por cinema e por gênero.
- **Minha lista** — marque o que você quer assistir.
- **Já assisti** — diário pessoal com nota de 1 a 5 estrelas e comentário,
  salvo no seu navegador (`localStorage`).
- **Mapa da sala** — fileiras com letras e numeração das poltronas,
  corredores, portas de entrada/saída, saída de emergência sinalizada e
  lugares de acessibilidade. Poltronas livres em **branco**, reservadas em
  **vermelho** e a selecionada em destaque **âmbar**.
- **Poltrona em 3D de verdade** — qualquer poltrona que você selecionar no
  mapa (A6, F8, qualquer uma) abre um modelo 3D da poltrona vermelha do
  cinema: **arraste para girar 360°**, use o **rolamento do mouse ou a pinça**
  para dar zoom. Ela gira sozinha de leve e pausa quando você interage.
- **Vista da tela** — modo que mostra como a tela fica a partir da fileira
  da poltrona escolhida.

## ⚠️ Sobre a ocupação das poltronas

A ocupação exibida no mapa da sala (quais poltronas aparecem reservadas) é
uma **simulação visual**, gerada localmente para demonstrar a experiência —
**não é a disponibilidade real de venda**. O Cinemark Brasil não publica a
ocupação dos assentos fora do fluxo de compra (não há API pública aberta;
o portal de desenvolvedores é fechado com credenciais). Para conferir e
comprar de verdade, use o botão de ingresso, que leva à página oficial.

O mesmo vale para o catálogo: os filmes e horários vêm de um **arquivo de
dados versionado no projeto** (`src/data/catalog.json`), atualizado a partir
da programação pública dos dois shoppings. Confira sempre o horário final na
página oficial antes de ir ao cinema.

## 🛠️ Stack

- [React](https://react.dev) + [TypeScript](https://www.typescriptlang.org)
- [Vite](https://vite.dev) como bundler e servidor de desenvolvimento
- [Three.js](https://threejs.org) para a poltrona 3D (modelo procedural +
  `OrbitControls`)
- CSS próprio, sem framework de UI
- `localStorage` para Minha lista / Já assisti (sem backend, sem login)

## 🚀 Como rodar

Pré-requisito: [Node.js](https://nodejs.org) 20 ou mais novo.

```bash
# instalar as dependências
npm install

# rodar em desenvolvimento (http://localhost:5173)
npm run dev

# gerar a build de produção em dist/
npm run build

# pré-visualizar a build de produção
npm run preview
```

## 📁 Estrutura do projeto

```
teteuflix/
├── index.html              # página base
├── public/                 # arquivos estáticos (se houver)
├── src/
│   ├── main.tsx            # entrada da aplicação
│   ├── App.tsx             # composição das telas
│   ├── styles.css          # tema escuro e layout
│   ├── types.ts            # tipos do catálogo e das marcas pessoais
│   ├── data/
│   │   └── catalog.json    # seed do catálogo (filmes e sessões)
│   ├── lib/
│   │   ├── catalog.ts      # leitura e filtros do catálogo
│   │   ├── marks.ts        # Minha lista / Já assisti (localStorage)
│   │   └── seats.ts        # layout da sala e simulação de ocupação
│   └── components/
│       ├── MovieRow.tsx    # fileira de filmes
│       ├── MovieCard.tsx   # card do filme
│       ├── MovieDetail.tsx # detalhe + sessões
│       ├── SeatMap.tsx     # mapa da sala
│       └── SeatViewer3D.tsx# poltrona 3D 360° + vista da tela
├── package.json
└── README.md
```

## 🎬 Atualizando o catálogo

O catálogo é um seed em `src/data/catalog.json` com a data da última
atualização registrada no próprio arquivo (`updatedAt`). O seed atual foi
coletado da programação pública dos dois shoppings em **17/12/2026** e traz
**8 filmes e 182 sessões**. Para atualizar:

1. Consulte a programação pública dos Cinemark Shopping Jardins e RioMar
   Aracaju (a grade vira às quintas-feiras).
2. Atualize filmes e sessões no JSON, mantendo o mesmo formato.
3. Ajuste o campo `updatedAt` e faça o commit.

Nunca invente filmes ou horários: só entra no catálogo o que constar na
programação pública dos cinemas.

## 🌿 Branches

O projeto foi construído em branches empilhadas, cada uma compilando:

1. `main` — scaffold, README e shell da home
2. `feature/catalogo-cinemark` — seed do catálogo, fileiras, detalhe do
   filme, sessões, busca e filtros
3. `feature/mapa-poltrona-3d` — mapa da sala e poltrona 3D 360°
4. `feature/minha-lista` — Minha lista, Já assisti com nota e comentário

## 🗺️ Roadmap

- [ ] Atualização automática do catálogo toda quinta-feira
- [ ] Alerta de estreia para filmes da Minha lista
- [ ] Legenda das siglas de sessão (INF, DUB, LEG, VIP)
- [ ] Outros cinemas além dos dois de Aracaju
- [ ] Ocupação real das poltronas, se um dia houver uma fonte oficial aberta

## 📄 Licença e avisos

Projeto pessoal, feito para estudo e uso próprio. O TeteuFlix **não tem
vínculo com a Cinemark**; nomes de filmes, pôsteres e trailers pertencem aos
seus respectivos detentores. A compra de ingressos acontece sempre nos
canais oficiais.
