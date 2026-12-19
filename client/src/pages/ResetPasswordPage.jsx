import { useState } from "react";
import { Link, useParams, useSearchParams } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Eye, EyeOff } from "lucide-react";
import api, { getApiError } from "../api/client";
import Button from "../components/Button";
import Card from "../components/Card";
import Input from "../components/Input";
import PageSeo from "../components/PageSeo";
import AuthLayout from "../layouts/AuthLayout";

const schema = z
  .object({
    password: z.string().min(8, "Use at least 8 characters.").max(128),
    confirmPassword: z.string(),
  })
  .refine((data) => data.password === data.confirmPassword, {
    path: ["confirmPassword"],
    message: "Passwords do not match.",
  });
function strength(password) {
  return [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
}

export default function ResetPasswordPage() {
  const [searchParams] = useSearchParams();
  const { token: pathToken } = useParams();
  const token = pathToken || searchParams.get("token") || "";
  const [error, setError] = useState("");
  const [complete, setComplete] = useState(false);
  const [saving, setSaving] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const {
    register,
    handleSubmit,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { password: "", confirmPassword: "" },
    mode: "onBlur",
  });
  const password = watch("password");

  async function submit(values) {
    if (!/^[a-f\d]{64}$/i.test(token)) {
      setError("This reset link is invalid or missing. Request a new link.");
      return;
    }
    setSaving(true);
    setError("");
    try {
      await api.post("/auth/reset-password", {
        token,
        password: values.password,
      });
      setComplete(true);
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          "We couldn’t reset your password. Request a new link.",
        ),
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <AuthLayout>
      <PageSeo
        title="Reset password"
        description="Choose a new password for your CrewUp account."
      />
      <Card className="mx-auto w-full max-w-xl p-5 sm:p-8">
        <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">
          Account recovery
        </p>
        <h2 className="mt-1 text-3xl font-bold">Reset your password</h2>
        {complete ? (
          <div className="mt-6">
            <p
              className="rounded-lg border border-green-200 bg-green-50 p-4 text-sm text-green-900 dark:border-green-900 dark:bg-green-950 dark:text-green-100"
              role="status"
            >
              Your password has been reset. You can now log in.
            </p>
            <Link
              to="/login"
              className="mt-5 flex min-h-11 items-center justify-center rounded-lg bg-indigo-700 px-4 text-sm font-semibold text-white hover:bg-indigo-800"
            >
              Go to log in
            </Link>
          </div>
        ) : (
          <form
            className="mt-6 grid gap-5"
            onSubmit={handleSubmit(submit)}
            noValidate
          >
            <div className="relative">
              <Input
                id="new-password"
                label="New password"
                type={showPassword ? "text" : "password"}
                autoComplete="new-password"
                {...register("password")}
                error={errors.password?.message}
                required
              />
              <button
                type="button"
                aria-label={showPassword ? "Hide password" : "Show password"}
                onClick={() => setShowPassword((shown) => !shown)}
                className="absolute right-2 top-8 inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                {showPassword ? (
                  <EyeOff size={19} aria-hidden="true" />
                ) : (
                  <Eye size={19} aria-hidden="true" />
                )}
              </button>
            </div>
            <div aria-live="polite" className="-mt-3">
              <div className="flex gap-1" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((level) => (
                  <span
                    key={level}
                    className={`h-1.5 flex-1 rounded-full ${strength(password || "") >= level ? "bg-indigo-600" : "bg-slate-200 dark:bg-slate-700"}`}
                  />
                ))}
              </div>
              <p className="mt-1 text-xs text-slate-500">
                Password strength:{" "}
                {
                  [
                    "Add a password",
                    "Very weak",
                    "Weak",
                    "Fair",
                    "Good",
                    "Strong",
                  ][strength(password || "")]
                }
              </p>
            </div>
            <Input
              id="confirm-password"
              label="Confirm new password"
              type="password"
              autoComplete="new-password"
              {...register("confirmPassword")}
              error={errors.confirmPassword?.message}
              required
            />
            {error && (
              <p
                className="rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200"
                role="alert"
              >
                {error}
              </p>
            )}
            <Button type="submit" className="w-full" disabled={saving}>
              {saving ? "Saving…" : "Reset password"}
            </Button>
          </form>
        )}
        {!complete && (
          <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-300">
            <Link
              to="/forgot-password"
              className="min-h-11 inline-flex items-center font-semibold text-indigo-700 underline underline-offset-4 dark:text-indigo-300"
            >
              Request a new link
            </Link>
          </p>
        )}
      </Card>
    </AuthLayout>
  );
}
