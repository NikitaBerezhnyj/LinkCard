import { ForgotPasswordFormValues } from "@/schemas/forgotPasswordSchema";
import { LoginFormValues } from "@/schemas/loginSchema";
import { RegisterFormValues } from "@/schemas/registerSchema";
import { ResetPasswordFormValues } from "@/schemas/resetPasswordSchema";
import { IAuthResponse } from "@/types/auth";
import { ApiError } from "@/lib/apiError";

async function parseJsonOrThrow(res: Response) {
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new ApiError(res.status, data);
  return data;
}

export async function loginRequest(
  payload: LoginFormValues
): Promise<{ accessToken: string; user?: IAuthResponse["user"] }> {
  const res = await fetch("/api/auth/login", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return parseJsonOrThrow(res);
}

export async function registerRequest(payload: RegisterFormValues) {
  const res = await fetch("/api/auth/register", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return parseJsonOrThrow(res);
}

export async function confirmEmailRequest(
  token: string,
  payload: { id: string; email: string }
): Promise<{ accessToken?: string; user?: IAuthResponse["user"] }> {
  const res = await fetch(`/api/auth/confirm-email/${token}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return parseJsonOrThrow(res);
}

export async function resendConfirmationRequest(email: string) {
  const res = await fetch("/api/auth/resend-confirmation", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email })
  });
  return parseJsonOrThrow(res);
}

export async function forgotPasswordRequest(payload: ForgotPasswordFormValues) {
  const res = await fetch("/api/auth/forgot-password", {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return parseJsonOrThrow(res);
}

export async function resetPasswordRequest(token: string, payload: ResetPasswordFormValues) {
  const res = await fetch(`/api/auth/reset-password/${token}`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload)
  });
  return parseJsonOrThrow(res);
}

export async function logoutRequest() {
  const res = await fetch("/api/auth/logout", { method: "POST" });
  return parseJsonOrThrow(res);
}
