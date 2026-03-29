

import { prisma } from "@/lib/prisma";
import { verificarToken } from "@/lib/auth";
import { cookies } from "next/headers";
import { z } from "zod";

const esquemaCriarRegistro = z.object({
  title: z.string().min(1, "Título é obrigatório"),
  description: z.string().min(1, "Descrição é obrigatória"),
});

async function autenticar() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;
  return verificarToken(token);
}


export async function GET(request: Request) {
  const payload = await autenticar();
  if (!payload) {
    return Response.json({ erro: "Não autorizado" }, { status: 401 });
  }

  const filtro = payload.role === "ADMIN" ? {} : { userId: payload.id };

  const registros = await prisma.record.findMany({
    where: filtro,
    include: {
      user: { select: { id: true, name: true, email: true } },
    },
    orderBy: { createdAt: "desc" },
  });

  return Response.json(registros);
}


export async function POST(request: Request) {
  const payload = await autenticar();
  if (!payload) {
    return Response.json({ erro: "Não autorizado" }, { status: 401 });
  }

  try {
    const corpo = await request.json();
    const dados = esquemaCriarRegistro.parse(corpo);

    const registro = await prisma.record.create({
      data: {
        title: dados.title,
        description: dados.description,
        userId: payload.id,
      },
      include: {
        user: { select: { id: true, name: true, email: true } },
      },
    });

    return Response.json(registro, { status: 201 });
  } catch (erro) {
    if (erro instanceof z.ZodError) {
      return Response.json({ erro: erro.issues }, { status: 400 });
    }
    console.error("[POST /api/records]", erro);
    return Response.json({ erro: "Erro interno do servidor" }, { status: 500 });
  }
}
