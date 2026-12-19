import { useEffect, useState } from "react";
import { Link, Navigate, useNavigate } from "react-router-dom";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Radio, RadioGroup } from "@heroui/react";
import { Eye, EyeOff } from "lucide-react";
import { getApiError } from "../api/client";
import useAuth from "../auth/useAuth";
import { roleHome } from "../auth/paths";
import Button from "../components/Button";
import Card from "../components/Card";
import Input from "../components/Input";
import PageSeo from "../components/PageSeo";
import Spinner from "../components/Spinner";
import AuthLayout from "../layouts/AuthLayout";

const schema = z.object({
  email: z.string().trim().email("Enter a valid email address.").max(254),
  password: z.string().min(1, "Enter your password.").max(128),
  role: z.enum(["volunteer", "organizer"]),
});

function passwordStrength(password) {
  if (!password) return 0;
  return [
    password.length >= 8,
    /[A-Z]/.test(password),
    /[a-z]/.test(password),
    /\d/.test(password),
    /[^A-Za-z0-9]/.test(password),
  ].filter(Boolean).length;
}

export default function AuthPage({ mode }) {
  const registering = mode === "register";
  const { user, status, login, register, googleSignIn } = useAuth();
  const navigate = useNavigate();
  const [submitError, setSubmitError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [googleReady, setGoogleReady] = useState(false);
  const {
    register: field,
    handleSubmit,
    setValue,
    watch,
    formState: { errors },
  } = useForm({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "", role: "volunteer" },
    mode: "onBlur",
  });
  const password = watch("password");
  const role = watch("role");

  useEffect(() => {
    const clientId = import.meta.env.VITE_GOOGLE_CLIENT_ID;
    if (!clientId) return undefined;
    const renderButton = () => {
      if (!window.google?.accounts?.id) return;
      window.google.accounts.id.initialize({
        client_id: clientId,
        callback: async ({ credential }) => {
          setSubmitting(true);
          setSubmitError("");
          try {
            const signedInUser = await googleSignIn(credential, role);
            navigate(
              signedInUser.onboardingCompleted
                ? roleHome(signedInUser.role)
                : "/onboarding",
              { replace: true },
            );
          } catch (error) {
            setSubmitError(getApiError(error, "Google sign-in failed."));
          } finally {
            setSubmitting(false);
          }
        },
      });
      const target = document.getElementById("google-sign-in-button");
      if (target) {
        target.replaceChildren();
        window.google.accounts.id.renderButton(target, {
          theme: document.documentElement.classList.contains("dark")
            ? "filled_black"
            : "outline",
          size: "large",
          shape: "rectangular",
          text: registering ? "signup_with" : "signin_with",
          width: Math.min(360, window.innerWidth - 48),
        });
        setGoogleReady(true);
      }
    };
    if (window.google?.accounts?.id) {
      renderButton();
      return undefined;
    }
    const script = document.createElement("script");
    script.src = "https://accounts.google.com/gsi/client";
    script.async = true;
    script.defer = true;
    script.onload = renderButton;
    document.head.appendChild(script);
    return () => {
      script.onload = null;
    };
  }, [googleSignIn, navigate, registering, role]);

  if (status === "loading") return <Spinner label="Restoring your session" />;
  if (user)
    return (
      <Navigate
        to={user.onboardingCompleted ? roleHome(user.role) : "/onboarding"}
        replace
      />
    );

  async function submit(values) {
    setSubmitting(true);
    setSubmitError("");
    try {
      const signedInUser = registering
        ? await register({
            email: values.email.trim(),
            password: values.password,
            role: values.role,
          })
        : await login({
            email: values.email.trim(),
            password: values.password,
          });
      navigate(
        signedInUser.onboardingCompleted
          ? roleHome(signedInUser.role)
          : "/onboarding",
        { replace: true },
      );
    } catch (error) {
      setSubmitError(
        getApiError(
          error,
          registering
            ? "We couldn’t create your account."
            : "We couldn’t sign you in.",
        ),
      );
    } finally {
      setSubmitting(false);
    }
  }

  return (
    <AuthLayout>
      <PageSeo
        title={registering ? "Create your account" : "Log in"}
        description={
          registering
            ? "Join CrewUp as a volunteer or organizer."
            : "Log in to your CrewUp account."
        }
      />
      <Card className="mx-auto w-full max-w-xl p-5 sm:p-8">
        <p className="text-sm font-semibold text-indigo-700 dark:text-indigo-300">
          {registering ? "Join the community" : "Welcome back"}
        </p>
        <h2 className="mt-1 text-3xl font-bold">
          {registering ? "Create your account" : "Log in to CrewUp"}
        </h2>
        <p className="mt-2 text-slate-600 dark:text-slate-300">
          {registering
            ? "Choose how you’d like to take part."
            : "Pick up where you left off."}
        </p>
        {registering && (
          <fieldset className="mt-5">
            <legend className="mb-2 text-sm font-semibold">
              I’m joining as a
            </legend>
            <RadioGroup
              aria-label="Choose your role"
              orientation="horizontal"
              value={role}
              onChange={(value) =>
                setValue("role", value, { shouldDirty: true })
              }
              className="grid grid-cols-2 gap-3"
            >
              {[
                [
                  "volunteer",
                  "Volunteer",
                  "Find event roles and build your record.",
                ],
                ["organizer", "Organizer", "Post events and manage your crew."],
              ].map(([value, title, description]) => (
                <Radio
                  key={value}
                  value={value}
                  className="min-h-24 rounded-xl border border-slate-200 p-3 dark:border-slate-700"
                >
                  <Radio.Control>
                    <Radio.Indicator />
                  </Radio.Control>
                  <Radio.Content>
                    <span className="block font-semibold">{title}</span>
                    <span className="mt-1 block text-xs text-slate-500 dark:text-slate-400">
                      {description}
                    </span>
                  </Radio.Content>
                </Radio>
              ))}
            </RadioGroup>
          </fieldset>
        )}
        <div className="mt-5 grid justify-items-center gap-2">
          <div id="google-sign-in-button" className="min-h-10 max-w-full" />
          {!import.meta.env.VITE_GOOGLE_CLIENT_ID && (
            <p className="text-xs text-slate-500">
              Google sign-in is unavailable until configured.
            </p>
          )}
          {googleReady && <span className="sr-only">Google sign-in ready</span>}
        </div>
        <div className="my-5 flex items-center gap-3 text-xs text-slate-500">
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
          or continue with email
          <span className="h-px flex-1 bg-slate-200 dark:bg-slate-700" />
        </div>
        <form className="grid gap-4" onSubmit={handleSubmit(submit)} noValidate>
          <Input
            id="email"
            label="Email address"
            type="email"
            autoComplete="email"
            {...field("email")}
            error={errors.email?.message}
            required
          />
          <div className="relative">
            <Input
              id="password"
              label="Password"
              type={showPassword ? "text" : "password"}
              autoComplete={registering ? "new-password" : "current-password"}
              {...field("password")}
              error={errors.password?.message}
              required
            />
            <button
              type="button"
              aria-label={showPassword ? "Hide password" : "Show password"}
              onClick={() => setShowPassword((shown) => !shown)}
              className="absolute right-2 top-8 inline-flex min-h-11 min-w-11 items-center justify-center rounded-md text-slate-600 hover:bg-slate-100 focus-visible:outline-2 dark:text-slate-300 dark:hover:bg-slate-800"
            >
              {showPassword ? (
                <EyeOff size={19} aria-hidden="true" />
              ) : (
                <Eye size={19} aria-hidden="true" />
              )}
            </button>
          </div>
          {registering && (
            <div aria-live="polite" className="-mt-2">
              <div className="flex gap-1" aria-hidden="true">
                {[1, 2, 3, 4, 5].map((level) => (
                  <span
                    key={level}
                    className={`h-1.5 flex-1 rounded-full ${passwordStrength(password || "") >= level ? "bg-indigo-600" : "bg-slate-200 dark:bg-slate-700"}`}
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
                  ][passwordStrength(password || "")]
                }
              </p>
            </div>
          )}
          {!registering && (
            <Link
              to="/forgot-password"
              className="min-h-11 justify-self-end self-center text-sm font-semibold text-indigo-700 underline underline-offset-4 dark:text-indigo-300"
            >
              Forgot password?
            </Link>
          )}
          {submitError && (
            <p
              className="rounded-lg bg-red-50 p-3 text-sm text-red-800 dark:bg-red-950 dark:text-red-200"
              role="alert"
            >
              {submitError}
            </p>
          )}
          <Button type="submit" disabled={submitting} className="w-full">
            {submitting
              ? "Please wait…"
              : registering
                ? "Create account"
                : "Log in"}
          </Button>
        </form>
        <p className="mt-5 text-center text-sm text-slate-600 dark:text-slate-300">
          {registering ? "Already have an account?" : "New to CrewUp?"}{" "}
          <Link
            className="font-semibold text-indigo-700 underline underline-offset-4 dark:text-indigo-300"
            to={registering ? "/login" : "/register"}
          >
            {registering ? "Log in" : "Create an account"}
          </Link>
        </p>
      </Card>
    </AuthLayout>
  );
}
