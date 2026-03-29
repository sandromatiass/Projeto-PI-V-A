# SGCS — Sistema de Gestão Comunitária Segura

Plataforma web para substituir controles informais (papel/planilha) por uma solução digital segura em instituições comunitárias.

---

## Stack

| Camada | Tecnologia |
|---|---|
| Framework | Next.js 16 (App Router) |
| Linguagem | TypeScript |
| Banco de dados | SQLite via libsql |
| ORM | Prisma 7 |
| Autenticação | JWT + bcryptjs |
| Estilização | Tailwind CSS 4 |
| Testes | Vitest |

---

## Arquitetura MVC

```
src/
├── app/                        ← VIEW (páginas) + CONTROLLER (api/)
│   ├── api/
│   │   ├── auth/login/         ← Controller: POST /api/auth/login
│   │   ├── auth/logout/        ← Controller: POST /api/auth/logout
│   │   ├── users/              ← Controller: CRUD usuários (ADMIN)
│   │   └── records/            ← Controller: CRUD registros
│   ├── login/                  ← View: página de login
│   └── dashboard/              ← View: dashboard + formulário
├── lib/
│   ├── prisma.ts               ← Model: instância do Prisma Client
│   └── auth.ts                 ← Model: JWT e hash de senha
└── middleware.ts               ← Proteção de rotas (Edge Runtime)

prisma/
├── schema.prisma               ← Schema do banco de dados
└── seed.ts                     ← Dados iniciais (ADMIN + USER)
```

---

## Pré-requisitos

- Node.js 18+
- Yarn (ou npm)

---

## Instalação

```bash
# Clone o repositório e instale as dependências
yarn install
```

---

## Variáveis de ambiente

Crie um arquivo `.env` na raiz do projeto (já existe um de exemplo):

```env
# Caminho do arquivo SQLite
DATABASE_URL="file:./prisma/dev.db"

# Segredo para assinar os tokens JWT
# Gere um segredo seguro: openssl rand -hex 32
JWT_SECRET="troque_este_segredo_em_producao"
```

Para testes, o arquivo `.env.test` já está configurado:

```env
DATABASE_URL="file:./prisma/test.db"
JWT_SECRET="segredo_de_teste_nao_usar_em_producao"
```

---

## Como rodar

### 1. Configurar o banco de dados

```bash
# Gera o cliente Prisma tipado
yarn db:generate

# Cria as tabelas no banco SQLite
yarn db:migrate

# Popula o banco com dados iniciais
yarn seed
```

### 2. Iniciar o servidor de desenvolvimento

```bash
yarn dev
```

Acesse [http://localhost:3000](http://localhost:3000)

### 3. Credenciais padrão (após o seed)

| Perfil | Email | Senha |
|---|---|---|
| **ADMIN** | admin@sgcs.com | admin123 |
| **USER** | usuario@sgcs.com | user123 |

---

## Como testar

```bash
# Executa todos os testes (modo run, sem watch)
yarn test

# Modo watch (reexecuta ao salvar arquivos)
yarn test:watch
```

### Testes implementados

| # | Descrição | Arquivo |
|---|---|---|
| 1 | Login com credenciais válidas retorna token JWT | `tests/auth.test.ts` |
| 2 | Rota protegida sem token retorna 401 | `tests/records.test.ts` |
| 3 | ADMIN consegue criar usuário | `tests/auth.test.ts` |

---

## Rotas da API

### Autenticação (públicas)

| Método | Rota | Descrição |
|---|---|---|
| `POST` | `/api/auth/login` | Login — retorna cookie httpOnly com JWT |
| `POST` | `/api/auth/logout` | Logout — remove o cookie |

### Usuários (protegidas — apenas ADMIN)

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/users` | Lista todos os usuários |
| `POST` | `/api/users` | Cria novo usuário |

### Registros (protegidas — USER vê os próprios, ADMIN vê todos)

| Método | Rota | Descrição |
|---|---|---|
| `GET` | `/api/records` | Lista registros |
| `POST` | `/api/records` | Cria novo registro |
| `GET` | `/api/records/[id]` | Busca registro por ID |
| `PUT` | `/api/records/[id]` | Atualiza registro |
| `DELETE` | `/api/records/[id]` | Remove registro |

---

## Segurança

- **Senhas** hasheadas com bcrypt (salt rounds = 12)
- **JWT** armazenado em cookie `httpOnly` (inacessível via JavaScript)
- **Middleware** protege todas as rotas `/dashboard/*` e `/api/records/*` e `/api/users/*`
- **Controle de acesso** por perfil: `ADMIN` e `USER`
- **Validação** de entrada com Zod em todos os endpoints

---

## Observações sobre o Prisma 7

O Prisma 7 introduz mudanças importantes em relação à versão 5:

1. O gerador é `prisma-client` (não `prisma-client-js`)
2. O arquivo gerado é TypeScript puro em `src/generated/prisma/client.ts`
3. A `url` de conexão **não** vai mais no `schema.prisma` — vai em `prisma.config.ts`
4. O `PrismaClient` exige um **adapter** de banco: usamos `@prisma/adapter-libsql`
5. `cookies()` do Next.js é **assíncrona** (exige `await`)
6. `params` em rotas dinâmicas é uma **Promise** (exige `await params`)
