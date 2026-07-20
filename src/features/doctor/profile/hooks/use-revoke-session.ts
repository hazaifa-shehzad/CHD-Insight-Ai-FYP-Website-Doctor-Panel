"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { toast } from "sonner";
import { revokeDoctorSession } from "@/features/doctor/profile/api/profile.api";
import { doctorProfileQueryKey } from "@/features/doctor/profile/hooks/use-doctor-profile";
import type { DoctorProfileResponse } from "@/features/doctor/profile/types/profile.types";

export const useRevokeSession = () => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: revokeDoctorSession,
    onSuccess: ({ sessionId }) => {
      queryClient.setQueryData<DoctorProfileResponse>(doctorProfileQueryKey, (current) => current ? { ...current, sessions: current.sessions.filter((session) => session.id !== sessionId) } : current);
      toast.success("Session revoked successfully.");
    },
    onError: () => toast.error("The selected session could not be revoked."),
  });
};
