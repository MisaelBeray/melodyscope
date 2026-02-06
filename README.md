# MelodyScope

Analise suas playlists do Spotify sem precisar de login. Exporte o CSV pelo [Exportify](https://exportify.net) e visualize estatísticas detalhadas sobre colaboradores, duração e faixas.

![Next.js](https://img.shields.io/badge/Next.js-16-black?logo=next.js)
![React](https://img.shields.io/badge/React-19-blue?logo=react)
![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?logo=typescript)
![Tailwind CSS](https://img.shields.io/badge/Tailwind_CSS-4-38bdf8?logo=tailwindcss)

## Screenshots

<details>
<summary>Home</summary>

Upload de CSV com drag-and-drop, sem necessidade de login.

</details>

<details>
<summary>Dashboard</summary>

- Cards com total de musicas, duracao total e colaboradores com foto de perfil
- Grafico de barras com musicas por colaborador
- Busca com debounce e filtro por colaborador
- Lista completa de faixas com paginacao

</details>

## Funcionalidades

- **Upload de CSV** — Drag-and-drop ou seletor de arquivo para CSVs exportados pelo [Exportify](https://exportify.net)
- **Dashboard de estatisticas** — Total de musicas, duracao total em horas, numero de colaboradores
- **Perfil dos colaboradores** — Nome e foto de perfil extraidos automaticamente do Spotify (scraping server-side)
- **Musicas por colaborador** — Barras de progresso mostrando a contribuicao de cada pessoa
- **Busca com debounce** — Pesquisa por nome da musica, album ou artista com delay de 300ms
- **Filtro por colaborador** — Chips clicaveis para filtrar a lista por quem adicionou
- **Lista paginada** — Exibicao de 25 faixas por vez com botao "mostrar mais"
- **100% client-side** — Dados ficam apenas no navegador (sessionStorage), nenhum dado e enviado para servidores

## Stack

| Camada | Tecnologia |
|---|---|
| Framework | [Next.js 16](https://nextjs.org) (App Router) |
| UI | [React 19](https://react.dev) + [TypeScript 5](https://typescriptlang.org) |
| Estilizacao | [Tailwind CSS 4](https://tailwindcss.com) + [shadcn/ui](https://ui.shadcn.com) |
| Componentes | [Radix UI](https://radix-ui.com) + [Lucide Icons](https://lucide.dev) |
| CSV Parsing | [PapaParse](https://papaparse.com) |
| Scraping | `fetch` nativo com User-Agent do Googlebot para SSR do Spotify |

## Como usar

### 1. Exportar sua playlist

Acesse o [Exportify](https://exportify.net), conecte sua conta Spotify e exporte a playlist desejada em CSV.

### 2. Rodar o projeto

```bash
# Clonar o repositorio
git clone https://github.com/seu-usuario/melodyscope.git
cd melodyscope

# Instalar dependencias
npm install

# Rodar em desenvolvimento
npm run dev
```

Acesse [http://localhost:3000](http://localhost:3000) e envie o arquivo CSV.

### 3. Build para producao

```bash
npm run build
npm start
```

## Estrutura do projeto

```
app/
  page.tsx                    # Home com upload de CSV
  analyze/page.tsx            # Dashboard de analise
  api/spotify-user/[id]/      # Scraper de perfil do Spotify
components/
  welcome-hero.tsx            # Hero da home com upload
  csv-upload.tsx              # Componente de drag-and-drop
  contributor-avatars.tsx     # Avatares dos colaboradores
  tracks-per-user.tsx         # Barras de musicas por usuario
  track-filters.tsx           # Busca + filtro por colaborador
  track-list.tsx              # Lista paginada de faixas
  ui/                         # Componentes shadcn/ui
hooks/
  use-debounce.ts             # Hook de debounce generico
lib/
  csv.ts                      # Parser de CSV e tipos
  utils.ts                    # Utilitarios (cn)
```

## Como funciona o scraper

O Spotify serve HTML completo (SSR) para crawlers de busca. A API route `/api/spotify-user/[id]` faz um `fetch` para `open.spotify.com/user/{id}` com `User-Agent: Googlebot` e extrai nome e foto de perfil das meta tags `og:title` e `og:image` via regex. Um cache em memoria (1h TTL) evita requests repetidos.

## Licenca

MIT
