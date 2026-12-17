import { useEffect, useState } from "react";
import { api, messageOf } from "./api";
import { useAuth } from "./auth";
import type { WeekPlan } from "./types";

export function useWeek() {
  const { session } = useAuth();
  const token = session?.token ?? null;
  const [weekStart, setWeekStart] = useState<string | null>(null);
  const [plan, setPlan] = useState<WeekPlan | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    if (!token) return;
    let active = true;
    api<{ weekStart: string }>("/api/weeks/current", token)
      .then((data) => {
        if (active) setWeekStart((current) => current ?? data.weekStart);
      })
      .catch((reason: unknown) => {
        if (active) setError(messageOf(reason));
      });
    return () => {
      active = false;
    };
  }, [token]);

  useEffect(() => {
    if (!token || !weekStart) return;
    let active = true;
    setLoading(true);
    api<WeekPlan>(`/api/weeks/${weekStart}`, token)
      .then((data) => {
        if (!active) return;
        setPlan(data);
        setError(null);
      })
      .catch((reason: unknown) => {
        if (active) setError(messageOf(reason));
      })
      .finally(() => {
        if (active) setLoading(false);
      });
    return () => {
      active = false;
    };
  }, [token, weekStart]);

  return { plan, setPlan, error, loading, setWeekStart };
}
