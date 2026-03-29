import { describe, it, expect, vi, beforeEach } from "vitest";
import { gerarToken } from "@/lib/auth";

vi.mock("@/lib/prisma", () => ({
  prisma: {
    record: {
      findMany: vi.fn(),
      create: vi.fn(),
      findUnique: vi.fn(),
      update: vi.fn(),
      delete: vi.fn(),
    },
    user: {
      findUnique: vi.fn(),
    },
  },
}));

vi.mock("next/headers", () => ({
  cookies: vi.fn(),
}));

describe("Teste 2: Rota protegida sem token retorna 401", () => {
  beforeEach(() => {
    vi.clearAllMocks();
  });

  it("GET /api/records sem token deve retornar 401", async () => {
    const { cookies } = await import("next/headers");
    const { GET } = await import("@/app/api/records/route");

    vi.mocked(cookies).mockResolvedValue({
      get: vi.fn().mockReturnValue(undefined),
      set: vi.fn(),
      delete: vi.fn(),
      has: vi.fn(),
      getAll: vi.fn(),
    } as never);

    const request = new Request("http://localhost/api/records");
    const resposta = await GET(request);
    const dados = await resposta.json();

    expect(resposta.status).toBe(401);
    expect(dados).toHaveProperty("erro");
  });

  it("POST /api/records sem token deve retornar 401", async () => {
    const { cookies } = await import("next/headers");
    const { POST } = await import("@/app/api/records/route");

    vi.mocked(cookies).mockResolvedValue({
      get: vi.fn().mockReturnValue(undefined),
      set: vi.fn(),
      delete: vi.fn(),
      has: vi.fn(),
      getAll: vi.fn(),
    } as never);

    const request = new Request("http://localhost/api/records", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ title: "Teste", description: "Teste" }),
    });

    const resposta = await POST(request);
    expect(resposta.status).toBe(401);
  });

  it("usuário autenticado consegue listar seus registros", async () => {
    const { prisma } = await import("@/lib/prisma");
    const { cookies } = await import("next/headers");
    const { GET } = await import("@/app/api/records/route");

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

    vi.mocked(prisma.record.findMany).mockResolvedValue([] as never);

    const request = new Request("http://localhost/api/records");
    const resposta = await GET(request);

    expect(resposta.status).toBe(200);
  });
});