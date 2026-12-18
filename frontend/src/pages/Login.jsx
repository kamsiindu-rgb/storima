import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import PasswordInput from "../components/PasswordInput";
import { supabase } from "../lib/supabase";
import { deriveFromPassword, unlockVaultKey } from "../lib/crypto";
import { saveVaultKey } from "../lib/vault";

function Login() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { lockKey, loginCode } = await deriveFromPassword(email, password);

      const { error: signInError } = await supabase.auth.signInWithPassword({
        email,
        password: loginCode,
      });
      if (signInError) throw signInError;

      const { data: keys, error: keyError } = await supabase
        .from("user_keys")
        .select("locked_by_password")
        .maybeSingle();
      if (keyError) throw keyError;

      if (!keys) {
        await supabase.auth.signOut();
        throw new Error(
          "Your account setup was not finished. Please sign up again with a different email."
        );
      }

      const vaultKey = await unlockVaultKey(keys.locked_by_password, lockKey);
      await saveVaultKey(vaultKey);

      navigate("/dashboard");
    } catch (err) {
      if (err.name === "OperationError") {
        setError("Could not unlock your vault with this password.");
      } else {
        setError(err.message || "Something went wrong. Please try again.");
      }
    }

    setLoading(false);
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" style={{ textDecoration: "none" }}>
          <Logo size={34} />
        </Link>
        <h2>Welcome back</h2>
        <p className="auth-sub">Log in to see your memories.</p>

        <form onSubmit={handleSubmit}>
          <label>Email</label>
          <input
            type="email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <label>Password</label>
          <PasswordInput
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            autoComplete="current-password"
          />

          {error && <p className="auth-error">{error}</p>}

          <button
            type="submit"
            className="btn btn-primary auth-button"
            disabled={loading}
          >
            {loading ? "Unlocking your vault..." : "Log in"}
          </button>
        </form>

        <p className="auth-switch">
          New to STORIMA? <Link to="/signup">Create an account</Link>
        </p>
      </div>
    </div>
  );
}

export default Login;