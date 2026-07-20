import { AUTH_DEMO_CREDENTIALS } from "@/auth/constants/auth.constants";
import { loginSchema } from "@/auth/schemas/login.schema";
import type { AuthSession } from "@/auth/types/auth.types";

export async function POST(request: Request) {
  let payload: unknown;
  const isFormSubmission = request.headers
    .get("content-type")
    ?.includes("application/x-www-form-urlencoded");

  try {
    if (isFormSubmission) {
      const formData = await request.formData();
      payload = {
        email: formData.get("email"),
        password: formData.get("password"),
        rememberMe: formData.get("rememberMe") === "on",
      };
    } else {
      payload = await request.json();
    }
  } catch {
    return Response.json({ message: "Invalid JSON request." }, { status: 400 });
  }

  const parsed = loginSchema.safeParse(payload);

  if (!parsed.success) {
    return Response.json(
      { message: "Enter a valid email address and password." },
      { status: 422 },
    );
  }

  if (parsed.data.password !== AUTH_DEMO_CREDENTIALS.password) {
    return Response.json(
      { message: "The email address or password is incorrect." },
      { status: 401 },
    );
  }

  const session: AuthSession = {
    user: {
      id: `demo-${parsed.data.email.replace(/[^a-z0-9]/g, "-")}`,
      email: parsed.data.email,
      firstName: "Demo",
      lastName: "Doctor",
      role: "doctor",
      institutionName: "CHD Insight AI Demo Hospital",
      permissions: [
        "cases:read",
        "cases:write",
        "analyses:run",
        "reports:read",
      ],
    },
    accessToken: "local-demo-session",
    expiresAt: new Date(Date.now() + 8 * 60 * 60 * 1000).toISOString(),
  };

  const cookieDuration = parsed.data.rememberMe
    ? "; Max-Age=2592000"
    : "";

  const sessionCookie = `chd-demo-session=active; Path=/; HttpOnly; SameSite=Lax${cookieDuration}`;

  if (isFormSubmission) {
    return new Response(null, {
      status: 303,
      headers: {
        Location: new URL("/doctor/dashboard", request.url).toString(),
        "Set-Cookie": sessionCookie,
      },
    });
  }

  return Response.json(session, {
    headers: { "Set-Cookie": sessionCookie },
  });
}
