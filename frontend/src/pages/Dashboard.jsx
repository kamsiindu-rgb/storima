import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import { supabase } from "../lib/supabase";

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        navigate("/login");
      } else {
        setUser(data.session.user);
        setChecking(false);
      }
    });

    const { data: listener } = supabase.auth.onAuthStateChange(
      (_event, session) => {
        if (!session) navigate("/login");
      }
    );

    return () => listener.subscription.unsubscribe();
  }, [navigate]);

  async function handleLogout() {
    await supabase.auth.signOut();
    navigate("/");
  }

  if (checking) {
    return <p className="dash-loading">Loading...</p>;
  }

  return (
    <div>
      <header className="dash-bar">
        <div className="container dash-bar-inner">
          <Logo size={32} />
          <button className="btn btn-outline" onClick={handleLogout}>
            Log out
          </button>
        </div>
      </header>

      <main className="container dash-main">
        <h2>Welcome to STORIMA</h2>
        <p className="dash-email">You are logged in as {user.email}</p>
        <div className="dash-empty">
          <p>Your photos will appear here soon.</p>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;