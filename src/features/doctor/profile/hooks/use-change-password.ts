"use client";

import { useMutation } from "@tanstack/react-query";
import { toast } from "sonner";
import { changeDoctorPassword } from "@/features/doctor/profile/api/profile.api";

export const useChangePassword = () =>
  useMutation({
    mutationFn: changeDoctorPassword,
    onSuccess: () => toast.success("Password changed successfully."),
    onError: (error: Error) => toast.error(error.message || "Password could not be changed."),
  });
