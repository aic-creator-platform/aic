/* AIC Creator Platform: Better Auth's endpoints (/api/auth/*): sign-in, sign-out, sessions, password reset, and
   later Google and Discord sign-in (/api/auth/callback/google and /api/auth/callback/discord). */
import { getAuth } from '@/lib/server/auth';

export async function GET(request: Request) {
  return getAuth().handler(request);
}

export async function POST(request: Request) {
  return getAuth().handler(request);
}
