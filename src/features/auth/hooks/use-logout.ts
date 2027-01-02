"use client";

import { useQueryClient } from "@tanstack/react-query";
import { doctorSession } from "@/auth/doctor-session";

export function useLogout() {
  const session=doctorSession(useQueryClient());
  return ()=>void session.logout();
}
