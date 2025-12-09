import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";

export function middleware(request: NextRequest) {
  const path = request.nextUrl.pathname;

  const isPublicPath = path === "/login" || path === "/";
  const isClientPath = path.startsWith("/client");
  const isAgentPath = path.startsWith("/agent");

  const token = request.cookies.get("token")?.value || "";
  const userStr = request.cookies.get("user")?.value || "";

  if (isPublicPath && token) {
    try {
      const user = JSON.parse(decodeURIComponent(userStr));
      if (user.role === "client") {
        return NextResponse.redirect(
          new URL("/client/dashboard", request.url)
        );
      } else if (user.role === "agent") {
        return NextResponse.redirect(new URL("/agent/dashboard", request.url));
      }
    } catch (error) {
      console.error("Error parsing user:", error);
    }
  }

  if (!isPublicPath && !token) {
    return NextResponse.redirect(new URL("/login", request.url));
  }

  if ((isClientPath || isAgentPath) && userStr) {
    try {
      const user = JSON.parse(decodeURIComponent(userStr));

      if (isClientPath && user.role !== "client") {
        return NextResponse.redirect(new URL("/agent/dashboard", request.url));
      }

      if (isAgentPath && user.role !== "agent") {
        return NextResponse.redirect(new URL("/client/dashboard", request.url));
      }
    } catch (error) {
      console.error("Error parsing user:", error);
      return NextResponse.redirect(new URL("/login", request.url));
    }
  }

  return NextResponse.next();
}

export const config = {
  matcher: ["/", "/login", "/client/:path*", "/agent/:path*"],
};