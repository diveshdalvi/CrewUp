import { useState } from "react";
import { Link } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import api, { getApiError } from "../api/client";
import Button from "../components/Button";
import Card from "../components/Card";
import Input from "../components/Input";
import PageSeo from "../components/PageSeo";
import AuthLayout from "../layouts/AuthLayout";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(254),
});

export default function ForgotPasswordPage() {
  const [error, setError] = useState("");
  const [submitted, setSubmitted] = useState(false);
  const [sending, setSending] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: "" },
    mode: "onBlur",
  });

  async function submit({ email }) {
    setError("");
    setSending(true);
    try {
      await api.post("/auth/forgot-password", { email: email.trim() });
      setSubmitted(true);
    } catch (requestError) {
      setError(
        getApiError(
          requestError,
          "We couldn’t process your request. Try again later.",
        ),
      );
    } finally {
      setSending(false);
    }
  }

  return (
    <AuthLayout>
      <PageSeo
        title="Forgot password"
        description="Request a password reset link for CrewUp."
      />
      <Card className="mx-auto w-full max-w-xl p-5 sm:p-8">
        <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">
          Account recovery
        </p>
        <h2 className="mt-1 text-3xl font-bold">Forgot password?</h2>
        <p className="mt-2 text-sm leading-6 text-slate-600 dark:text-slate-300">
          Enter your account email and we’ll send a reset link if an account
          matches.
        </p>
        {submitted ? (
          <div
            className="mt-6 rounded-lg border border-green-200 bg-green-50 p-4 text-sm leading-6 text-green-900 dark:border-green-900 dark:bg-green-950 dark:text-green-100"
            role="status"
          >
            If that email exists, we sent a link. Check your inbox to continue.
            Specifically check your spam or junk folder if you don’t see it in
            your inbox.
          </div>
        ) : (
          <form
            className="mt-6 grid gap-5"
            onSubmit={handleSubmit(submit)}
            noValidate
          >
            <Input
              id="forgot-email"
              label="Email address"
              type="email"
              autoComplete="email"
              {...register("email")}
              error={errors.email?.message}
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
            <Button type="submit" className="w-full" disabled={sending}>
              {sending ? "Sending…" : "Send reset link"}
            </Button>
          </form>
        )}
        <p className="mt-6 text-center text-sm text-slate-600 dark:text-slate-300">
          <Link
            to="/login"
            className="min-h-11 inline-flex items-center font-semibold text-indigo-700 underline underline-offset-4 dark:text-indigo-300"
          >
            Back to log in
          </Link>
        </p>
      </Card>
    </AuthLayout>
  );
}
