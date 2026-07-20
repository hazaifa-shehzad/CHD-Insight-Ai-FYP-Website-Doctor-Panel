import { AuthShell } from "@/auth/components/auth-shell";
import { ForgotPasswordForm } from "@/auth/components/forgot-password-form";

export function ForgotPasswordScreen() {
  return (
    <AuthShell
      eyebrow="Secure account recovery"
      title="Reset your password"
      description="Enter your authorized work email. We will send secure reset instructions if an account is associated with it."
      footer={
        <p>
          For account access problems that cannot be resolved by email, contact
          your organization&apos;s authorized support team.
        </p>
      }
    >
      <ForgotPasswordForm />
    </AuthShell>
  );
}
