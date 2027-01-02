"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { AUTH_QUERY_KEYS } from "@/auth/constants/auth.constants";
import { doctorSession } from "@/auth/doctor-session";
import { uncertainWrite } from "@/features/cases/utils/case-errors";
import { DASHBOARD_QUERY_KEY } from "@/features/doctor/dashboard/constants/dashboard.constants";
import {
  getDoctorProfile,
  updateDoctorProfile,
} from "@/features/doctor/profile/api/profile.api";
import { doctorProfileQueryKey as key } from "@/features/doctor/profile/hooks/use-doctor-profile";
import type { ProfileChanges } from "@/features/doctor/profile/schemas/profile.schema";
import type {
  DoctorProfile,
  DoctorProfileResponse,
} from "@/features/doctor/profile/types/profile.types";
import { hasProfileChanges } from "@/features/doctor/profile/utils/profile.utils";
import { ApiError } from "@/lib/api-error";

export const useUpdateProfile = () => {
  const client = useQueryClient();
  const account = doctorSession(client).accountSignal;

  /** The reply was lost, so the stored profile decides whether the save arrived. */
  async function findSaved(changes: ProfileChanges): Promise<DoctorProfile> {
    let latest: DoctorProfileResponse;
    try {
      latest = await getDoctorProfile(account);
    } catch {
      account.throwIfAborted();
      throw new ApiError(
        "invalid",
        "The save could not be confirmed. Your changes are still here. Check your connection and save again.",
      );
    }
    account.throwIfAborted();
    if (hasProfileChanges(latest.profile, changes)) return latest.profile;
    throw new ApiError(
      "invalid",
      "Your profile was not saved. Your changes are still here, so you can try again.",
    );
  }

  return useMutation({
    retry: false,
    gcTime: 0,
    networkMode: "always",
    mutationFn: async (changes: ProfileChanges) => {
      account.throwIfAborted();
      let saved: DoctorProfile;
      try {
        saved = await updateDoctorProfile(changes, account);
      } catch (error) {
        account.throwIfAborted();
        if (!uncertainWrite(error)) throw error;
        saved = await findSaved(changes);
      }
      // A read that started before the save must not bring the old values back.
      await client.cancelQueries({ queryKey: key });
      account.throwIfAborted();
      client.setQueryData<DoctorProfileResponse>(
        key,
        (current) => current && { ...current, profile: saved },
      );
      return saved;
    },
    onSuccess: () => {
      if (account.aborted) return;
      // These pages also hold the doctor's name.
      void client.invalidateQueries({ queryKey: [DASHBOARD_QUERY_KEY] });
      void client.invalidateQueries({ queryKey: AUTH_QUERY_KEYS.currentUser });
    },
  });
};
