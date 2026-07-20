import { ResetPasswordScreen } from "@/features/auth/components/reset-password-screen";

export default async function ResetPasswordPage({
  searchParams,
}: {
  searchParams: Promise<{ token?: string | string[] }>;
}) {
  const { token } = await searchParams;
  return <ResetPasswordScreen token={typeof token === "string" ? token : undefined} />;
}
