import { useEffect, useState } from "react";
import { supabase } from "../supabaseClient";
import { apiClient } from "../lib/apiClient";

export default function NavBar({ user, onLogout }) {
  const [credits, setCredits] = useState(null);
  const [plan, setPlan] = useState("FREE");
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    let isMounted = true;
    async function fetchProfile() {
      if (!user) return;
      const { data, error } = await supabase
        .from("profiles")
        .select("email, credits_remaining, plan_status")
        .eq("id", user.id)
        .single();
      if (!isMounted) return;
      if (!error && data) {
        setCredits(data.credits_remaining);
        setPlan(data.plan_status);
      }
    }
    fetchProfile();
    return () => {
      isMounted = false;
    };
  }, [user]);

  async function handleUpgrade() {
    try {
      setLoading(true);
      const resp = await apiClient.post("/api/create-checkout-session", {
        userId: user.id,
        planId: "PRO",
      });
      const url = resp.data?.url;
      if (url) window.location.href = url;
    } catch (err) {
      // noop for now
    } finally {
      setLoading(false);
    }
  }

  async function handleLogout() {
    await supabase.auth.signOut();
    onLogout?.();
  }

  return (
    <div className="w-full border-b bg-white">
      <div className="max-w-5xl mx-auto px-4 py-3 flex items-center justify-between">
        <div className="font-semibold">Content Catalyst</div>
        <div className="flex items-center gap-3">
          <div className="text-sm text-gray-600">
            <div className="font-medium">{user?.email}</div>
            <div className="text-xs">Kredity: {credits ?? "-"} · Plán: {plan}</div>
          </div>
          {plan === "FREE" && (
            <button
              onClick={handleUpgrade}
              disabled={loading}
              className="bg-emerald-600 text-white px-3 py-2 rounded-lg text-sm hover:bg-emerald-700 disabled:opacity-50"
            >
              Upgrade na PRO
            </button>
          )}
          <button
            onClick={handleLogout}
            className="bg-gray-100 text-gray-800 px-3 py-2 rounded-lg text-sm hover:bg-gray-200"
          >
            Odhlásit
          </button>
        </div>
      </div>
    </div>
  );
}


