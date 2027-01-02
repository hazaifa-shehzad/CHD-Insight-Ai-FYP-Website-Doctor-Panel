import { type QueryClient } from "@tanstack/react-query";
import axios from "axios";
import { toast } from "sonner";
import { apiClient, hasDoctorCsrf, type SessionRequest } from "@/lib/api-client";
import { ApiError } from "@/lib/api-error";
import { authApi } from "./api/auth.api";
import { AUTH_QUERY_KEYS, AUTH_ROUTES } from "./constants/auth.constants";
import type { AuthUser, CurrentUserResponse, LoginRequest } from "./types/auth.types";

const key = AUTH_QUERY_KEYS.currentUser;
const portal = "chd-doctor-session";
type Access =
  | ({ state:"verified" } & CurrentUserResponse)
  | {state:"checking"|"anonymous"|"expired"|"forbidden"|"ending"|"logout-failed"|"ended"}
  // "held" is the last confirmed doctor. Their screens stay mounted but hidden, so an
  // unfinished form survives a check that is still running or could not be completed.
  | {state:"restoring"; held:AuthUser}
  | {state:"unavailable"; message:string; held?:AuthUser};

type EventName="login"|"refresh"|"logout-start"|"logout-failed"|"logout"|"reset";
function channel() {
  try { return new BroadcastChannel(portal); } catch { return null; }
}

// Identifies this tab to itself: a second channel in one page also receives its messages.
const tab=Math.random().toString(36).slice(2);

function notify(event:EventName, waitUntil?:number) {
  const sender=channel();
  sender?.postMessage({event,waitUntil,tab});
  sender?.close();
}

export async function serializeSession<T>(operation:()=>Promise<T>):Promise<T> {
  if(!navigator.locks) return operation();
  return await navigator.locks.request(portal,operation);
}

function status(error:unknown) {
  return error instanceof ApiError ? error.status : undefined;
}

/** A failure that says nothing about the session: no connection, timeout, limit or server fault. */
function temporary(error:unknown) {
  if(!(error instanceof ApiError)) return false;
  return error.kind==="network" || error.kind==="timeout" || error.status===429 || (error.status ?? 0)>=500;
}

function stopped(access?:Access) {
  return access?.state==="ending" || access?.state==="ended" || access?.state==="logout-failed";
}

// The current-user query is the sole source of access decisions. This object
// owns coordination and cancellation, never a second copy of the account.
class DoctorSession {
  private scope=new AbortController();
  private retryAt=0;
  private signingOut?:Promise<void>;

  constructor(private client:QueryClient) {}

  private get access() {return this.client.getQueryData<Access>(key)}

  // Async screen callbacks must also stop when the originating account is discarded.
  get accountSignal() { return this.scope.signal; }

  private purge() {
    toast.dismiss();
    this.scope.abort();
    this.scope=new AbortController();
    this.client.removeQueries({predicate:q=>q.queryKey[0]!==key[0]});
    this.client.getMutationCache().clear();
  }

  private close(state: "checking"|"ending"|"ended"|"logout-failed"|"expired") {
    void this.client.cancelQueries({queryKey:key});
    this.purge();
    this.client.setQueryData<Access>(key,{state});
  }

  private async restore(signal:AbortSignal) {
    // A queued tab must check the shared cookies again *inside* the lock.
    return serializeSession(async()=>{
      signal.throwIfAborted();
      try {return await authApi.getCurrentUser(signal)}
      catch(error){
        if(status(error)!==401) throw error;
        // Without mutual exclusion, do not risk replaying a retired credential.
        if(!navigator.locks || !hasDoctorCsrf()) throw error;
      }
      signal.throwIfAborted();
      if(Date.now()<this.retryAt) throw new ApiError("http","Please wait before checking access again.",429);
      try {
        // Never abandon a rotation halfway through cookie delivery. Logout
        // acquires this same lock and uses the latest cookies.
        const rotated=await authApi.refreshSession();
        signal.throwIfAborted();
        const current=await authApi.getCurrentUser(signal);
        if(rotated.user.id!==current.user.id) throw new ApiError("invalid","The signed-in account changed.");
        notify("refresh");
        return current;
      } catch(error){
        if(status(error)!==409) throw error;
        // Give the winning tab time to apply Set-Cookie. Never rotate again.
        await new Promise(resolve=>setTimeout(resolve,300));
        signal.throwIfAborted();
        return authApi.getCurrentUser(signal);
      }
    });
  }

  readonly options={
    queryKey:key,
    retry:false,
    staleTime:0,
    networkMode:"always" as const,
    queryFn:({signal}:{signal:AbortSignal})=>this.verify(signal),
  };

