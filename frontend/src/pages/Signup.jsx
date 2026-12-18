import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import PasswordInput from "../components/PasswordInput";
import { supabase } from "../lib/supabase";
import {
  deriveFromPassword,
  generateVaultKey,
  lockVaultKey,
  unlockVaultKey,
  generateRecoveryKey,
  recoveryLockKey,
} from "../lib/crypto";
import { saveVaultKey } from "../lib/vault";

function Signup() {
  const navigate = useNavigate();
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [recoveryKey, setRecoveryKey] = useState("");
  const [saved, setSaved] = useState(false);
  const [copied, setCopied] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    setError("");

    if (password.length < 8) {
      setError("Your password must be at least 8 characters.");
      return;
    }
    if (password !== confirm) {
      setError("The two passwords do not match.");
      return;
    }

    setLoading(true);
    try {
      const { lockKey, loginCode } = await deriveFromPassword(email, password);

      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password: loginCode,
      });
      if (signUpError) throw signUpError;
      if (!data.session) {
        throw new Error("Could not start your session. Please try again.");
      }

      const vaultKey = await generateVaultKey();
      const recovery = generateRecoveryKey();
      const box1 = await lockVaultKey(vaultKey, lockKey);
      const box2 = await lockVaultKey(vaultKey, await recoveryLockKey(recovery));

      const { error: keyError } = await supabase.from("user_keys").insert({
        locked_by_password: box1,
        locked_by_recovery: box2,
      });
      if (keyError) throw keyError;

      const usableKey = await unlockVaultKey(box1, lockKey);
      await saveVaultKey(usableKey);

      setRecoveryKey(recovery);
    } catch (err) {
      setError(err.message || "Something went wrong. Please try again.");
    }
    setLoading(false);
  }

  async function copyKey() {
    try {
      await navigator.clipboard.writeText(recoveryKey);
      setCopied(true);
    } catch {
      setError("Could not copy. Please write the key down instead.");
    }
  }

  function downloadKey() {
    const text =
      "STORIMA recovery key\n\n" +
      recoveryKey +
      "\n\nAccount: " +
      email +
      "\n\nKeep this private and safe. It is a backup key for your vault. " +
      "STORIMA does not have a password reset yet, so please also remember " +
      "your password.\n";
    const blob = new Blob([text], { type: "text/plain" });
    const link = document.createElement("a");
    link.href = URL.createObjectURL(blob);
    link.download = "storima-recovery-key.txt";
    link.click();
    URL.revokeObjectURL(link.href);
  }

  if (recoveryKey) {
    return (
      <div className="auth-page">
        <div className="auth-card">
          <Logo size={34} />
          <h2>Save your recovery key</h2>
          <p className="auth-sub">
            Keep this key somewhere safe. It is a backup key for your vault.
            Right now there is no password reset, so please also remember your
            password.
          </p>

          <div className="recovery-box">{recoveryKey}</div>

          <div className="recovery-actions">
            <button type="button" className="btn btn-outline" onClick={copyKey}>
              {copied ? "Copied" : "Copy"}
            </button>
            <button type="button" className="btn btn-outline" onClick={downloadKey}>
              Download
            </button>
          </div>

          {error && <p className="auth-error">{error}</p>}

          <label className="check-row">
            <input
              type="checkbox"
              checked={saved}
              onChange={(e) => setSaved(e.target.checked)}
            />
            <span>I have saved my recovery key somewhere safe</span>
          </label>

          <button
            className="btn btn-primary auth-button"
            disabled={!saved}
            onClick={() => navigate("/dashboard")}
          >
            Continue
          </button>
        </div>
      </div>
    );
  }

  return (
    <div className="auth-page">
      <div className="auth-card">
        <Link to="/" style={{ textDecoration: "none" }}>
          <Logo size={34} />
        </Link>
        <h2>Create your account</h2>
        <p className="auth-sub">Start keeping your memories safe.</p>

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
            autoComplete="new-password"
          />

          <label>Confirm password</label>
          <PasswordInput
            value={confirm}
            onChange={(e) => setConfirm(e.target.value)}
            autoComplete="new-password"
          />

          {error && <p className="auth-error">{error}</p>}

          <button
            type="submit"
            className="btn btn-primary auth-button"
            disabled={loading}
          >
            {loading ? "Locking your vault..." : "Sign up"}
          </button>
        </form>

        <p className="auth-switch">
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
}

export default Signup;