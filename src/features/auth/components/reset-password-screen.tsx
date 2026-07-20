import { AuthShell } from "@/auth/components/auth-shell";
import { ResetPasswordForm } from "@/auth/components/reset-password-form";

interface ResetPasswordScreenProps {
  token?: string;
}

export function ResetPasswordScreen({ token }: ResetPasswordScreenProps) {
  return (
    <AuthShell
      eyebrow="Secure account recovery"
      title="Create a new password"
      description="Choose a strong password for your CHD Insight AI account. The reset link can only be used for a limited time."
      footer={
        <p>
          Never share password reset links or account credentials with another
          person.
        </p>
      }
    >
      <ResetPasswordForm token={token} />
    </AuthShell>
  );
}
