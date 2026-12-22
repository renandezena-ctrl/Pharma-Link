# Administração

Entre em `/admin` com a senha `ADMIN_PASSWORD`. Visitantes nunca precisam dela.

- **Notícias e artigos**: escreva em inglês e português. Se um idioma ficar vazio, o site mostra o outro. Só o que está como "publicado", com data de hoje ou anterior, aparece.
- **Importar do PubMed**: informe os números PMID. Os artigos entram como rascunho, com fonte e link. Reescreva o texto com suas palavras antes de publicar, porque o resumo original pode ter direitos autorais.
- **Empresas**: marque "patrocinada" quando houver pagamento. O rótulo de publicidade aparece sozinho.
- **Campanhas**: banners com início, fim e local. Todos recebem o rótulo de publicidade.
- **Pedidos de anúncio** e **Mensagens**: o que chegou pelos formulários.
- **Radar Regulatório**: itens exibidos na ferramenta. Atualize a data de conferência quando revisar a fonte.

O que você publica pode levar até um minuto para aparecer a todos.

## Privacidade

Apague pedidos e mensagens que não precisa mais guardar. Quem pedir acesso ou exclusão dos próprios dados deve ser atendido; a Política de Privacidade promete isso. Peça a um advogado que revise a Política e os Termos antes de vender anúncios.

## Dados das ferramentas

| Ferramenta | Base incluída | Data |
|---|---|---|
| Avalia Patentes | INPI, dados abertos | 12/12/2026 |
| Avalia Patentes | FDA Orange Book | 11/12/2026 |
| Prospecta IFA | FDA, lista de DMFs | 3º trimestre de 2026 |
| Prospecta IFA | EDQM e Anvisa | 18/12/2026 |

Essas bases são cópias e **não se atualizam sozinhas**. Para atualizar, substitua os arquivos em `public/apps/patentes` e `public/apps/ifa` mantendo nomes e colunas, corrija as datas nos textos e publique de novo. O projeto não traz um programa que baixe e converta as bases originais.

As buscas no Europe PMC, ClinicalTrials.gov, OpenAlex e openFDA são ao vivo.
