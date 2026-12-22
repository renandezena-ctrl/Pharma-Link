# Como colocar o PHARMA LINK no ar

Você vai precisar de conta no [Supabase](https://supabase.com) (banco de dados) e na [Cloudflare](https://dash.cloudflare.com) (hospedagem). Os planos gratuitos bastam para começar.

## 1. Banco de dados no Supabase

1. Crie um projeto. Para visitantes no Brasil, escolha a região São Paulo.
2. Abra **SQL Editor**, cole todo o conteúdo de `supabase/migrations/001_schema.sql` e execute.
3. Faça o mesmo com `supabase/migrations/002_seed.sql`. Ele grava as 8 notícias iniciais e os 18 itens do radar. Nenhum número de visitas é gravado.
4. Nas configurações do projeto, copie a **URL do projeto** e uma chave **secreta** (começa com `sb_secret_`). Nunca coloque essa chave no código nem a envie a ninguém.

## 2. Hospedagem na Cloudflare

**Pelo computador.** Na pasta do projeto:

```bash
npm install
```

```bash
npx wrangler login
```

```bash
npm run cf:deploy
```

Ao final aparece o endereço `https://pharma-link.<sua-conta>.workers.dev`.

**Pelo GitHub.** Envie o projeto a um repositório. Na Cloudflare, em **Workers**, importe o repositório com o comando de build `npx opennextjs-cloudflare build` e o de publicação `npx opennextjs-cloudflare deploy`. Cada envio ao GitHub publica uma nova versão.

### Configurações

No painel do Worker, em **Settings > Variables and Secrets**, cadastre:

| Nome | Tipo | Valor |
|---|---|---|
| `SUPABASE_URL` | texto | URL do projeto |
| `SUPABASE_SECRET_KEY` | segredo | chave secreta |
| `ADMIN_PASSWORD` | segredo | senha da administração, com 12 caracteres ou mais |
| `SITE_URL` | texto | endereço final, por exemplo `https://www.seudominio.com` |
| `ADMIN_EMAIL` | texto | e-mail que recebe os pedidos de anúncio |
| `RESEND_API_KEY` | segredo | chave do Resend, para enviar os avisos |
| `MAIL_FROM` | texto | remetente, em domínio verificado no Resend |
| `PUBLIC_CONTACT_EMAIL` | texto, opcional | e-mail exibido na página Contato |
| `CF_ANALYTICS_TOKEN` | texto, opcional | token do Cloudflare Web Analytics |

Sem os itens de e-mail, os pedidos continuam gravados e visíveis em `/admin`, mas nenhum aviso é enviado.

## 3. Domínio e HTTPS

1. Registre o domínio e adicione-o à Cloudflare.
2. No Worker, em **Settings > Domains & Routes**, adicione o domínio. O certificado HTTPS é criado pela Cloudflare.
3. Atualize `SITE_URL` com esse endereço. Ele define os links do sitemap e das buscas.
4. No Google Search Console, cadastre o domínio e envie `https://seu-dominio/sitemap.xml`.

## 4. Conferir depois de publicar

- Abra o site em uma janela anônima: o contador deve ir de 0 para 1 e continuar em 1 ao atualizar.
- Envie uma mensagem em `/contact` e veja se aparece em `/admin` e no e-mail. Em `/advertise-with-us`, confira o endereço de e-mail para anúncios.
- Em `/admin`, importe um artigo do PubMed.
- Abra as três ferramentas no celular.

## Limites dos planos gratuitos

- **Cloudflare**: há limite diário de acessos e de 10 ms de processamento por acesso. Se o painel mostrar erros de "CPU limit", mude para o plano pago de Workers.
- **Supabase**: projetos gratuitos sem uso por cerca de uma semana são pausados. Basta reativar no painel. O plano gratuito não inclui cópias de segurança; exporte as tabelas de tempos em tempos.
- **Vercel**: o projeto também roda lá, sem alterações, mas o plano gratuito Hobby não permite uso comercial, e publicidade conta como uso comercial.

Confirme os limites atuais nos sites dos serviços; eles mudam.
