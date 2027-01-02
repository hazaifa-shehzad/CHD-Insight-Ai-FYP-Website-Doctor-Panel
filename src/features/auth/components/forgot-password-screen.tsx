import { AuthShell } from "@/auth/components/auth-shell";
import { ForgotPasswordForm } from "@/auth/components/forgot-password-form";

export function ForgotPasswordScreen() {
  return (
    <AuthShell
      title="Reset your password"
      description="Enter your authorized work email. Email recovery requires a delivery service configured by your organization."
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
