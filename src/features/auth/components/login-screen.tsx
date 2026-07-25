import { AuthShell } from "@/auth/components/auth-shell";
import { LoginForm } from "@/auth/components/login-form";

interface LoginScreenProps {
  redirectTo?: string;
}

export function LoginScreen({ redirectTo }: LoginScreenProps) {
  return (
    <AuthShell
      title="Sign in to your clinical workspace"
      description="Use your authorized organization account to access CHD case review, evidence, and decision-support tools."
      footer={
        <p>
          Research use only. Access is limited to authorized users reviewing
          the prototype.
        </p>
      }
    >
      <LoginForm redirectTo={redirectTo} />
    </AuthShell>
  );
}
