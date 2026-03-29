

import "dotenv/config";

import { PrismaClient } from "../src/generated/prisma/client";
import { PrismaLibSql } from "@prisma/adapter-libsql";
import bcrypt from "bcryptjs";

const url = process.env.DATABASE_URL;
if (!url) throw new Error("DATABASE_URL não definida no .env");

const adapter = new PrismaLibSql({ url });
const prisma = new PrismaClient({ adapter });

async function main() {
  console.log("Iniciando seed...");


  await prisma.record.deleteMany();
  await prisma.user.deleteMany();

  const senhaAdmin = await bcrypt.hash("admin123", 12);
  const senhaUser = await bcrypt.hash("user123", 12);


  const admin = await prisma.user.create({
    data: {
      name: "Administrador",
      email: "admin@sgcs.com",
      password: senhaAdmin,
      role: "ADMIN",
    },
  });

  const usuario = await prisma.user.create({
    data: {
      name: "Maria Silva",
      email: "usuario@sgcs.com",
      password: senhaUser,
      role: "USER",
    },
  });

  await prisma.record.createMany({
    data: [
      {
        title: "Atendimento Inicial — Família Oliveira",
        description:
          "Primeiro contato com a família para levantamento das necessidades básicas. Encaminhado ao serviço de assistência social.",
        userId: usuario.id,
      },
      {
        title: "Reunião Comunitária — Março/2026",
        description:
          "Reunião mensal com 23 participantes. Pautas: manutenção do espaço comum e calendário de atividades.",
        userId: admin.id,
      },
    ],
  });

  console.log("\nSeed concluído com sucesso!");
  console.log("─────────────────────────────────");
  console.log("  ADMIN: admin@sgcs.com  /  admin123");
  console.log("  USER:  usuario@sgcs.com  /  user123");
  console.log("─────────────────────────────────");
}

main()
  .catch((e) => {
    console.error("Erro no seed:", e);
    process.exit(1);
  })
  .finally(() => prisma.$disconnect());
