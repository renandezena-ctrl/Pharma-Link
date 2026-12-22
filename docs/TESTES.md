# Testes

`npm run test:e2e` abre a versão de produção em um navegador e verifica: contador, páginas e SEO, navegação, as três ferramentas, formulários, administração, celular e funcionamento sem o banco.

Precisa de um Postgres vazio, com o papel `service_role` e os dois arquivos de `supabase/migrations` aplicados, e do Playwright. **O teste apaga dados: use só um banco de teste.**

```bash
npm run build
```

```bash
TEST_DATABASE_URL=postgres://postgres@localhost:5432/teste npm run test:e2e
```

`tests/rest-shim.mjs` imita, só para o teste, a parte da interface do Supabase que o site usa. Os testes não foram feitos em um projeto Supabase real; por isso, siga a conferência do final de `PUBLICACAO.md`.
