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

export const AUTH_DEMO_CREDENTIALS = {
  email: "doctor@chdinsight.ai",
  password: "password",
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
  forgotPasswordSuccess:
    "If an account exists for this email, password reset instructions have been sent.",
  resetPasswordSuccess: "Your password has been updated successfully.",
  invalidResetLink:
    "This password reset link is missing or invalid. Request a new link to continue.",
  genericError: "Something went wrong. Please try again.",
} as const;

export const AUTH_STYLES = {
  field:
    "h-11 w-full border border-input bg-background px-3 text-sm text-foreground shadow-sm outline-none transition placeholder:text-muted-foreground focus-visible:border-primary focus-visible:ring-2 focus-visible:ring-primary/20 disabled:cursor-not-allowed disabled:opacity-60",
  label: "text-sm font-medium text-foreground",
  primaryButton:
    "inline-flex h-11 w-full items-center justify-center gap-2 bg-primary px-4 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90 focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60",
  secondaryButton:
    "inline-flex h-10 items-center justify-center border border-border bg-background px-4 text-sm font-medium text-foreground transition hover:bg-muted focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-60",
  inlineLink:
    "font-medium text-primary underline-offset-4 transition hover:underline focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
  error:
    "border border-destructive/30 bg-destructive/10 px-3 py-2.5 text-sm text-destructive",
  success:
    "border border-primary/25 bg-primary/10 px-3 py-2.5 text-sm text-foreground",
  checkbox:
    "size-4 shrink-0 border border-input bg-background accent-primary focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-primary focus-visible:ring-offset-2 focus-visible:ring-offset-background",
} as const;
