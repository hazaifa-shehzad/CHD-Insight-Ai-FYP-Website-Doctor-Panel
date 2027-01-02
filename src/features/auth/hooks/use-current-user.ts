"use client";

import {useQuery,useQueryClient} from "@tanstack/react-query";
import {usePathname} from "next/navigation";
import {useEffect,useRef} from "react";
import {doctorSession} from "@/auth/doctor-session";

export function useCurrentUser(){
 const session=doctorSession(useQueryClient());
 const path=usePathname();
 const lastPath=useRef(path);
 useEffect(()=>session.connect(),[session]);
 const query=useQuery({
  ...session.options,
  refetchOnMount:"always",
  refetchOnWindowFocus:true,
  refetchInterval:query=>query.state.data?.state==="verified"?60_000:false,
 });
 const {refetch}=query;
 useEffect(()=>{
  if(path!==lastPath.current){
    lastPath.current=path;
    void refetch({cancelRefetch:false});
  }
 },[path,refetch]);
 return query;
}
