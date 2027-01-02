"use client";

import { keepPreviousData, useQuery } from "@tanstack/react-query";

import { getDoctorDashboard } from "@/features/doctor/dashboard/api/dashboard.api";
import { DASHBOARD_QUERY_KEY } from "@/features/doctor/dashboard/constants/dashboard.constants";
import type { DashboardTimeRange } from "@/features/doctor/dashboard/types/dashboard.types";

export function useDoctorDashboard(range: DashboardTimeRange) {
  return useQuery({
    queryKey: [DASHBOARD_QUERY_KEY, range],
    queryFn: ({ signal }) => getDoctorDashboard({ range, signal }),
    // The numbers follow the cases, so they are read again on every visit.
    staleTime: 0,
    gcTime: 10 * 60_000,
    retry: 1,
    placeholderData: keepPreviousData,
    refetchOnWindowFocus: true,
    networkMode: "always",
  });
}
