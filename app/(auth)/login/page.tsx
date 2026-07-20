import { LoginScreen } from "@/features/auth/components/login-screen";

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ redirectTo?: string | string[] }>;
}) {
  const { redirectTo } = await searchParams;
  return <LoginScreen redirectTo={typeof redirectTo === "string" ? redirectTo : undefined} />;
}
