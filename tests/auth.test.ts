

import { describe, it, expect, vi, beforeEach } from "vitest";
import { hashSenha, gerarToken } from "@/lib/auth";


vi.mock("@/lib/prisma", () => ({
  prisma: {
    user: {
      findUnique: vi.fn(),
      create: vi.fn(),
      findMany: vi.fn(),
    },
    record: {
      findMany: vi.fn(),
      create: vi.fn(),
    },
  },
}));


vi.mock("next/headers", () => ({
  cookies: vi.fn(),
}));

describe("Teste 1: Login com credenciais válidas retorna token", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("deve retornar 200 e definir o cookie com token JWT", async () => {
    const { prisma } = await import("@/lib/prisma");
    const { cookies } = await import("next/headers");
    const { POST } = await import("@/app/api/auth/login/route");

    const senhaHash = await hashSenha("senha123");
    vi.mocked(prisma.user.findUnique).mockResolvedValue({
      id: "user-teste-1",
      name: "Usuário Teste",
      email: "teste@sgcs.com",
      password: senhaHash,
      role: "USER",
      createdAt: new Date(),
    } as never);

    const mockSet = vi.fn();
    vi.mocked(cookies).mockResolvedValue({
      get: vi.fn().mockReturnValue(undefined),
      set: mockSet,
      delete: vi.fn(),
      has: vi.fn(),
      getAll: vi.fn(),
    } as never);

    const request = new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "teste@sgcs.com", password: "senha123" }),
    });

    const resposta = await POST(request);
    const dados = await resposta.json();

    expect(resposta.status).toBe(200);

    expect(dados.mensagem).toBe("Login realizado com sucesso");

  
    expect(mockSet).toHaveBeenCalledWith(
      "token",
      expect.any(String),
      expect.objectContaining({ httpOnly: true })
    );

    expect(dados.usuario).toMatchObject({
      email: "teste@sgcs.com",
      perfil: "USER",
    });
    expect(dados.usuario).not.toHaveProperty("password");
  });

  it("deve retornar 401 para credenciais inválidas", async () => {
    const { prisma } = await import("@/lib/prisma");
    const { cookies } = await import("next/headers");
    const { POST } = await import("@/app/api/auth/login/route");

    vi.mocked(prisma.user.findUnique).mockResolvedValue(null);
    vi.mocked(cookies).mockResolvedValue({
      get: vi.fn(),
      set: vi.fn(),
      delete: vi.fn(),
      has: vi.fn(),
      getAll: vi.fn(),
    } as never);

    const request = new Request("http://localhost/api/auth/login", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ email: "naoexiste@sgcs.com", password: "errado" }),
    });

    const resposta = await POST(request);
    expect(resposta.status).toBe(401);
  });
});

describe("Teste 3: ADMIN consegue criar usuário", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("admin deve criar um novo usuário e retornar 201", async () => {
    const { prisma } = await import("@/lib/prisma");
    const { cookies } = await import("next/headers");
    const { POST } = await import("@/app/api/users/route");

  
    const tokenAdmin = gerarToken({
      id: "admin-1",
      email: "admin@sgcs.com",
      role: "ADMIN",
    });


    vi.mocked(cookies).mockResolvedValue({
      get: vi.fn().mockReturnValue({ value: tokenAdmin }),
      set: vi.fn(),
      delete: vi.fn(),
      has: vi.fn(),
      getAll: vi.fn(),
    } as never);

    vi.mocked(prisma.user.create).mockResolvedValue({
      id: "novo-user-id",
      name: "Novo Usuário",
      email: "novo@sgcs.com",
      role: "USER",
      createdAt: new Date(),
    } as never);

    const request = new Request("http://localhost/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Novo Usuário",
        email: "novo@sgcs.com",
        password: "senha123",
      }),
    });

    const resposta = await POST(request);
    const dados = await resposta.json();

    expect(resposta.status).toBe(201);
    expect(dados.email).toBe("novo@sgcs.com");
  });

  it("não-admin deve receber 403 ao tentar criar usuário", async () => {
    const { cookies } = await import("next/headers");
    const { POST } = await import("@/app/api/users/route");

    const tokenUser = gerarToken({
      id: "user-1",
      email: "user@sgcs.com",
      role: "USER",
    });

    vi.mocked(cookies).mockResolvedValue({
      get: vi.fn().mockReturnValue({ value: tokenUser }),
      set: vi.fn(),
      delete: vi.fn(),
      has: vi.fn(),
      getAll: vi.fn(),
    } as never);

    const request = new Request("http://localhost/api/users", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        name: "Tentativa",
        email: "tentativa@sgcs.com",
        password: "senha123",
      }),
    });

    const resposta = await POST(request);
    expect(resposta.status).toBe(403);
  });
});
