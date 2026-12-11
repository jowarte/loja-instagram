import { withAuth } from "next-auth/middleware";
import { NextResponse } from "next/server";

export const proxy = withAuth(
  function proxy(req) {
    const token = req.nextauth.token;
    const { pathname } = req.nextUrl;

    const isSuperadmin = token?.role === "superadmin";
    const isSaaSStaff = token?.role === "admin" && token?.vendorUid === "vendor_main_01";
    const isImpersonating = !!(token as any)?.originalAdminId;
    const isPlatformAdmin = isSuperadmin || isSaaSStaff || isImpersonating;

    // 1. Área Administrativa do Biosite (exige login de admin)
    const biositeAdminPaths = ["/biosite/config", "/biosite/plans", "/biosite/clients"];
    const isBiositeAdmin = pathname.startsWith("/admin/linknabio") || biositeAdminPaths.some(r => pathname === r || pathname.startsWith(r + "/"));

    if (isBiositeAdmin) {
      if (!token) {
        return NextResponse.redirect(new URL("/biosite/login", req.url));
      }
      return NextResponse.next();
    }

    // 2. Área Admin Principal (Noé Flow): Apenas superadmin ou gestores da plataforma
    if (pathname.startsWith("/admin")) {
      if (!isPlatformAdmin) {
        return NextResponse.redirect(new URL("/biosite", req.url));
      }

      if (isSaaSStaff) {
        let perms: string[] = [];
        try {
          perms = JSON.parse((token.permissions as string) || "[]");
        } catch(e) {}

        const pathSegment = pathname.split("/")[2];
        if (pathSegment && pathSegment !== "staff") {
           if (!perms.includes(pathSegment)) {
             return NextResponse.redirect(new URL("/admin", req.url));
           }
        }
      }

      return NextResponse.next();
    }

    // 3. Páginas de Autenticação (/auth): Redireciona se já estiver logado
    if (pathname.startsWith("/auth")) {
      if (token) {
        if (isPlatformAdmin) {
          return NextResponse.redirect(new URL("/admin", req.url));
        }
        return NextResponse.redirect(new URL("/biosite", req.url));
      }
      return NextResponse.next();
    }

    // 4. Áreas de Painel / Dashboard Protegidas do Usuário (exigem conta e login)
    const protectedUserRoutes = [
      "/dashboard",
      "/bot-flows",
      "/chat",
      "/campaigns",
      "/contacts",
      "/whatsapp-groups",
      "/bot-replies",
      "/media",
      "/templates",
      "/settings",
      "/crm",
      "/onboarding",
      "/painel-noe",
      "/wpfak"
    ];

    if (protectedUserRoutes.some(route => pathname.startsWith(route))) {
      if (!token) {
        return NextResponse.redirect(new URL("/biosite/login", req.url));
      }
      if (!isPlatformAdmin && token.role === "client") {
        return NextResponse.redirect(new URL("/biosite", req.url));
      }
      return NextResponse.next();
    }

    // 5. TODAS AS OUTRAS ROTAS SÃO PÚBLICAS (Home, Planos, Simulador Pro, Funis de Venda, Venda Mais, Jogos Gamificados, Biosites, Catalogo, Quiz, Nichos, Fidelidade, Agendamentos, etc.)
    return NextResponse.next();
  },
  {
    callbacks: {
      authorized: () => true,
    },
  }
);

export const config = {
  matcher: [
    "/((?!api|_next/static|_next/image|favicon.ico|sitemap.xml|robots.txt).*)",
  ],
};
