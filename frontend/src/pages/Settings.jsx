import { useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import Logo from "../components/Logo";
import PasswordInput from "../components/PasswordInput";
import { supabase } from "../lib/supabase";
import {
  deriveFromPassword,
  lockVaultKey,
  unlockVaultKey,
  recoveryLockKey,
} from "../lib/crypto";

function Message({ msg }) {
  if (!msg) return null;
  return <p className={msg.ok ? "msg-ok" : "auth-error"}>{msg.text}</p>;
}

function Settings() {
  const navigate = useNavigate();
  const [user, setUser] = useState(null);
  const [checking, setChecking] = useState(true);

  const [recoveryInput, setRecoveryInput] = useState("");
  const [recoveryMsg, setRecoveryMsg] = useState(null);
  const [recoveryBusy, setRecoveryBusy] = useState(false);

  const [currentPw, setCurrentPw] = useState("");
  const [newPw, setNewPw] = useState("");
  const [confirmPw, setConfirmPw] = useState("");
  const [pwMsg, setPwMsg] = useState(null);
  const [pwBusy, setPwBusy] = useState(false);

  useEffect(() => {
    supabase.auth.getSession().then(({ data }) => {
      if (!data.session) {
        navigate("/login");
      } else {
        setUser(data.session.user);
        setChecking(false);
      }
    });
  }, [navigate]);

  async function testRecovery(e) {
    e.preventDefault();
    setRecoveryMsg(null);
    setRecoveryBusy(true);
    try {
      const { data: keys, error } = await supabase
        .from("user_keys")
        .select("locked_by_recovery")
        .maybeSingle();
      if (error) throw error;
      if (!keys) throw new Error("No keys found for this account.");

      const lock = await recoveryLockKey(recoveryInput);
      await unlockVaultKey(keys.locked_by_recovery, lock);
      setRecoveryMsg({ ok: true, text: "Your recovery key works." });
    } catch (err) {
      if (err.name === "OperationError") {
        setRecoveryMsg({
          ok: false,
          text: "That recovery key does not open your vault. Check it and try again.",
        });
      } else {
        setRecoveryMsg({ ok: false, text: err.message });
      }
    }
    setRecoveryBusy(false);
  }

  async function changePassword(e) {
    e.preventDefault();
    setPwMsg(null);

    if (newPw.length < 8) {
      setPwMsg({ ok: false, text: "Your new password must be at least 8 characters." });
      return;
    }
    if (newPw !== confirmPw) {
      setPwMsg({ ok: false, text: "The two new passwords do not match." });
      return;
    }

    setPwBusy(true);
    let oldBox = null;
    let boxChanged = false;

    try {
      const { data: keys, error } = await supabase
        .from("user_keys")
        .select("locked_by_password")
        .maybeSingle();
      if (error) throw error;
      if (!keys) throw new Error("No keys found for this account.");
      oldBox = keys.locked_by_password;

      const oldKeys = await deriveFromPassword(user.email, currentPw);
      let vaultKey;
      try {
        vaultKey = await unlockVaultKey(oldBox, oldKeys.lockKey, true);
      } catch {
        throw new Error("Your current password is wrong.");
      }

      const newKeys = await deriveFromPassword(user.email, newPw);
      const newBox = await lockVaultKey(vaultKey, newKeys.lockKey);

      const { data: updated, error: boxError } = await supabase
        .from("user_keys")
        .update({ locked_by_password: newBox })
        .eq("user_id", user.id)
        .select();
      if (boxError) throw boxError;
      if (!updated || updated.length !== 1) {
        throw new Error("Could not save your new password. Nothing was changed.");
      }
      boxChanged = true;

      const { error: authError } = await supabase.auth.updateUser({
        password: newKeys.loginCode,
      });
      if (authError) throw authError;

      setPwMsg({
        ok: true,
        text: "Password changed. Use your new password next time you log in.",
      });
      setCurrentPw("");
      setNewPw("");
      setConfirmPw("");
    } catch (err) {
      if (boxChanged && oldBox) {
        await supabase
          .from("user_keys")
          .update({ locked_by_password: oldBox })
          .eq("user_id", user.id);
      }
      setPwMsg({
        ok: false,
        text: err.message || "Something went wrong. Nothing was changed.",
      });
    }
    setPwBusy(false);
  }

  if (checking) {
    return <p className="dash-loading">Loading...</p>;
  }

  return (
    <div>
      <header className="dash-bar">
        <div className="container dash-bar-inner">
          <Logo size={32} />
          <Link to="/dashboard" className="btn btn-outline">
            Back to dashboard
          </Link>
        </div>
      </header>

      <main className="container dash-main">
        <h2>Settings</h2>
        <p className="dash-email">{user.email}</p>

        <section className="settings-card">
          <h3>Test my recovery key</h3>
          <p className="settings-note">
            Paste the recovery key you saved when you signed up. We will check
            that it opens your vault.
          </p>
          <form onSubmit={testRecovery}>
            <label>Recovery key</label>
            <input
              type="text"
              value={recoveryInput}
              onChange={(e) => setRecoveryInput(e.target.value)}
              placeholder="ABCD-EFGH-JKLM-..."
              required
            />
            <Message msg={recoveryMsg} />
            <button
              type="submit"
              className="btn btn-primary auth-button"
              disabled={recoveryBusy}
            >
              {recoveryBusy ? "Checking..." : "Test recovery key"}
            </button>
          </form>
        </section>

        <section className="settings-card">
          <h3>Change password</h3>
          <p className="settings-note">
            Your photos stay exactly as they are. Only the lock on your vault
            changes.
          </p>
          <form onSubmit={changePassword}>
            <label>Current password</label>
            <PasswordInput
              value={currentPw}
              onChange={(e) => setCurrentPw(e.target.value)}
              autoComplete="current-password"
            />

            <label>New password</label>
            <PasswordInput
              value={newPw}
              onChange={(e) => setNewPw(e.target.value)}
              autoComplete="new-password"
            />

            <label>Confirm new password</label>
            <PasswordInput
              value={confirmPw}
              onChange={(e) => setConfirmPw(e.target.value)}
              autoComplete="new-password"
            />

            <Message msg={pwMsg} />
            <button
              type="submit"
              className="btn btn-primary auth-button"
              disabled={pwBusy}
            >
              {pwBusy ? "Changing..." : "Change password"}
            </button>
          </form>
        </section>
      </main>
    </div>
  );
}

export default Settings;