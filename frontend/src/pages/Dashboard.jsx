import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import { supabase } from "../lib/supabase";
import { loadVaultKey, clearVaultKey } from "../lib/vault";

function Dashboard() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);
  const [vaultReady, setVaultReady] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(async ({ data }) => {
      if (!data.session) {
        navigate("/login");
      } else {
        setUser(data.session.user);
        const key = await loadVaultKey();
        setVaultReady(!!key);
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
    await clearVaultKey();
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
          <div className="dash-actions">
            <Link to="/settings" className="btn btn-outline">
              Settings
            </Link>
            <button className="btn btn-outline" onClick={handleLogout}>
              Log out
            </button>
          </div>
        </div>
      </header>

      <main className="container dash-main">
        <h2>Welcome to STORIMA</h2>
        <p className="dash-email">You are logged in as {user.email}</p>
        <p
          style={{
            fontWeight: 600,
            color: vaultReady ? "var(--purple)" : "var(--coral)",
          }}
        >
          {vaultReady
            ? "Your vault is unlocked and ready."
            : "Your vault is locked. Please log in again."}
        </p>
        <div className="dash-empty">
          <p>Your photos will appear here soon.</p>
        </div>
      </main>
    </div>
  );
}

export default Dashboard;