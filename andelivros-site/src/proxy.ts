import { createServerClient } from "@supabase/ssr";
import { NextResponse, type NextRequest } from "next/server";
import { isSupabaseConfigured, supabaseKey, supabaseUrl } from "@/lib/supabase/config";
import { DEMO_COOKIE } from "@/lib/demo-session";

const PROTECTED = ["/portal", "/admin"];

export async function proxy(request: NextRequest) {
  const needsLogin = PROTECTED.some((p) => request.nextUrl.pathname.startsWith(p));

  if (!isSupabaseConfigured) {
    if (needsLogin && !request.cookies.get(DEMO_COOKIE)) {
      return redirectToLogin(request);
    }
    return NextResponse.next();
  }

  let response = NextResponse.next({ request });
  const supabase = createServerClient(supabaseUrl, supabaseKey, {
    cookies: {
      getAll() {
        return request.cookies.getAll();
      },
      setAll(cookiesToSet, headers) {
        cookiesToSet.forEach(({ name, value }) => request.cookies.set(name, value));
        response = NextResponse.next({ request });
        cookiesToSet.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        Object.entries(headers ?? {}).forEach(([k, v]) => response.headers.set(k, v));
      },
    },
  });

  // Renova a sessão e confere o login (checagem otimista; as páginas checam de novo).
  const { data } = await supabase.auth.getClaims();
  if (needsLogin && !data?.claims) {
    return redirectToLogin(request);
  }
  return response;
}

function redirectToLogin(request: NextRequest) {
  const url = request.nextUrl.clone();
  url.pathname = "/entrar";
  url.search = `?volta=${encodeURIComponent(request.nextUrl.pathname)}`;
  return NextResponse.redirect(url);
}

export const config = {
  matcher: ["/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|woff2)$).*)"],
};
