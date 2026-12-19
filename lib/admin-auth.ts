
import { cookies } from "next/headers";
import { jwtVerify } from "jose";

export async function isAdminAuthenticated(): Promise<boolean> {
  const token = (await cookies()).get("admin_session")?.value;
  const secret = process.env.SESSION_SECRET;

  if (!token || !secret) {
    return false;
  }

  try {
    await jwtVerify(token, new TextEncoder().encode(secret));
    return true;
  } catch {
    return false;
  }
}
