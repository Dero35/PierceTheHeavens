import { useEffect, useState, type FormEvent } from "react";
import { useRouter } from "next/router";
import Head from "next/head";
import Image from "next/image";
import { authService } from "../lib/auth";
import { useSession } from "../lib/session";
import Button from "../components/ui/Button";
import { TextField } from "../components/ui/TextField";
import { ScreenLoader } from "../components/layout/Loaders";

type AuthMode = "login" | "signup";

export default function Home() {
  const router = useRouter();
  const { status, signIn, configured } = useSession();
  const [mode, setMode] = useState<AuthMode>("login");
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  // Already signed in → straight to the app
  useEffect(() => {
    if (status === "authenticated") router.replace("/calendar");
  }, [status, router]);

  const handleLogin = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setIsLoading(true);
    setError("");
    try {
      const user = await signIn(email, password);
      if (user) {
        router.replace("/calendar");
      } else {
        setError("Invalid email or password. Please try again.");
      }
    } catch {
      setError("Login failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleSignUp = async (event: FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError("");
    setSuccess("");

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }
    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    setIsLoading(true);
    try {
      const { user, error: signUpError } = await authService.signUp(email, password, name);
      if (signUpError) {
        setError(signUpError);
      } else if (user) {
        setSuccess("Account created! Check your email to confirm, then log in.");
        setMode("login");
        setPassword("");
        setConfirmPassword("");
      }
    } catch {
      setError("Sign up failed. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const toggleMode = () => {
    setMode((current) => (current === "login" ? "signup" : "login"));
    setError("");
    setSuccess("");
  };

  if (status !== "unauthenticated") return <ScreenLoader />;

  const isLogin = mode === "login";

  return (
    <>
      <Head>
        <title>{`${isLogin ? "Log in" : "Sign up"} · Pierce The Heavens`}</title>
      </Head>
      <div className="fixed inset-0 overflow-y-auto bg-bg text-fg pt-safe pb-safe pl-safe pr-safe">
        <div className="mx-auto flex min-h-full w-full max-w-sm flex-col justify-center px-5 py-10">
          <div className="mb-10 flex flex-col items-center gap-4 text-center">
            <Image src="/logo.png" alt="" width={56} height={56} priority className="h-14 w-14" />
            <div className="flex flex-col gap-1.5">
              <h1 className="type-display">Pierce The Heavens</h1>
              <p className="text-[15px] text-fg-2">
                {isLogin ? "Track your workouts and reach new heights" : "Create your account"}
              </p>
            </div>
          </div>

          <form onSubmit={isLogin ? handleLogin : handleSignUp} className="flex flex-col gap-4">
            {!configured && (
              <div role="alert" className="flex flex-col gap-1 rounded-field bg-warning/10 px-4 py-3 text-sm text-warning">
                <p className="font-semibold">Supabase isn&apos;t configured on this machine.</p>
                <p className="text-fg-2">
                  Add <code>NEXT_PUBLIC_SUPABASE_URL</code> and <code>NEXT_PUBLIC_SUPABASE_ANON_KEY</code> to{" "}
                  <code>.env.local</code> and restart <code>npm run dev</code>, or start it with{" "}
                  <code>NEXT_PUBLIC_DEMO_MODE=1</code> to try the app with sample data.
                </p>
              </div>
            )}
            {error && (
              <p role="alert" className="rounded-field bg-danger-soft px-4 py-3 text-sm font-medium text-danger">
                {error}
              </p>
            )}
            {success && (
              <p role="status" className="rounded-field bg-accent-soft px-4 py-3 text-sm font-medium text-accent-text">
                {success}
              </p>
            )}

            {!isLogin && (
              <TextField
                label="Name"
                autoComplete="name"
                required
                value={name}
                onChange={(event) => setName(event.target.value)}
                disabled={isLoading}
              />
            )}
            <TextField
              label="Email"
              type="email"
              inputMode="email"
              autoComplete="email"
              autoCapitalize="none"
              required
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              disabled={isLoading}
            />
            <TextField
              label="Password"
              type="password"
              autoComplete={isLogin ? "current-password" : "new-password"}
              required
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              disabled={isLoading}
            />
            {!isLogin && (
              <TextField
                label="Confirm password"
                type="password"
                autoComplete="new-password"
                required
                value={confirmPassword}
                onChange={(event) => setConfirmPassword(event.target.value)}
                disabled={isLoading}
              />
            )}

            <Button type="submit" size="lg" block loading={isLoading} disabled={!configured} className="mt-2">
              {isLogin ? "Log in" : "Create account"}
            </Button>
          </form>

          <button
            type="button"
            onClick={toggleMode}
            className="mx-auto mt-6 min-h-11 px-3 text-sm font-semibold text-accent-text"
          >
            {isLogin ? "Don't have an account? Sign up" : "Already have an account? Log in"}
          </button>
        </div>
      </div>
    </>
  );
}
