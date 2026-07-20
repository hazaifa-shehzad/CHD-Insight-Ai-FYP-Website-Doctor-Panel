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
          CHD Insight AI supports clinical decision-making and does not replace
          qualified medical judgment.
        </p>
      }
    >
      <LoginForm redirectTo={redirectTo} />
    </AuthShell>
  );
}
