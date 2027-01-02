"use client";

import {useRef,useState} from "react";
import {ApiError} from "@/lib/api-error";

// Passwords and recovery credentials must never become cached mutation variables.
export function useAuthAction<T>(submit:(input:T)=>Promise<void>){
  const active=useRef(false);
  const retryAt=useRef(0);
  const [state,setState]=useState<{status:"idle"|"pending"|"success"|"error";error?:unknown}>({status:"idle"});
  const mutate=async(input:T)=>{
    if(active.current)return;
    const remaining=Math.ceil((retryAt.current-Date.now())/1000);
    if(remaining>0){
      setState({status:"error",error:new ApiError("http","Please wait before trying again.",429,undefined,remaining)});
      return;
    }
    active.current=true;
    setState({status:"pending"});
    try{
      await submit(input);
      setState({status:"success"});
    }catch(error){
      if(error instanceof ApiError && error.status===429)retryAt.current=Date.now()+(error.retryAfterSeconds??60)*1000;
      setState({status:"error",error});
    }finally{active.current=false;}
  };
  return {mutate,reset:()=>setState({status:"idle"}),isPending:state.status==="pending",isSuccess:state.status==="success",error:state.error};
}
