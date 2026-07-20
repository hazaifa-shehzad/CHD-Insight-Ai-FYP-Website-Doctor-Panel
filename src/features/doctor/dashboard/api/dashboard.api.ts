import axios from "axios";

import {
  DASHBOARD_API_ENDPOINT,
  MOCK_REQUEST_DELAY_MS,
} from "@/features/doctor/dashboard/constants/dashboard.constants";
import type {
  DashboardApiResponse,
  DashboardQueryParams,
  DoctorDashboardData,
} from "@/features/doctor/dashboard/types/dashboard.types";
import { buildMockDoctorDashboard } from "@/features/doctor/dashboard/utils/dashboard.utils";

function wait(delayMs: number, signal?: AbortSignal): Promise<void> {
  if (signal?.aborted) {
    return Promise.reject(
      new DOMException("The request was aborted.", "AbortError"),
    );
  }

  return new Promise((resolve, reject) => {
    const handleAbort = () => {
      clearTimeout(timeoutId);
      reject(new DOMException("The request was aborted.", "AbortError"));
    };
    const timeoutId = setTimeout(() => {
      signal?.removeEventListener("abort", handleAbort);
      resolve();
    }, delayMs);

    signal?.addEventListener("abort", handleAbort, { once: true });
  });
}

export async function getDoctorDashboard({
  range,
  signal,
}: DashboardQueryParams): Promise<DoctorDashboardData> {
  const mocksEnabled =
    process.env.NEXT_PUBLIC_USE_DASHBOARD_MOCKS !== "false";

  if (mocksEnabled) {
    await wait(MOCK_REQUEST_DELAY_MS, signal);
    return buildMockDoctorDashboard(range);
  }

  const response = await axios.get<DashboardApiResponse>(
    DASHBOARD_API_ENDPOINT,
    {
      params: { range },
      signal,
      withCredentials: true,
    },
  );

  return response.data.data;
}
