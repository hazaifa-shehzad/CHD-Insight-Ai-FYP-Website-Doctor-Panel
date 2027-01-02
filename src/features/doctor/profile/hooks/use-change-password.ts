"use client";
import { useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { doctorSession, serializeSession } from "@/auth/doctor-session";
import { useAuthAction } from "@/auth/hooks/use-auth-action";
import { uncertainWrite } from "@/features/cases/utils/case-errors";
import { changeDoctorPassword } from "@/features/doctor/profile/api/profile.api";
import type { ChangePasswordInput } from "@/features/doctor/profile/types/profile.types";
import { ApiError } from "@/lib/api-error";

export function useChangePassword() {
  const client = useQueryClient();
  const session = doctorSession(client);
  return useAuthAction<ChangePasswordInput>(async (input) => {
    const account = session.accountSignal;
    try {
      await serializeSession(async () => {
        await changeDoctorPassword(input);
        if (account.aborted) return;
        session.passwordChanged();
        toast.success("Password changed. Sign in with your new password.");
      });
    } catch (error) {
      if (account.aborted || !uncertainWrite(error)) throw error;
      // The reply was lost. A changed password ends every session, so the session tells.
      const access = await client.fetchQuery(session.options);
      if (access.state === "expired" || access.state === "anonymous") {
        toast.info(
          "The password may have changed. Sign in with the new password first.",
        );
        return;
      }
      throw new ApiError(
        "invalid",
        access.state === "verified"
          ? "The change was not confirmed and you are still signed in, so your old password should still work. Try again."
          : "The change could not be confirmed. Check your connection. If you are asked to sign in, try the new password first.",
      );
    }
  });
}
