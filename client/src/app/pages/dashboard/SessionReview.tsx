import { useState, useEffect } from "react";
import { useParams, useNavigate, useSearchParams } from "react-router-dom";
import { Star, MessageSquare, CheckCircle } from "lucide-react";
import { Button } from "../../components/ui/button";
import { Textarea } from "../../components/ui/textarea";
import { useAuth } from "../../context/AuthContext";
import { toast } from "sonner";
import api from "../../services/api";

export default function SessionReview() {
  const { sessionId } = useParams();
  const [searchParams] = useSearchParams();
  const navigate = useNavigate();
  const { refreshUser } = useAuth();
  const [rating, setRating] = useState(0);
  const [hoveredRating, setHoveredRating] = useState(0);
  const [comment, setComment] = useState("");
  const [loading, setLoading] = useState(false);
  const [sessionStatus, setSessionStatus] = useState<string | null>(null);

  const durationCompleted = parseInt(searchParams.get("duration") || "0", 10);

  useEffect(() => {
    api
      .get(`/sessions/${sessionId}`)
      .then((res) => {
        if (res.data.success) setSessionStatus(res.data.data?.status ?? null);
      })
      .catch(() => {});
  }, [sessionId]);

  // Complete only if not already completed by the other participant
  const ensureCompleted = async () => {
    if (sessionStatus === "COMPLETED") return;
    try {
      await api.put(`/sessions/${sessionId}`, {
        status: "COMPLETED",
        actualDuration: durationCompleted,
      });
      setSessionStatus("COMPLETED");
    } catch (err: any) {
      const msg: string = err?.response?.data?.message || "";
      if (!msg.toLowerCase().includes("already completed")) {
        throw err;
      }
      setSessionStatus("COMPLETED");
    }
  };

  const handleSubmit = async () => {
    if (rating === 0) {
      toast.error("Please select a rating");
      return;
    }

    setLoading(true);
    try {
      await ensureCompleted();
      await api.post(`/sessions/${sessionId}/review`, { rating, comment });
      await refreshUser();
      toast.success("Session completed and review submitted");
      navigate("/dashboard/credits");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Something went wrong");
    } finally {
      setLoading(false);
    }
  };

  const handleSkip = async () => {
    setLoading(true);
    try {
      await ensureCompleted();
      await refreshUser();
      toast.success("Session completed");
      navigate("/dashboard");
    } catch (error: any) {
      toast.error(error.response?.data?.message || "Something went wrong");
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-5rem)] flex items-center justify-center p-4">
      <div className="t-modal max-w-md w-full bg-card border border-border rounded-2xl p-8 shadow-sm">
        <div className="flex justify-center mb-6">
          <div className="w-14 h-14 bg-primary/10 rounded-full flex items-center justify-center">
            <CheckCircle className="w-7 h-7 text-primary" />
          </div>
        </div>

        <h2 className="font-display text-xl font-semibold tracking-tight text-center mb-2">
          Session completed
        </h2>
        <p className="text-muted-foreground text-sm text-center mb-8">
          How was your session? Your rating helps other peers choose matches.
        </p>

        <div className="flex justify-center gap-2 mb-8">
          {[1, 2, 3, 4, 5].map((star) => (
            <button
              key={star}
              type="button"
              onClick={() => setRating(star)}
              onMouseEnter={() => setHoveredRating(star)}
              onMouseLeave={() => setHoveredRating(0)}
              className="p-1 transition-transform hover:scale-110 active:scale-95 cursor-pointer"
            >
              <Star
                className={`w-8 h-8 ${
                  (hoveredRating || rating) >= star
                    ? "text-amber-400 fill-amber-400"
                    : "text-slate-300"
                }`}
              />
            </button>
          ))}
        </div>

        <div className="space-y-3 mb-7">
          <label className="text-sm font-medium text-foreground flex items-center gap-2">
            <MessageSquare className="w-4 h-4 text-muted-foreground" />
            Additional feedback
          </label>
          <Textarea
            placeholder="Share what worked well in this session..."
            value={comment}
            onChange={(e) => setComment(e.target.value)}
            className="min-h-[100px]"
          />
        </div>

        <Button onClick={handleSubmit} loading={loading} size="pill" className="w-full h-11">
          Submit review
        </Button>

        <button
          type="button"
          onClick={handleSkip}
          disabled={loading}
          className="w-full mt-4 text-sm text-muted-foreground hover:text-foreground transition-colors cursor-pointer"
        >
          Skip feedback
        </button>
      </div>
    </div>
  );
}
