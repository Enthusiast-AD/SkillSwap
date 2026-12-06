import { useState, useEffect } from "react";
import { Coins, History, ArrowUpRight, ArrowDownRight, Scale } from "lucide-react";
import { TextMorph } from "torph/react";
import { Card } from "../../components/ui/card";
import { useAuth } from "../../context/AuthContext";
import api from "../../services/api";

interface Transaction {
  id: string;
  type: "earned" | "spent";
  amount: number;
  description: string;
  partner: string;
  date: string;
}

interface Session {
  id: string;
  status: string;
  mode: "BARTER" | "CREDITS";
  durationMinutes?: number;
  actualDurationMinutes?: number | null;
  teacherId: string;
  learnerId: string;
  teacher?: { id?: string; name: string };
  learner?: { id?: string; name: string };
  updatedAt: string;
}

export default function Credits() {
  const { user } = useAuth();
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [totalEarned, setTotalEarned] = useState(0);
  const [totalSpent, setTotalSpent] = useState(0);

  useEffect(() => {
    const fetchHistory = async () => {
      try {
        const response = await api.get("/sessions");
        if (response.data.success) {
          const sessions: Session[] = response.data.data;
          const creditSessions = sessions.filter(
            (s) => s.status === "COMPLETED" && s.mode === "CREDITS"
          );
          const history: Transaction[] = creditSessions.map((s) => {
            const isTeacher = s.teacherId === user?.id || s.teacher?.id === user?.id;
            const maxReserved = s.durationMinutes ?? 60;
            const actual = s.actualDurationMinutes ?? maxReserved;
            const billed = Math.max(0, Math.min(actual, maxReserved));
            return {
              id: s.id,
              type: isTeacher ? "earned" : "spent",
              amount: billed,
              description: isTeacher ? "Teaching session" : "Learning session",
              partner: (isTeacher ? s.learner?.name : s.teacher?.name) || "Peer",
              date: new Date(s.updatedAt).toLocaleDateString(),
            };
          });
          setTransactions(history);
          setTotalEarned(
            history.filter((t) => t.type === "earned").reduce((a, c) => a + c.amount, 0)
          );
          setTotalSpent(
            history.filter((t) => t.type === "spent").reduce((a, c) => a + c.amount, 0)
          );
        }
      } catch (error) {
        console.error("Failed to fetch history", error);
      } finally {
        setLoading(false);
      }
    };
    if (user) fetchHistory();
  }, [user]);

  const stats = [
    { icon: Coins, label: "Balance", value: user?.credits ?? 0 },
    { icon: ArrowUpRight, label: "Earned", value: totalEarned },
    { icon: ArrowDownRight, label: "Spent", value: totalSpent },
  ];

  return (
    <div className="space-y-10 pb-12">
      <div>
        <h1 className="font-display text-2xl sm:text-3xl font-semibold tracking-tight">
          Credits
        </h1>
        <p className="text-muted-foreground mt-1.5 text-[15px]">
          Your credit balance and completed credit-session ledger.
        </p>
      </div>

      <div className="grid grid-cols-1 sm:grid-cols-3 gap-3">
        {stats.map((stat) => {
          const Icon = stat.icon;
          return (
            <Card key={stat.label} className="p-5 border-border bg-card">
              <div className="flex items-center justify-between mb-3">
                <span className="text-muted-foreground text-[13px] font-medium">
                  {stat.label}
                </span>
                <Icon className="w-4 h-4 text-primary" strokeWidth={1.8} />
              </div>
              <p className="font-display text-2xl font-semibold tracking-tight tabular-nums">
                <TextMorph numbers>{String(stat.value)}</TextMorph>
              </p>
            </Card>
          );
        })}
      </div>

      <div className="grid lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2">
          <Card className="border-border bg-card p-6">
            <h3 className="font-display text-[15px] font-semibold tracking-tight mb-5 flex items-center gap-2">
              <History className="w-4 h-4 text-muted-foreground" /> Credit transactions
            </h3>
            {loading ? (
              <p className="text-sm text-muted-foreground">Loading...</p>
            ) : transactions.length === 0 ? (
              <p className="text-sm text-muted-foreground text-center py-8">
                No completed credit-paid sessions yet. Direct barter swaps do not use credits.
              </p>
            ) : (
              <div className="divide-y divide-border">
                {transactions.map((t) => (
                  <div key={t.id} className="flex items-center justify-between py-3.5">
                    <div className="flex items-center gap-3 min-w-0">
                      <div
                        className={`w-9 h-9 rounded-full flex items-center justify-center shrink-0 ${
                          t.type === "earned"
                            ? "bg-primary/10 text-primary"
                            : "bg-muted text-muted-foreground"
                        }`}
                      >
                        {t.type === "earned" ? (
                          <ArrowUpRight className="w-4 h-4" />
                        ) : (
                          <ArrowDownRight className="w-4 h-4" />
                        )}
                      </div>
                      <div className="min-w-0">
                        <p className="text-sm font-medium truncate">{t.description}</p>
                        <p className="text-xs text-muted-foreground truncate">
                          {t.date}
                          {t.partner ? ` · ${t.partner}` : ""}
                        </p>
                      </div>
                    </div>
                    <span
                      className={`text-sm font-semibold tabular-nums ${
                        t.type === "earned" ? "text-primary" : "text-foreground"
                      }`}
                    >
                      {t.type === "earned" ? "+" : "-"}
                      {t.amount}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </Card>
        </div>

        <div className="space-y-6">
          <Card className="border-border bg-card p-6">
            <h3 className="font-display text-[15px] font-semibold tracking-tight mb-4">
              How credits work
            </h3>
            <div className="space-y-4">
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-lg bg-primary/10 flex items-center justify-center shrink-0">
                  <Coins className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <h4 className="text-sm font-medium">Teach to earn</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Earn 1 credit per minute taught (60 credits per hour).
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                  <Scale className="w-4 h-4 text-muted-foreground" />
                </div>
                <div>
                  <h4 className="text-sm font-medium">Direct barter stays free</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    Trade skills one-for-one without spending or earning credits.
                  </p>
                </div>
              </div>
              <div className="flex gap-3">
                <div className="w-9 h-9 rounded-lg bg-muted flex items-center justify-center shrink-0">
                  <ArrowUpRight className="w-4 h-4 text-muted-foreground" />
                </div>
                <div>
                  <h4 className="text-sm font-medium">60 starting credits</h4>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    New accounts begin with 60 credits to book their first hour.
                  </p>
                </div>
              </div>
            </div>
          </Card>
          <Card className="border-border bg-card p-6">
            <h3 className="font-display text-[15px] font-semibold tracking-tight mb-3">
              Escrow protection
            </h3>
            <p className="text-sm text-muted-foreground leading-relaxed">
              Credits lock when a credit-paid session is booked and settle by actual elapsed room minutes—unused minutes refund automatically.
            </p>
          </Card>
        </div>
      </div>
    </div>
  );
}
