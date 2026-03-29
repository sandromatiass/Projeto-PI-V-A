import { prisma } from "@/lib/prisma";
import { verificarSenha, gerarToken } from "@/lib/auth";
import { cookies } from "next/headers";
import { z } from "zod";

const esquemaLogin = z.object({
  email: z.string().email("Email inválido"),
  password: z.string().min(1, "Senha é obrigatória"),
});

export async function POST(request: Request) {
  try {
    const corpo = await request.json();
    const dados = esquemaLogin.parse(corpo);

    const usuario = await prisma.user.findUnique({
      where: { email: dados.email },
    });

    if (!usuario) {
      return Response.json({ erro: "Credenciais inválidas" }, { status: 401 });
    }

    const senhaValida = await verificarSenha(dados.password, usuario.password);
    if (!senhaValida) {
      return Response.json({ erro: "Credenciais inválidas" }, { status: 401 });
    }


    const token = gerarToken({
      id: usuario.id,
      email: usuario.email,
      role: usuario.role,
    });


    const cookieStore = await cookies();
    cookieStore.set("token", token, {
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
      sameSite: "lax",
      maxAge: 60 * 60 * 24 * 7, // 7 dias em segundos
      path: "/",
    });

    return Response.json({
      mensagem: "Login realizado com sucesso",
      usuario: {
        id: usuario.id,
        nome: usuario.name,
        email: usuario.email,
        perfil: usuario.role,
      },
    });
  } catch (erro) {
    if (erro instanceof z.ZodError) {
      return Response.json({ erro: erro.issues }, { status: 400 });
    }
    console.error("[POST /api/auth/login]", erro);
    return Response.json({ erro: "Erro interno do servidor" }, { status: 500 });
  }
}
