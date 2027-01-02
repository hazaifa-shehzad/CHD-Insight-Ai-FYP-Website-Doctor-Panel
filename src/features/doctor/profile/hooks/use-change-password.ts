"use client";
import {useQueryClient} from "@tanstack/react-query";
import {toast} from "sonner";
import {doctorSession,serializeSession} from "@/auth/doctor-session";
import {useAuthAction} from "@/auth/hooks/use-auth-action";
import {changeDoctorPassword} from "@/features/doctor/profile/api/profile.api";
import type {ChangePasswordInput} from "@/features/doctor/profile/types/profile.types";

export function useChangePassword(){
 const session=doctorSession(useQueryClient());
 return useAuthAction<ChangePasswordInput>(input=>serializeSession(async()=>{
   await changeDoctorPassword(input);
   session.passwordChanged();
   toast.success("Password changed. Sign in with your new password.");
 }));
}
