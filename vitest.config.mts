// /vitest.config.mts
// Configuração do Vitest para testes de API (ambiente Node.js)

import { defineConfig } from "vitest/config";
import tsconfigPaths from "vite-tsconfig-paths";

export default defineConfig({
  plugins: [tsconfigPaths()],
  test: {
    // Ambiente Node.js para testar Route Handlers do Next.js
    environment: "node",

    // Carrega variáveis de ambiente de teste antes de qualquer suite
    setupFiles: ["./tests/setup.ts"],

    // Padrão de busca dos arquivos de teste
    include: ["tests/**/*.test.ts"],

    // Garante mocks isolados entre arquivos de teste
    clearMocks: true,
  },
});
