"use client";

import { useMutation, useQueryClient } from "@tanstack/react-query";
import { doctorSession } from "@/auth/doctor-session";
import { uncertainWrite } from "@/features/cases/utils/case-errors";
import {
  getDoctorProfile,
  revokeDoctorSession,
} from "@/features/doctor/profile/api/profile.api";
import { doctorProfileQueryKey as key } from "@/features/doctor/profile/hooks/use-doctor-profile";
import type { DoctorProfileResponse } from "@/features/doctor/profile/types/profile.types";
import { ApiError } from "@/lib/api-error";

export const useRevokeSession = () => {
  const client = useQueryClient();
  const account = doctorSession(client).accountSignal;
  return useMutation({
    retry: false,
    gcTime: 0,
    networkMode: "always",
    mutationFn: async ({ sessionId }: { sessionId: string }) => {
      account.throwIfAborted();
      try {
        await revokeDoctorSession({ sessionId }, account);
      } catch (error) {
        account.throwIfAborted();
        const ended = error instanceof ApiError && error.status === 404;
        if (!ended && !uncertainWrite(error)) throw error;
        if (!ended) {
          const latest = await getDoctorProfile(account);
          if (latest.sessions.some(({ id }) => id === sessionId)) throw error;
        }
      }
      await client.cancelQueries({ queryKey: key });
      account.throwIfAborted();
      client.setQueryData<DoctorProfileResponse>(
        key,
        (current) =>
          current && {
            ...current,
            sessions: current.sessions.filter(({ id }) => id !== sessionId),
          },
      );
    },
  });
};
