# Site no GitHub Pages

O endereço é https://renandezena-ctrl.github.io/Pharma-Link/. Cada mudança no ramo `main` refaz o site sozinha, em poucos minutos, e grava o resultado no ramo `gh-pages`.

## Ligar (uma vez)

Em **Settings > Pages**, escolha **Deploy from a branch**, ramo **gh-pages**, pasta **/ (root)**, e salve.

## Atualização diária

Às 6h23 e às 18h23 (Brasília) o GitHub roda `scripts/atualizar.py` e refaz o site. O horário pode atrasar alguns minutos.

| Parte | Fonte | Quando muda |
|---|---|---|
| Notícias e publicações do Radar | ANVISA, FDA, EMA, ICH, INPI e PubMed | todos os dias |
| Avalia Patentes | Orange Book e dados abertos do INPI | quando sai arquivo novo |
| Prospecta IFA | CEPs do EDQM e registros da ANVISA | todos os dias |
| Prospecta IFA | lista de DMFs da FDA | a cada trimestre |

As notícias ficam em `content/diario/AAAA-MM-DD.json` e não são apagadas. Os dados das ferramentas ficam no ramo `dados`. Se uma fonte não responde ou devolve um arquivo estranho, o site mantém os últimos dados bons; veja `ok` e `conferido` em `content/diario/estado.json`. A avaliação de impacto dos itens do Radar (`content/radar.json`) continua manual.

Para atualizar na hora: aba **Actions**, **GitHub Pages**, **Run workflow**.

## Publicar uma videoaula

1. Envie o vídeo ao YouTube, como **Público** ou **Não listado**, com a incorporação permitida.
2. No GitHub, abra `content/videos.mjs`, clique no lápis e copie o modelo do topo para dentro de `[ ]`, sem as barras `//` do começo das linhas.
3. Preencha e clique em **Commit changes**. A página da aula é criada sozinha, em português e em inglês.

Uma aula com link, data ou tema errado fica de fora e o aviso aparece no registro da execução. Se faltar uma aspa ou vírgula, a execução falha e o site continua como estava.

## O que muda em relação à versão completa

O GitHub Pages só entrega arquivos prontos. Funcionam as páginas, as três ferramentas, as buscas ao vivo e os downloads. **Não funcionam** o contador próprio do site e a administração, que precisam do servidor e do banco descritos em [PUBLICACAO.md](PUBLICACAO.md).

As visitas são contadas pelo GoatCounter, em https://pharmalink.goatcounter.com. A conta fica em `scripts/services.mjs`, junto com a chave pública do Web3Forms, que encaminha por e-mail os pedidos do formulário de anúncio. Para os totais aparecerem no site, ligue **Allow adding visitor counts on your website** nas configurações do GoatCounter.

Aqui o conteúdo vem dos arquivos do projeto: notícias em `content/articles.mjs` e itens do radar em `content/radar.json`. O conteúdo gravado em `/admin` não aparece nesta versão.

O GitHub não permite usar o Pages como hospedagem gratuita de um negócio comercial. Antes de vender anúncios, passe para a versão completa.

## Gerar no computador

```bash
npm run build
```

```bash
npm run pages
```

O resultado fica na pasta `pages`.

## Atualizar as fórmulas da ANMAT (Pré-formulação > ANMAT)

As fórmulas vêm do projeto `anmat-formulary`, que lê os PDFs das disposições da ANMAT e grava o `formulary.db`. Entram só as fórmulas com a quantidade de todos os componentes.

1. No `anmat-formulary`, rode `run_pipeline.bat` para ler os PDFs novos.
2. Aqui, gere o arquivo do site:

```bash
python scripts/anmat-export.py C:/Users/Mauricio/anmat-formulary/formulary.db
```

3. Faça o commit de `public/apps/anmat/formulas.json`. O site é refeito sozinho.

A busca roda no navegador (`public/apps/anmat.js`). Para criar outra subaba em Pré-formulação, acrescente uma linha em `PRE_TABS`, em `src/components/subtabs.tsx`.