  private async verify(signal:AbortSignal):Promise<Access>{
    const previous=this.access;
    if(previous && stopped(previous)) return previous;
    const held=previous?.state==="verified" ? previous.user
      : previous?.state==="restoring" || previous?.state==="unavailable" ? previous.held : undefined;
    try{
      let current:CurrentUserResponse;
      try{
        current=await authApi.getCurrentUser(signal);
      }catch(error){
        signal.throwIfAborted();
        if(status(error)!==401 || !hasDoctorCsrf()) throw error;
        if(held){
          const restoring:Access={state:"restoring",held};
          this.client.setQueryData<Access>(key,restoring);
        }
        current=await this.restore(signal);
      }
      signal.throwIfAborted();
      if(current.user.role!=="doctor") throw new ApiError("http","Doctor access required.",403);
      if(held?.id!==current.user.id) this.purge();
      return {state:"verified",user:current.user};
    }catch(error){
      signal.throwIfAborted();
      const keep=temporary(error) ? held : undefined;
      if(!keep) this.purge();
      if(status(error)===401) return {state:held || previous?.state==="expired"?"expired":"anonymous"};
      if(status(error)===403) return {state:"forbidden"};
      // A locally delayed retry must not extend the wait the server asked for.
      if(error instanceof ApiError && error.status===429 && Date.now()>=this.retryAt){
        this.retryAt=Date.now()+(error.retryAfterSeconds??60)*1000;
        notify("refresh",this.retryAt);
      }
      return {state:"unavailable",held:keep,message:status(error)===429
        ?"Too many attempts. Please wait before checking access again."
        :"Your account could not be checked, so the workspace stays closed."};
    }
  }

  private recheck() {
    return this.client.fetchQuery(this.options);
  }

  connect(){
    const events=channel();
    if(events) events.onmessage=({data})=>{
      if(data?.tab===tab) return;
      switch(data?.event){
        case "login":
          this.retryAt=0;
          this.close("checking");
          void this.recheck().catch(()=>{});
          break;
        case "refresh":
          if(Number.isFinite(data.waitUntil))this.retryAt=Math.max(this.retryAt,data.waitUntil);
          else if(!stopped(this.access) && this.access?.state!=="verified") void this.recheck().catch(()=>{});
          break;
        case "logout-start":
          this.close("ending");
          // The lock frees when that tab finishes, or closes before it could report.
          void serializeSession(async()=>{}).then(()=>setTimeout(()=>{
            if(this.access?.state==="ending" && !this.signingOut) this.close("logout-failed");
          },1000));
          break;
        case "logout-failed":this.close("logout-failed");break;
        case "logout":this.close("ended");break;
        case "reset":this.close("expired");break;
      }
    };
    const interceptor=apiClient.interceptors.request.use(async(config:SessionRequest)=>{
      if(config.url?.startsWith("/auth/")) return config;
      const scope=this.scope.signal;
      // Not sent yet, so waiting for the same doctor to be confirmed repeats nothing.
      if(this.access?.state==="restoring") await this.recheck().catch(()=>{});
      const access=this.access;
      if(scope.aborted || access?.state!=="verified") throw new axios.CanceledError("Session unavailable.");
      config.signal=config.signal ? AbortSignal.any([scope,config.signal as AbortSignal]) : scope;
      if(config.url!=="/doctor/profile/change-password"){
        config.onUnauthorized=async replayed=>{
          if(scope.aborted)return false;
          if(replayed){this.close("expired");return false}
          // React Query joins simultaneous failures on the same current-user key.
          const result=await this.recheck().catch(()=>undefined);
          return !scope.aborted && result?.state==="verified" && result.user.id===access.user.id;
        }
      }
      return config;
    });

    const hide=()=>{
      // Hide even portalled dialogs before the browser freezes the document.
      document.documentElement.style.visibility="hidden";
      if(!stopped(this.access)) this.close("checking");
    };
    const show=(event:PageTransitionEvent)=>{
      if(event.persisted) {
        if(!stopped(this.access)) this.close("checking");
        window.location.reload();
      }
    };
    window.addEventListener("pagehide",hide);
    window.addEventListener("pageshow",show);
    return ()=>{
      events?.close();
      apiClient.interceptors.request.eject(interceptor);
      window.removeEventListener("pagehide",hide);
      window.removeEventListener("pageshow",show);
      this.purge();
    };
  }

  async login(input:LoginRequest) {
    return serializeSession(async()=>{
      const session=await authApi.login(input);
      this.retryAt=0;
      this.close("checking");
      notify("login");
      return session;
    });
  }

  logout(){
    if(this.signingOut)return this.signingOut;
    this.close("ending");
    notify("logout-start");
    this.signingOut=serializeSession(()=>authApi.logout()).then(()=>{
      this.close("ended");
      notify("logout");
      window.location.replace(AUTH_ROUTES.login);
    },()=>{
      this.close("logout-failed");
      notify("logout-failed");
    }).finally(()=>{this.signingOut=undefined});
    return this.signingOut;
  }

  passwordChanged(){
    this.close("expired");
    notify("reset");
  }
}

const sessions=new WeakMap<QueryClient,DoctorSession>();
export function doctorSession(client:QueryClient) {
  let session=sessions.get(client);
  if(!session){
    session=new DoctorSession(client);
    sessions.set(client,session);
  }
  return session;
}
