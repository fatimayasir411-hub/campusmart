// Own auth: bcrypt password hashes + signed JWT in an HTTP-only cookie.
import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { redirect } from "next/navigation";

export type Session = { id: number; name: string; role: "BUYER" | "VENDOR" | "ADMIN" };

const secret = () => new TextEncoder().encode(process.env.AUTH_SECRET);

export async function createSession(user: Session) {
  const token = await new SignJWT(user).setProtectedHeader({ alg: "HS256" }).setExpirationTime("7d").sign(secret());
  (await cookies()).set("session", token, {
    httpOnly: true,
    secure: process.env.NODE_ENV === "production",
    sameSite: "lax",
    path: "/",
    maxAge: 60 * 60 * 24 * 7,
  });
}

export async function getSession(): Promise<Session | null> {
  const token = (await cookies()).get("session")?.value;
  if (!token) return null;
  try {
    const { payload } = await jwtVerify(token, secret());
    return { id: payload.id as number, name: payload.name as string, role: payload.role as Session["role"] };
  } catch {
    return null;
  }
}

// Server-side role check, used in layouts, pages and actions
export async function requireRole(...roles: Session["role"][]): Promise<Session> {
  const session = await getSession();
  if (!session) redirect("/login");
  if (!roles.includes(session.role)) redirect("/");
  return session;
}
