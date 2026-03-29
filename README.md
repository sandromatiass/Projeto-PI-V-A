# 🏘️ SGCS — Sistema de Gestão Comunitária Segura

Sistema web desenvolvido para substituir controles informais (papel e planilhas) utilizados por instituições comunitárias, oferecendo uma solução digital segura, acessível e de fácil uso.

> Projeto acadêmico — Faculdade | Disciplina: Projeto Integrador V-A

---

## 📌 Problema Identificado

Instituições comunitárias frequentemente:

- Não possuem sistemas organizados de gestão
- Utilizam ferramentas informais como papel e planilhas
- Não possuem ambiente seguro para testes de sistemas
- Enfrentam riscos de segurança da informação

---

## 🎯 Objetivos

### Objetivo Geral
Desenvolver uma solução tecnológica acessível, segura e adaptada à realidade de instituições comunitárias.

### Objetivos Específicos
- Levantar necessidades da instituição parceira
- Modelar requisitos do sistema
- Implementar controle de autenticação e autorização
- Criar ambiente isolado para testes
- Aplicar boas práticas de segurança da informação
- Realizar testes de usabilidade

---

## ✅ Requisitos Atendidos

| Requisito | Como foi implementado |
|---|---|
| Proteção de dados | Senhas com hash bcrypt |
| Controle de acesso | JWT + perfis ADMIN e USER |
| Ambiente seguro de testes | `.env.test` + banco SQLite isolado |
| Facilidade de uso | Interface simples e intuitiva |

---

## 🧱 Tecnologias Utilizadas

- **Next.js 14** — Framework React com App Router
- **TypeScript** — Tipagem estática
- **Prisma ORM** — Mapeamento do banco de dados
- **SQLite** — Banco de dados local
- **JWT** — Autenticação via token em cookie httpOnly
- **bcrypt** — Criptografia de senhas
- **Vitest** — Testes automatizados
- **Tailwind CSS** — Estilização

---

## 🗂️ Arquitetura MVC

O projeto segue o padrão **MVC (Model-View-Controller)** adaptado ao Next.js:
```
src/
├── app/
│   ├── login/                  # View: página de login
│   ├── dashboard/              # View: dashboard principal
│   │   └── records/new/        # View: formulário de novo registro
│   └── api/
│       ├── auth/
│       │   ├── login/          # Controller: autenticação
│       │   └── logout/         # Controller: logout
│       ├── users/              # Controller: CRUD usuários (ADMIN)
│       └── records/            # Controller: CRUD registros
│           └── [id]/           # Controller: ações por ID
├── lib/
│   ├── prisma.ts               # Model: instância do Prisma
│   └── auth.ts                 # Model: JWT e bcrypt
└── middleware.ts               # Proteção global de rotas

prisma/
├── schema.prisma               # Definição dos models
└── seed.ts                     # Dados iniciais

tests/
├── auth.test.ts                # Testes de autenticação
└── records.test.ts             # Testes de registros
```

---

## 🗃️ Modelo de Dados
```prisma
model User {
  id        String   @id @default(uuid())
  name      String
  email     String   @unique
  password  String
  role      Role     @default(USER)
  records   Record[]
  createdAt DateTime @default(now())
}

model Record {
  id          String   @id @default(uuid())
  title       String
  description String
  userId      String
  user        User     @relation(fields: [userId], references: [id])
  createdAt   DateTime @default(now())
}

enum Role {
  ADMIN
  USER
}
```

---

## 🚀 Como Rodar o Projeto

### Pré-requisitos
- Node.js 18+
- Yarn ou npm

### 1. Clone o repositório
```bash
git clone https://github.com/sandromatiass/Projeto-PI-V-A.git
cd Projeto-PI-V-A
```

### 2. Instale as dependências
```bash
yarn install
```

### 3. Configure as variáveis de ambiente

Crie o arquivo `.env` na raiz:
```env
DATABASE_URL="file:./dev.db"
JWT_SECRET="sua-chave-secreta-aqui"
```

### 4. Crie o banco e rode as migrations
```bash
yarn db:migrate
```

### 5. Popule o banco com dados iniciais
```bash
yarn seed
```

Isso cria os seguintes usuários:

| Nome | E-mail | Senha | Perfil |
|---|---|---|---|
| Administrador | admin@sgcs.com | admin123 | ADMIN |
| Usuário Padrão | user@sgcs.com | user123 | USER |

### 6. Inicie o projeto
```bash
yarn dev
```

Acesse: [http://localhost:3000](http://localhost:3000)

---

## 🧪 Testes Automatizados

Configure o ambiente de testes:
```env
# .env.test
DATABASE_URL="file:./test.db"
JWT_SECRET="chave-de-teste"
```

Execute os testes:
```bash
yarn test
```

Resultado esperado:
```
Test Files  2 passed (2)
     Tests  7 passed (7)
```

### Testes cobertos
- ✅ Login com credenciais válidas retorna token
- ✅ Rota protegida sem token retorna 401
- ✅ ADMIN consegue criar usuário
- ✅ USER não pode acessar rotas de ADMIN
- ✅ Criação de registro autenticado
- ✅ Listagem de registros
- ✅ Logout remove o cookie

---

## 🔐 Segurança

- Senhas nunca armazenadas em texto puro — uso de **bcrypt**
- Token JWT armazenado em **cookie httpOnly** — inacessível via JavaScript
- **Middleware global** intercepta rotas privadas antes do controller
- Controle de permissão por perfil (**ADMIN / USER**)
- Banco de testes completamente **isolado** do banco de produção

---

## 👤 Autor

**Sandro Matias**  
GitHub: [@sandromatiass](https://github.com/sandromatiass)

---

## 📄 Licença

Este projeto foi desenvolvido para fins acadêmicos.