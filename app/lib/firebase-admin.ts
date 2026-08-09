import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";

// Some env var UIs (Vercel included) store pasted quotes as literal
// characters, and copy-paste can leave the \n escapes unconverted — strip
// wrapping quotes and normalize escaped newlines defensively either way.
const privateKey = (process.env.FIREBASE_PRIVATE_KEY || "")
  .trim()
  .replace(/^"([\s\S]*)"$/, "$1")
  .replace(/\\n/g, "\n");

const adminApp = getApps()[0] ?? initializeApp({
  credential: cert({
    projectId: process.env.FIREBASE_PROJECT_ID,
    clientEmail: process.env.FIREBASE_CLIENT_EMAIL,
    privateKey,
  }),
});

export const adminAuth = getAuth(adminApp);

export async function verifyRequestToken(request: Request) {
  const authHeader = request.headers.get("authorization") || "";
  const match = authHeader.match(/^Bearer (.+)$/);
  if (!match) return null;

  try {
    return await adminAuth.verifyIdToken(match[1]);
  } catch {
    return null;
  }
}
