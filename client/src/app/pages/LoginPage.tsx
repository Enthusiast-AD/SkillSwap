import { useState, useEffect } from "react";
import { Link, useNavigate, useSearchParams } from "react-router-dom";
import { Mail, Lock, ArrowRight } from "lucide-react";
import { BorderBeam } from "border-beam";
import { Button } from "../components/ui/button";
import { Input } from "../components/ui/input";
import { Label } from "../components/ui/label";
import { Logo, Wordmark } from "../components/Logo";
import { useAuth } from "../context/AuthContext";
import { SEO } from "../components/SEO";
import { toast } from "sonner";

export default function LoginPage() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const { login } = useAuth();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    const err = searchParams.get("error");
    if (err === "oauth_failed") {
      toast.error("Google sign-in was cancelled or your account is suspended.");
    } else if (err === "oauth_unavailable") {
      toast.error("Google sign-in is not configured on this server.");
    }
  }, [searchParams]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await login({ email, password });
      navigate("/dashboard");
    } catch {
      // Toast shown by AuthContext
    } finally {
      setLoading(false);
    }
  };

  const handleGoogleLogin = () => {
    const backendUrl =
      import.meta.env.VITE_API_URL || "http://localhost:8000/api";
    window.location.href = `${backendUrl}/auth/google`;
  };

  return (
    <div className="min-h-[100dvh] bg-[#F8FAFE] text-slate-950 flex flex-col items-center justify-center p-4 sm:p-6 font-sans">
      <SEO
        title="Log In"
        description="Log in to your Peersy account to manage your skill sessions, find matches, and earn credits."
        path="/login"
        noindex
      />

      <div className="w-full max-w-md t-fade-up">
        <Link
          to="/"
          className="flex items-center justify-center gap-2.5 mb-8 hover:opacity-90 transition-opacity"
        >
          <Logo className="w-9 h-9" tone="brand" />
          <Wordmark className="text-xl" tone="dark" />
        </Link>

        <BorderBeam
          size="md"
          colorVariant="ocean"
          theme="light"
          strength={0.45}
          borderRadius={20}
          duration={3.5}
        >
          <div className="rounded-[20px] border border-slate-200/90 bg-white p-7 sm:p-9 shadow-[0_18px_50px_-16px_rgba(15,39,94,0.12)]">
            <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight text-slate-950 mb-1.5">
              Welcome back
            </h1>
            <p className="text-slate-600 mb-7 text-sm">
              Enter your email and password to open your dashboard.
            </p>

            <form onSubmit={handleSubmit} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-slate-800 text-sm font-medium">
                  Email address
                </Label>
                <div className="relative">
                  <Mail className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="email"
                    type="email"
                    placeholder="name@example.com"
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    className="pl-10 h-11"
                    required
                  />
                </div>
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-slate-800 text-sm font-medium">
                  Password
                </Label>
                <div className="relative">
                  <Lock className="absolute left-3.5 top-1/2 -translate-y-1/2 w-4 h-4 text-slate-400" />
                  <Input
                    id="password"
                    type="password"
                    placeholder="••••••••"
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    className="pl-10 h-11"
                    required
                  />
                </div>
              </div>

              <Button
                type="submit"
                size="pill"
                className="w-full h-11 mt-2"
                loading={loading}
              >
                Log in
                <ArrowRight className="w-4 h-4" />
              </Button>

              <div className="relative py-2 flex items-center">
                <div className="flex-grow border-t border-slate-200" />
                <span className="px-3 text-xs text-slate-400">or</span>
                <div className="flex-grow border-t border-slate-200" />
              </div>

              <Button
                type="button"
                variant="outline"
                size="pill"
                onClick={handleGoogleLogin}
                className="w-full h-11"
              >
                <svg className="w-4 h-4" viewBox="0 0 24 24" aria-hidden="true">
                  <path
                    fill="#4285F4"
                    d="M23.745 12.27c0-.7-.06-1.4-.19-2.07H12v4.51h6.6c-.29 1.52-1.14 2.82-2.4 3.68v3.05h3.88c2.27-2.09 3.665-5.17 3.665-9.17Z"
                  />
                  <path
                    fill="#34A853"
                    d="M12 24c3.24 0 5.95-1.08 7.93-2.91l-3.88-3.05c-1.08.72-2.45 1.16-4.05 1.16-3.12 0-5.77-2.11-6.72-4.96H1.29v3.14C3.26 21.3 7.31 24 12 24Z"
                  />
                  <path
                    fill="#FBBC05"
                    d="M5.28 14.24c-.24-.72-.38-1.49-.38-2.24s.14-1.52.38-2.24V6.62H1.29C.47 8.24 0 10.06 0 12s.47 3.76 1.29 5.38l3.99-3.14Z"
                  />
                  <path
                    fill="#EA4335"
                    d="M12 4.75c1.77 0 3.35.61 4.6 1.8l3.42-3.42C17.95 1.19 15.24 0 12 0 7.31 0 3.26 2.7 1.29 6.62l3.99 3.14c.95-2.85 3.6-4.96 6.72-4.96Z"
                  />
                </svg>
                Continue with Google
              </Button>
            </form>

            <p className="mt-7 text-center text-slate-500 text-sm">
              Don't have an account?{" "}
              <Link
                to="/signup"
                className="text-blue-600 hover:text-blue-700 font-medium transition-colors"
              >
                Start swapping free
              </Link>
            </p>
          </div>
        </BorderBeam>
      </div>
    </div>
  );
}
