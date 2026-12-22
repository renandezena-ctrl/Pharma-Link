# Site no GitHub Pages

O endereço é https://renandezena-ctrl.github.io/Pharma-Link/. Cada mudança no ramo `main` refaz o site sozinha, em poucos minutos, e grava o resultado no ramo `gh-pages`.

## Ligar (uma vez)

Em **Settings > Pages**, escolha **Deploy from a branch**, ramo **gh-pages**, pasta **/ (root)**, e salve.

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
