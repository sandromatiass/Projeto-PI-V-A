import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function proxy(request: NextRequest) {
  const token = request.cookies.get("token")?.value;
  const { pathname } = request.nextUrl;


  if (!token) {

    if (pathname.startsWith("/api/")) {
      return NextResponse.json(
        { erro: "Não autorizado. Faça login para continuar." },
        { status: 401 }
      );
    }
    return NextResponse.redirect(new URL("/login", request.url));
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    "/dashboard/:path*", 
    "/api/records/:path*", 
    "/api/users/:path*", 
  ],
};
