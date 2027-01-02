"use client";

import { useQuery } from "@tanstack/react-query";
import { getDoctorProfile } from "@/features/doctor/profile/api/profile.api";

export const doctorProfileQueryKey = ["doctor", "profile"] as const;

export const useDoctorProfile = () =>
  useQuery({
    queryKey: doctorProfileQueryKey,
    queryFn: ({ signal }) => getDoctorProfile(signal),
  });
