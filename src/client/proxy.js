import { NextResponse } from "next/server";

export async function proxy(request) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get("token")?.value;
  let logado = false;
  if (token) {
    try {
      const response = await fetch(`${process.env.NEXT_PUBLIC_API_URL || "http://localhost:5000"}/usuario/me`, {
        headers: { Cookie: `token=${token}` }, cache: "no-store", signal: AbortSignal.timeout(5000),
      });
      logado = response.ok;
    } catch {}
  }
  const restrita = pathname.startsWith("/sala") || pathname.startsWith("/usuario");
  if (restrita && !logado) {
    const url = new URL("/auth", request.url);
    url.searchParams.set("next", pathname);
    const response = NextResponse.redirect(url);
    response.cookies.delete("token");
    return response;
  }
  if (pathname === "/auth" && logado) return NextResponse.redirect(new URL("/sala/listar", request.url));
  const response = NextResponse.next();
  if (token && !logado) response.cookies.delete("token");
  return response;
}

export const config = { matcher: ["/auth", "/sala/:path*", "/usuario/:path*"] };
