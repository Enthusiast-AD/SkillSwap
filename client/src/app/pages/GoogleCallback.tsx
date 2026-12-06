import { useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import { LoadingScreen } from "../components/LoadingScreen";
import { toast } from "sonner";

export default function GoogleCallback() {
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();

  useEffect(() => {
    const hashParams = new URLSearchParams(window.location.hash.replace(/^#/, ""));
    const token = hashParams.get("token") || searchParams.get("token");

    if (!token) {
      toast.error("Google sign-in failed");
      navigate("/login", { replace: true });
      return;
    }

    localStorage.setItem("token", token);
    window.history.replaceState(null, "", "/oauth/callback");

    refreshUser()
      .then((loadedUser) => {
        if (loadedUser) {
          navigate("/dashboard", { replace: true });
        } else {
          toast.error("Could not load your account");
          navigate("/login", { replace: true });
        }
      })
      .catch(() => {
        toast.error("Google sign-in failed");
        navigate("/login", { replace: true });
      });
  }, [searchParams, navigate, refreshUser]);

  return <LoadingScreen label="Signing you in" />;
}
