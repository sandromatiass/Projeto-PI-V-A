

import { prisma } from "@/lib/prisma";
import { verificarToken, hashSenha } from "@/lib/auth";
import { cookies } from "next/headers";
import { z } from "zod";

const esquemaCriarUsuario = z.object({
  name: z.string().min(2, "Nome deve ter no mínimo 2 caracteres"),
  email: z.string().email("Email inválido"),
  password: z.string().min(6, "Senha deve ter no mínimo 6 caracteres"),
  role: z.enum(["ADMIN", "USER"]).optional().default("USER"),
});

async function autenticarAdmin() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;
  const payload = verificarToken(token);
  if (!payload || payload.role !== "ADMIN") return null;
  return payload;
}


export async function GET() {
  const admin = await autenticarAdmin();
  if (!admin) {
    return Response.json(
      { erro: "Acesso negado. Apenas ADMINs podem listar usuários." },
      { status: 403 }
    );
  }

  const usuarios = await prisma.user.findMany({
    select: { id: true, name: true, email: true, role: true, createdAt: true },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(usuarios);
}


export async function POST(request: Request) {
  const admin = await autenticarAdmin();
  if (!admin) {
    return Response.json(
      { erro: "Acesso negado. Apenas ADMINs podem cadastrar usuários." },
      { status: 403 }
    );
  }

  try {
    const corpo = await request.json();
    const dados = esquemaCriarUsuario.parse(corpo);

    const senhaHash = await hashSenha(dados.password);

    const usuario = await prisma.user.create({
      data: {
        name: dados.name,
        email: dados.email,
        password: senhaHash,
        role: dados.role,
      },
      select: { id: true, name: true, email: true, role: true, createdAt: true },
    });

    return Response.json(usuario, { status: 201 });
  } catch (erro) {
    if (erro instanceof z.ZodError) {
      return Response.json({ erro: erro.issues }, { status: 400 });
    }

    if (erro instanceof Error && erro.message.includes("Unique constraint")) {
      return Response.json({ erro: "Email já cadastrado" }, { status: 409 });
    }
    console.error("[POST /api/users]", erro);
    return Response.json({ erro: "Erro interno do servidor" }, { status: 500 });
  }
}
