import { createHmac, timingSafeEqual } from "node:crypto";
import { NextResponse } from "next/server";

export const runtime = "nodejs";

function createSessionToken(secret: string) {
  return createHmac("sha256", secret).update("studyagent-session").digest("hex");
}

function safeEqual(a: string, b: string) {
  const left = Buffer.from(a);
  const right = Buffer.from(b);
  return left.length === right.length && timingSafeEqual(left, right);
}

function isAuthorized(request: Request, secret: string) {
  const cookieHeader = request.headers.get("cookie") || "";
  const token = cookieHeader
    .split(";")
    .map((part) => part.trim())
    .find((part) => part.startsWith("studyagent_session="))
    ?.slice("studyagent_session=".length);

  return Boolean(token && safeEqual(token, createSessionToken(secret)));
}

export async function GET(request: Request) {
  const secret = process.env.STUDYAGENT_ACCESS_PASSWORD;
  if (!secret) return NextResponse.json({ configured: false, authenticated: false });
  return NextResponse.json({ configured: true, authenticated: isAuthorized(request, secret) });
}

export async function POST(request: Request) {
  const secret = process.env.STUDYAGENT_ACCESS_PASSWORD;
  if (!secret) {
    return NextResponse.json({ error: "Сначала настройте STUDYAGENT_ACCESS_PASSWORD в Vercel." }, { status: 503 });
  }

  const body = await request.json().catch(() => null);
  const password = typeof body?.password === "string" ? body.password : "";
  if (!safeEqual(password, secret)) {
    return NextResponse.json({ error: "Неверный пароль." }, { status: 401 });
  }

  const response = NextResponse.json({ authenticated: true });
  response.cookies.set("studyagent_session", createSessionToken(secret), {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "strict",
    path: "/",
    maxAge: 60 * 60 * 24 * 14
  });
  return response;
}
