
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";

export interface JwtPayload {
  id: string;
  email: string;
  role: string;
}

function obterSegredo(): string {
  const segredo = process.env.JWT_SECRET;
  if (!segredo) {
    throw new Error("Variável de ambiente JWT_SECRET não definida.");
  }
  return segredo;
}

export async function hashSenha(senha: string): Promise<string> {
  return bcrypt.hash(senha, 12);
}

export async function verificarSenha(
  senha: string,
  hash: string
): Promise<boolean> {
  return bcrypt.compare(senha, hash);
}

export function gerarToken(payload: JwtPayload): string {
  return jwt.sign(payload, obterSegredo(), { expiresIn: "7d" });
}


export function verificarToken(token: string): JwtPayload | null {
  try {
    return jwt.verify(token, obterSegredo()) as JwtPayload;
  } catch {
    return null;
  }
}
