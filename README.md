# Controle de Materiais Não Conformes

Sistema web para controle e reserva de materiais não conformes (tubos quadrado/retangular,
barras e tubos SCH). Três perfis de acesso:

- **Vendas** — acessa a URL do site direto, sem login. Só visualiza (não edita nada).
- **Qualidade** — login com e-mail/senha. Cadastra, edita, exclui itens e retorna ao estoque
  itens com "Pedido gerado".
- **PCAC** — login com e-mail/senha. Reserva itens disponíveis, libera reservas (pedido
  cancelado) e confirma "Gerar pedido".

Os itens são agrupados por **Nº do amarrado**, em ordem crescente.

---

## 1. Criar o projeto no Supabase

1. Acesse [supabase.com](https://supabase.com) → **New project**.
2. Depois que o projeto for criado, vá em **SQL Editor**.
3. Abra o arquivo `supabase/schema.sql` deste projeto, copie todo o conteúdo, cole no SQL
   Editor e clique em **Run**. Isso cria as tabelas, funções, gatilhos (triggers) e as regras
   de permissão (RLS).
4. Abra o arquivo `supabase/seed.sql`, copie e rode também no SQL Editor. Isso importa os
   1.028 itens reais da planilha (Levantamento + Barras + SCH).
5. Vá em **Project Settings → API**. Copie:
   - **Project URL** → vai virar `NEXT_PUBLIC_SUPABASE_URL`
   - **anon public key** → vai virar `NEXT_PUBLIC_SUPABASE_ANON_KEY`

### Criando os usuários de Qualidade e PCAC

1. No painel do Supabase: **Authentication → Users → Add user**. Crie um usuário
   (e-mail + senha) para cada pessoa de Qualidade e de PCAC.
2. Copie o **UUID** de cada usuário criado (aparece na lista de usuários).
3. No **SQL Editor**, rode um `insert` para cada pessoa, definindo o papel dela:

   ```sql
   insert into profiles (id, nome, role) values
     ('cole-o-uuid-aqui', 'Nome da pessoa', 'qualidade');

   insert into profiles (id, nome, role) values
     ('cole-o-uuid-aqui', 'Nome da pessoa', 'pcac');
   ```

   Repita para cada pessoa do time. Sem essa linha na tabela `profiles`, o login funciona
   mas o sistema não vai saber qual é o papel da pessoa.

---

## 2. Rodar localmente (opcional, para testar antes de publicar)

```bash
npm install
cp .env.local.example .env.local
# edite .env.local com a URL e a anon key do seu projeto Supabase
npm run dev
```

Acesse `http://localhost:3000`.

---

## 3. Publicar na Vercel

1. Suba este projeto para um repositório no GitHub (crie um repo novo e faça push desta
   pasta).
2. Acesse [vercel.com](https://vercel.com) → **Add New → Project** → selecione o repositório.
3. Em **Environment Variables**, adicione:
   - `NEXT_PUBLIC_SUPABASE_URL` = a URL do seu projeto Supabase
   - `NEXT_PUBLIC_SUPABASE_ANON_KEY` = a anon key do seu projeto Supabase
4. Clique em **Deploy**.
5. Pronto — a Vercel te dá uma URL pública (ex: `seu-projeto.vercel.app`). Essa é a URL que
   todo mundo (Vendas, Qualidade, PCAC) vai acessar.

---

## Como funciona o fluxo de status

```
Disponível --[Qualquer visitante reserva: nome + cliente/pedido]--> Reservado
Reservado --[PCAC aprova]--> Vendido  (some da lista pra todo mundo, só Qualidade vê)
Reservado --[PCAC recusa]--> Disponível  (pedido cancelado/duplicado)
Vendido --[Qualidade retorna]--> Disponível  (volta a aparecer pra todo mundo)
```

- **Qualquer pessoa com o link** pode reservar um item disponível, sem precisar logar —
  só preenche nome e cliente/pedido. Por isso o link não deve ser divulgado fora do time.
- **PCAC** (logado) aprova ou recusa reservas pendentes.
- Depois que o PCAC aprova, o item vira **Vendido** e desaparece da lista pra todo mundo —
  só a **Qualidade** consegue ver e devolver esse item ao estoque.
- **Qualidade** também cadastra, edita e exclui itens do levantamento, em qualquer status.

Essas regras são checadas tanto na tela quanto **no próprio banco de dados** (Row Level
Security + um gatilho de validação), então mesmo alguém tentando burlar pela API direto,
o Supabase bloqueia a ação.

## Se você já tem o projeto rodando (atualização)

Se você já publicou uma versão anterior deste sistema, rode o arquivo
`supabase/migration_v2.sql` no SQL Editor do Supabase — ele atualiza a estrutura e as
permissões sem apagar nenhum dado. Depois, é só subir os arquivos atualizados da pasta
`app/`, `components/` e `lib/` pro GitHub (a Vercel republica sozinha).

---

## Estrutura do projeto

```
app/
  page.js            → lista pública de itens (Vendas usa isso)
  login/page.js       → login de Qualidade/PCAC
  layout.js, globals.css
components/
  Dashboard.js         → orquestra tudo (dados, tempo real, ações)
  SummaryCards.js       → cards de totais
  Filters.js            → busca e filtros
  AmarradoGroup.js      → container expansível por nº de amarrado
  ReserveModal.js        → modal de reserva
  ConfirmModal.js         → modal de confirmação (liberar/gerar pedido/retornar/excluir)
  ItemFormModal.js         → modal de cadastro/edição de item
lib/
  supabaseClient.js         → conexão com Supabase
  utils.js                   → formatação, agrupamento por amarrado, etc.
supabase/
  schema.sql                  → tabelas, funções, RLS, triggers
  seed.sql                     → dados reais da planilha (1.028 itens)
```

## Atualizações futuras que podem valer a pena

- Exportar para Excel/PDF direto da tela (útil pra Qualidade fechar relatórios)
- Histórico de atividades visível na tela (a tabela `activity_log` já grava tudo, só falta
  uma telinha pra exibir)
- Notificação (e-mail ou WhatsApp) quando um item é reservado, pro time de Qualidade saber
  na hora
