export const AUTH_API_BASE_URL =
  process.env.NEXT_PUBLIC_API_BASE_URL?.replace(/\/$/, "") ?? "/api/v1";

export const AUTH_ENDPOINTS = {
  login: "/auth/login",
  logout: "/auth/logout",
  forgotPassword: "/auth/forgot-password",
  resetPassword: "/auth/reset-password",
  currentUser: "/auth/me",
  refreshSession: "/auth/refresh",
} as const;

export const AUTH_ROUTES = {
  login: "/login",
  forgotPassword: "/forgot-password",
  authenticatedHome: "/doctor/dashboard",
} as const;

export const AUTH_QUERY_KEYS = {
  all: ["auth"] as const,
  currentUser: ["auth", "current-user"] as const,
} as const;

export const AUTH_VALIDATION = {
  emailMaxLength: 254,
  loginPasswordMaxLength: 128,
  resetPasswordMinLength: 12,
  resetPasswordMaxLength: 128,
} as const;

export const AUTH_MESSAGES = {
  loginSuccess: "Welcome back. Your secure session is ready.",
  logoutSuccess: "You have been signed out securely.",
  logoutFailed:
    "You are still signed in. The server did not confirm the sign-out. Please try again.",
  forgotPasswordSuccess:
    "If an account exists for this email, password reset instructions have been sent.",
  resetPasswordSuccess: "Your password has been updated successfully.",
  invalidResetLink:
    "This password reset link is missing or invalid. Request a new link to continue.",
  genericError: "Something went wrong. Please try again.",
} as const;

export const AUTH_STYLES = {
  field:
    "h-12 w-full rounded-lg border border-input bg-card px-3.5 text-base text-foreground outline-none transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60",
  label: "text-[0.9375rem] font-semibold text-foreground",
  primaryButton:
    "inline-flex h-12 w-full items-center justify-center gap-2 rounded-lg bg-primary px-4 text-base font-semibold text-primary-foreground transition hover:bg-primary-strong focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60",
  secondaryButton:
    "inline-flex h-11 items-center justify-center rounded-lg border border-border bg-background px-4 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60",
  inlineLink:
    "font-semibold text-primary-strong underline-offset-4 transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  error:
    "rounded-lg bg-destructive/10 px-4 py-3 text-sm text-destructive",
  success:
    "rounded-lg bg-accent px-4 py-3 text-sm text-foreground",
  checkbox:
    "size-4 shrink-0 border border-input bg-background accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
} as const;
