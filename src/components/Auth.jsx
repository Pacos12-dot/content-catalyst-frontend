import { useState } from "react";
import { supabase } from "../supabaseClient";

export default function Auth({ onSignedIn }) {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const redirectTo = import.meta.env.VITE_AUTH_REDIRECT_URL;

  async function handleEmailSignIn(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const { data, error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) throw error;
      onSignedIn?.(data.user);
    } catch (err) {
      console.error("Email sign-in error", err);
      setMessage(err?.message || JSON.stringify(err) || "Login error");
    } finally {
      setLoading(false);
    }
  }

  async function handleEmailSignUp(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const { data, error } = await supabase.auth.signUp({
        email,
        password,
        options: redirectTo ? { emailRedirectTo: redirectTo } : undefined,
      });
      if (error) throw error;
      if (!data.user) {
        setMessage("Registrace úspěšná. Zkontrolujte e-mail pro potvrzení.");
      } else {
        onSignedIn?.(data.user);
      }
    } catch (err) {
      console.error("Sign-up error", err);
      setMessage(err?.message || JSON.stringify(err) || "Signup error");
    } finally {
      setLoading(false);
    }
  }

  async function handleMagicLink(e) {
    e.preventDefault();
    setLoading(true);
    setMessage("");
    try {
      const { data, error } = await supabase.auth.signInWithOtp({
        email,
        options: redirectTo ? { emailRedirectTo: redirectTo } : undefined,
      });
      if (error) throw error;
      if (data?.session) {
        onSignedIn?.(data.session.user);
      }
      setMessage("Magic link odeslán. Zkontrolujte e-mail.");
    } catch (err) {
      console.error("Magic link error", err);
      setMessage(err?.message || JSON.stringify(err) || "Magic link error");
    } finally {
      setLoading(false);
    }
  }

  return (
    <div className="w-full space-y-6">
      <form className="space-y-4" onSubmit={handleEmailSignIn}>
        <input
          type="email"
          required
          placeholder="E-mail"
          className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring focus:border-blue-500"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <input
          type="password"
          placeholder="Heslo"
          className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring focus:border-blue-500"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
        />
        <button
          type="submit"
          disabled={loading}
          className="w-full bg-blue-600 text-white rounded-lg py-2 font-medium hover:bg-blue-700 disabled:opacity-50"
        >
          {loading ? "Probíhá..." : "Přihlásit se"}
        </button>
      </form>

      <div className="flex items-center gap-2">
        <div className="h-px bg-gray-200 flex-1" />
        <span className="text-xs text-gray-500">nebo</span>
        <div className="h-px bg-gray-200 flex-1" />
      </div>

      <form className="space-y-4" onSubmit={handleMagicLink}>
        <input
          type="email"
          required
          placeholder="E-mail pro Magic Link"
          className="w-full border rounded-lg px-3 py-2 focus:outline-none focus:ring focus:border-blue-500"
          value={email}
          onChange={(e) => setEmail(e.target.value)}
        />
        <div className="flex gap-2">
          <button
            type="submit"
            disabled={loading}
            className="flex-1 bg-gray-900 text-white rounded-lg py-2 font-medium hover:bg-black disabled:opacity-50"
          >
            Magic Link
          </button>
          <button
            type="button"
            disabled={loading}
            onClick={handleEmailSignUp}
            className="flex-1 bg-gray-100 text-gray-900 rounded-lg py-2 font-medium hover:bg-gray-200 disabled:opacity-50"
          >
            Registrovat
          </button>
        </div>
      </form>

      {message && (
        <div className="text-sm text-center text-gray-600 bg-gray-50 p-3 rounded-lg">
          {message}
        </div>
      )}
    </div>
  );
}


