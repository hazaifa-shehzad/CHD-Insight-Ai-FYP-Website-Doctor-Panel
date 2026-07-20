"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { updateDoctorProfile } from "@/features/doctor/profile/api/profile.api";
import { doctorProfileQueryKey } from "@/features/doctor/profile/hooks/use-doctor-profile";
import type { DoctorProfileResponse } from "@/features/doctor/profile/types/profile.types";

export const useUpdateProfile = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: updateDoctorProfile,
    onSuccess: (profile) => {
      queryClient.setQueryData<DoctorProfileResponse>(doctorProfileQueryKey, (current) => current ? { ...current, profile } : current);
      toast.success("Profile information updated.");
    },
    onError: () => toast.error("Profile information could not be updated."),
  });
};
