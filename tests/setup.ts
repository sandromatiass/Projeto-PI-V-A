
process.env.DATABASE_URL = "file:./prisma/test.db";
process.env.JWT_SECRET = "segredo_de_teste_nao_usar_em_producao";
(process.env as any).NODE_ENV = "test";
