import { useEffect, useState } from "react";
import { supabase } from "./lib/supabaseClient";
import LandingPage from "./components/LandingPage";
import NavBar from "./components/NavBar";
import Dashboard from "./components/Dashboard";
import "./index.css";

function App() {
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let mounted = true;
    async function init() {
      const { data } = await supabase.auth.getUser();
      if (!mounted) return;
      setUser(data.user || null);
      setLoading(false);
    }
    init();
    const { data: authListener } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user || null);
    });
    return () => {
      mounted = false;
      authListener.subscription.unsubscribe();
    };
  }, []);

  if (loading) {
    return <div className="min-h-screen grid place-items-center text-gray-500">Načítám...</div>;
  }

  if (!user) {
    return <LandingPage onSignedIn={setUser} />;
  }

  return (
    <div className="min-h-screen bg-gray-50">
      <NavBar user={user} onLogout={() => setUser(null)} />
      <Dashboard user={user} />
    </div>
  );
}

export default App;
