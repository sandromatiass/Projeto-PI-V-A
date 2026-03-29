

import { prisma } from "@/lib/prisma";
import { verificarToken } from "@/lib/auth";
import { cookies } from "next/headers";
import { z } from "zod";

type Params = { params: Promise<{ id: string }> };

const esquemaAtualizar = z.object({
  title: z.string().min(1).optional(),
  description: z.string().min(1).optional(),
});

async function autenticar() {
  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;
  if (!token) return null;
  return verificarToken(token);
}

function temPermissao(payload: { id: string; role: string }, userId: string) {
  return payload.role === "ADMIN" || payload.id === userId;
}


export async function GET(_request: Request, { params }: Params) {
  const { id } = await params;
  const payload = await autenticar();
  if (!payload) {
    return Response.json({ erro: "Não autorizado" }, { status: 401 });
  }

  const registro = await prisma.record.findUnique({
    where: { id },
    include: { user: { select: { id: true, name: true, email: true } } },
  });

  if (!registro) {
    return Response.json({ erro: "Registro não encontrado" }, { status: 404 });
  }

  if (!temPermissao(payload, registro.userId)) {
    return Response.json({ erro: "Acesso negado" }, { status: 403 });
  }

  return Response.json(registro);
}

export async function PUT(request: Request, { params }: Params) {
  const { id } = await params;
  const payload = await autenticar();
  if (!payload) {
    return Response.json({ erro: "Não autorizado" }, { status: 401 });
  }

  const registro = await prisma.record.findUnique({ where: { id } });
  if (!registro) {
    return Response.json({ erro: "Registro não encontrado" }, { status: 404 });
  }

  if (!temPermissao(payload, registro.userId)) {
    return Response.json({ erro: "Acesso negado" }, { status: 403 });
  }

  try {
    const corpo = await request.json();
    const dados = esquemaAtualizar.parse(corpo);

    const registroAtualizado = await prisma.record.update({
      where: { id },
      data: dados,
      include: { user: { select: { id: true, name: true, email: true } } },
    });

    return Response.json(registroAtualizado);
  } catch (erro) {
    if (erro instanceof z.ZodError) {
      return Response.json({ erro: erro.issues }, { status: 400 });
    }
    console.error("[PUT /api/records/[id]]", erro);
    return Response.json({ erro: "Erro interno do servidor" }, { status: 500 });
  }
}


export async function DELETE(_request: Request, { params }: Params) {
  const { id } = await params;
  const payload = await autenticar();
  if (!payload) {
    return Response.json({ erro: "Não autorizado" }, { status: 401 });
  }

  const registro = await prisma.record.findUnique({ where: { id } });
  if (!registro) {
    return Response.json({ erro: "Registro não encontrado" }, { status: 404 });
  }

  if (!temPermissao(payload, registro.userId)) {
    return Response.json({ erro: "Acesso negado" }, { status: 403 });
  }

  await prisma.record.delete({ where: { id } });

  return Response.json({ mensagem: "Registro removido com sucesso" });
}
