# Modelo de portfólio para desenvolvedores

Modelo **white label** e open source de portfólio pessoal para desenvolvedores,
designers e freelancers. Site estático em HTML, CSS e JavaScript puro, com
cenas 3D em Three.js (via CDN) e conteúdo **pré-renderizado** para SEO e para
robôs de IA.

Todos os dados que vêm no modelo (nome, contatos, experiências e projetos) são
**fictícios**. Troque pelos seus em um único arquivo e rode o build.

## Para quem é

- Quem quer um portfólio rápido, bonito e sem framework para manter.
- Quem precisa de páginas indexáveis por projeto, dados estruturados e
  `llms.txt` sem configurar nada.
- Quem quer trocar nome, cores e contato em um lugar só.

## Recursos

- Hero com cena 3D (núcleo animado + partículas) e galeria de projetos em
  órbita 3D, com alternância para grade.
- Página própria por projeto em `/pt/projetos/<slug>/`, com modal na home.
- Seções de sobre, serviços, processo, stack (com esfera de palavras),
  trajetória, perguntas frequentes e contato.
- Formulário de contato que valida os campos e abre o e-mail do visitante.
- SEO técnico: canonical, Open Graph, JSON-LD (`Person`, `WebSite`,
  `ProfessionalService`, `ItemList`, `FAQPage`, `CreativeWork`,
  `BreadcrumbList`), `sitemap.xml`, `robots.txt` e `llms.txt` gerados.
- Acessibilidade: `prefers-reduced-motion` desliga o 3D e as animações, sem
  WebGL o site cai na grade, cards são links reais e as perguntas usam
  `<details>` nativo.

## Stack

- HTML5, CSS3 e JavaScript (ES Modules), sem bundler e sem dependências npm.
- [Three.js](https://threejs.org/) 0.169 carregado do jsDelivr por import map.
- Node.js 18+ apenas para rodar o gerador estático (`tools/build.mjs`).

## Como rodar

Os módulos ES **não funcionam abrindo o arquivo direto** (`file://`). Suba um
servidor estático na raiz do projeto, por exemplo:

```bash
python -m http.server 8787
# ou
npx serve -l 8787
```

E acesse `http://localhost:8787/pt/`.

## Como personalizar a marca

Tudo fica em **`assets/js/data.pt.js`**:

| Export      | O que controla |
|-------------|----------------|
| `BRAND`     | Nome, iniciais, cargo, domínio (`siteUrl`), cores, logo, e-mail, telefone, WhatsApp, LinkedIn, GitHub, cidade, idiomas, textos do topo e do "Sobre", currículo |
| `PROJECTS`  | Projetos da grade, da órbita 3D e das páginas individuais |
| `SERVICES`  | Cards de serviços |
| `TIMELINE`  | Trajetória profissional |
| `SKILLS`    | Barras de habilidades |
| `CLOUD`     | Palavras da esfera 3D |
| `PROCESS`   | Etapas do processo |
| `FAQ`       | Perguntas frequentes (também viram schema `FAQPage` e `llms.txt`) |

Depois de editar, rode o build:

```bash
node tools/build.mjs
```

**Rode sempre que mexer em `data.pt.js` e antes de publicar.** O script é
idempotente e:

1. preenche os blocos `<!--build:nome--> … <!--/build:nome-->` de
   `pt/index.html` (cabeçalho, hero, sobre, seções, contato, rodapé e JSON-LD);
2. gera uma página por projeto em `pt/projetos/<slug>/` (apagando as antigas);
3. gera `assets/css/brand.css` com as cores de `BRAND.colors` e, se
   `BRAND.logo` estiver vazio, um monograma em `assets/img/logo.svg`;
4. gera `index.html` da raiz (redireciona para `/pt/`), `robots.txt`,
   `sitemap.xml` e `llms.txt`.

Dicas:

- **Cores:** mude `BRAND.colors`. O CSS e as cenas 3D leem a mesma variável
  `--a`.
- **Logo:** deixe `logo: ''` para usar o monograma, ou aponte para o seu
  arquivo (ex.: `'/assets/img/meu-logo.svg'`).
- **Contato:** um canal vazio (`whatsapp: ''`, `linkedin: ''`…) some da página.
- **Currículo:** coloque o PDF em `assets/pdf/` e informe `cv: '/assets/pdf/cv.pdf'`.
- `heroTitle` e `heroLead` aceitam HTML simples (`<em>`, `<strong>`).

### Adicionar um projeto

1. Salve a imagem em `assets/img/projetos/` (sugestão: 1440×900 para a capa e
   uma versão menor para `thumb`; SVG, WebP ou PNG).
2. Adicione um objeto em `PROJECTS`.
3. Rode `node tools/build.mjs`.

Para um projeto de **design**, use `kind: 'design'` e, se quiser, informe
`gallery` (quantidade de peças), `galleryBase` (prefixo dos arquivos, que
devem terminar em `01.webp`, `02.webp`…) e `pdf`.

### Imagem de compartilhamento

`tools/og-card.html` lê `BRAND` e monta o cartão 1200×630. Com o servidor local
no ar, gere o PNG com Chrome ou Edge em modo headless:

```bash
cp tools/og-card.html _og-tmp.html
chrome --headless=new --window-size=1200,630 --virtual-time-budget=8000 --screenshot=assets/img/og-card.png http://localhost:8787/_og-tmp.html
rm _og-tmp.html
```

### Formulário de contato

O formulário abre o cliente de e-mail do visitante (`mailto:` para
`BRAND.email`). Para receber direto num servidor, troque o bloco do `submit`
em `assets/js/main.js` por um `fetch` para o seu endpoint ou um serviço de
formulários.

## Estrutura de pastas

```
.
├── index.html               ← redireciona para /pt/ (gerado pelo build)
├── pt/
│   ├── index.html           ← modelo da home; os blocos build:* são gerados
│   └── projetos/<slug>/     ← uma página por projeto (gerada)
├── tools/
│   ├── build.mjs            ← gerador estático
│   └── og-card.html         ← fonte da imagem de compartilhamento
├── robots.txt · sitemap.xml · llms.txt   ← gerados pelo build
└── assets/
    ├── css/
    │   ├── style.css        ← estilos e tokens
    │   └── brand.css        ← cores da marca (gerado)
    ├── js/
    │   ├── data.pt.js       ← ÚNICO arquivo de configuração e conteúdo
    │   ├── render.js        ← templates usados pelo build e pelo navegador
    │   ├── main.js          ← navegação, modal, formulário, filtros
    │   ├── project.js       ← script leve das páginas de projeto
    │   ├── hero.js          ← cena 3D do topo
    │   └── orbit.js         ← galeria 3D dos projetos
    └── img/
        ├── logo.svg         ← monograma (gerado se BRAND.logo estiver vazio)
        ├── og-card.png      ← imagem de compartilhamento 1200×630
        └── projetos/        ← capas dos projetos
```

## Publicação

Rode o build e publique a pasta inteira em qualquer hospedagem estática
(GitHub Pages, Netlify, Vercel, Cloudflare Pages, servidor próprio). Confira
se `BRAND.siteUrl` é o domínio final, porque ele vai para canonical, sitemap
e dados estruturados.

## Licença

[MIT](LICENSE).
