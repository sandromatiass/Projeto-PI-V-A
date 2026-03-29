

import { cookies } from "next/headers";
import { redirect } from "next/navigation";
import Link from "next/link";
import { verificarToken } from "@/lib/auth";
import { prisma } from "@/lib/prisma";
import { LogoutButton } from "./_components/LogoutButton";

export default async function PaginaDashboard() {

  const cookieStore = await cookies();
  const token = cookieStore.get("token")?.value;

  if (!token) redirect("/login");

  const payload = verificarToken(token);
  if (!payload) redirect("/login");

  const filtro = payload.role === "ADMIN" ? {} : { userId: payload.id };

  const registros = await prisma.record.findMany({
    where: filtro,
    include: { user: { select: { name: true } } },
    orderBy: { createdAt: "desc" },
  });

  return (
    <div className="min-h-screen bg-gray-50">
      <nav className="bg-white border-b border-gray-200 px-6 py-4">
        <div className="max-w-5xl mx-auto flex justify-between items-center">
          <div>
            <h1 className="text-lg font-bold text-gray-900">SGCS</h1>
            <p className="text-xs text-gray-500">
              Sistema de Gestão Comunitária Segura
            </p>
          </div>
          <div className="flex items-center gap-3">
            <span className="text-sm text-gray-600 hidden sm:block">
              {payload.email}
            </span>
            <span
              className={`text-xs px-2 py-0.5 rounded-full font-medium ${
                payload.role === "ADMIN"
                  ? "bg-purple-100 text-purple-700"
                  : "bg-blue-100 text-blue-700"
              }`}
            >
              {payload.role}
            </span>
            <LogoutButton />
          </div>
        </div>
      </nav>

      {/* Conteúdo principal */}
      <main className="max-w-5xl mx-auto p-6">
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-xl font-semibold text-gray-800">
            {payload.role === "ADMIN" ? "Todos os Registros" : "Meus Registros"}
          </h2>
          <Link
            href="/dashboard/records/new"
            className="bg-blue-600 text-white px-4 py-2 rounded-lg hover:bg-blue-700 transition-colors text-sm font-medium"
          >
            + Novo Registro
          </Link>
        </div>

        {registros.length === 0 ? (
          <div className="text-center py-16 bg-white rounded-xl border border-gray-200">
            <p className="text-gray-400 text-lg">Nenhum registro encontrado.</p>
            <p className="text-gray-400 text-sm mt-1">
              Clique em &quot;+ Novo Registro&quot; para começar.
            </p>
          </div>
        ) : (
          <ul className="space-y-3">
            {registros.map((registro) => (
              <li
                key={registro.id}
                className="bg-white rounded-xl border border-gray-200 p-5 hover:shadow-sm transition-shadow"
              >
                <h3 className="font-semibold text-gray-900">{registro.title}</h3>
                <p className="text-gray-600 text-sm mt-1 leading-relaxed">
                  {registro.description}
                </p>
                <div className="flex items-center gap-3 mt-3 text-xs text-gray-400">
                  <span>Por: {registro.user.name}</span>
                  <span>•</span>
                  <span>
                    {new Date(registro.createdAt).toLocaleDateString("pt-BR", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                      hour: "2-digit",
                      minute: "2-digit",
                    })}
                  </span>
                </div>
              </li>
            ))}
          </ul>
        )}
      </main>
    </div>
  );
}
