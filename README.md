# PHARMA LINK

Portal público de inteligência farmacêutica. *Connecting Pharmaceutical Science, Technology & Industry.*

Inclui site institucional em inglês (`/`) e português (`/pt`), Radar Regulatório, Avalia Patentes, Prospecta IFA, notícias, diretório de empresas, publicidade, contador real de visitas e área administrativa. Visitantes não precisam de cadastro nem de conta em nenhum serviço. O site não usa Claude nem outra IA.

| Para | Leia |
|---|---|
| Colocar no ar: banco, hospedagem, domínio, e-mail | [docs/PUBLICACAO.md](docs/PUBLICACAO.md) |
| Usar o GitHub Pages | [docs/GITHUB-PAGES.md](docs/GITHUB-PAGES.md) |
| Publicar notícias, empresas e anúncios | [docs/ADMINISTRACAO.md](docs/ADMINISTRACAO.md) |
| Repetir os testes | [docs/TESTES.md](docs/TESTES.md) |

## Rodar no computador

Precisa do Node.js 22 ou mais novo.

```bash
npm install
```

```bash
cp .env.example .env.local
```

```bash
npm run dev
```

O site abre em http://localhost:3000. Sem o banco configurado, as páginas e as três ferramentas funcionam; o contador mostra "—" e os formulários avisam que não puderam enviar.

## Onde está cada coisa

- `src/app/[lang]/(site)`: páginas institucionais
- `src/app/[lang]/(tools)`: páginas das três ferramentas
- `src/tools` e `public/apps`: conteúdo, estilo, código e dados de cada ferramenta
- `src/app/api`: contador, formulários e administração
- `src/lib/taxonomy.ts`: temas de notícias, segmentos e formatos de publicidade
- `src/lib/sources.ts`: fontes de importação de notícias. Hoje há o PubMed; para somar outra, acrescente uma função que devolva os mesmos campos
- `scripts/atualizar.py`: robô que procura notícias e dados novos duas vezes por dia, sem IA
- `content/diario`: um arquivo por dia com as notícias, mais `estado.json` com a data de cada fonte
- `content/videos.mjs`: videoaulas da aba Vídeos Técnicos, com o modelo de preenchimento
- `supabase/migrations`: banco de dados e conteúdo inicial
