import React, { useState } from "react";
import { useHistory } from "react-router-dom";
import { LuEye, LuEyeOff } from "react-icons/lu";

import { useAuthState } from "../../common/useAuthContext";
import { loginUser } from "../../common/actions";

import styles from "./Login.module.scss";

// actions.js reports "Can't login: <statusText>"; turn it into human copy.
const friendly = (msg) =>
  /unauthorized|bad request|forbidden/i.test(msg)
    ? "That email and password don't match. Try again."
    : "Can't reach the server right now. Try again in a moment.";

const Mark = () => (
  <svg width="28" height="28" viewBox="0 0 28 28" aria-hidden="true">
    <rect x="5" y="3" width="15" height="20" rx="3" fill="none" stroke="currentColor" strokeWidth="1.75" />
    <rect x="9" y="6" width="15" height="20" rx="3" fill="var(--blue)" />
    <path d="M13 12h7M13 16h7M13 20h4" stroke="var(--surface)" strokeWidth="1.5" strokeLinecap="round" />
  </svg>
);

const Card = ({ x, y, r, fill, lines }) => (
  <g transform={`translate(${x} ${y}) rotate(${r})`}>
    <rect width="132" height="172" rx="12" fill={fill} stroke="var(--line)" />
    {lines.map((w, i) => (
      <rect key={i} x="18" y={28 + i * 18} width={w} height="6" rx="3" fill="var(--line)" />
    ))}
  </g>
);

const Illustration = () => (
  <svg className={styles.art} viewBox="0 0 420 420" aria-hidden="true">
    <Card x={64} y={96} r={-10} fill="var(--surface)" lines={[84, 96, 64, 90, 52]} />
    <Card x={226} y={60} r={8} fill="var(--surface)" lines={[70, 96, 88, 40]} />
    <g transform="translate(140 170) rotate(-2)">
      <rect width="148" height="192" rx="14" fill="var(--blue)" />
      <path d="M24 44c18-14 34 10 52-2s30-18 48-4" fill="none" stroke="var(--surface)" strokeWidth="2.5" strokeLinecap="round" />
      <rect x="24" y="78" width="100" height="6" rx="3" fill="var(--surface)" opacity=".55" />
      <rect x="24" y="96" width="76" height="6" rx="3" fill="var(--surface)" opacity=".55" />
      <rect x="24" y="114" width="88" height="6" rx="3" fill="var(--surface)" opacity=".55" />
    </g>
    <g transform="translate(300 250) rotate(-30)">
      <rect width="10" height="96" rx="2" fill="var(--ink)" />
      <path d="M0 96h10l-5 14z" fill="var(--ink)" />
    </g>
  </svg>
);

const Login = () => {
  const history = useHistory();
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [reveal, setReveal] = useState(false);
  const [showError, setShowError] = useState(false);

  const { state, dispatch } = useAuthState();
  const { errorMessage, loading } = state;
  const error = showError && errorMessage ? friendly(errorMessage) : null;

  const handleLogin = async (e) => {
    e.preventDefault();
    setShowError(true);
    await loginUser(dispatch, { email: username.trim(), password });
    if (localStorage.getItem("currentUser")) history.push("/documents");
  };

  const edit = (set) => (e) => {
    set(e.target.value);
    setShowError(false);
  };

  return (
    <div className={styles.page}>
      <main className={styles.formSide}>
        <div className={styles.brand}>
          <Mark />
          <span>rmfakecloud</span>
        </div>

        <form className={styles.form} onSubmit={handleLogin} noValidate>
          <h1 className={styles.title}>Sign in</h1>
          <p className={styles.sub}>Your reMarkable library, on your own server.</p>

          <label className={styles.label} htmlFor="username">Email</label>
          <input
            id="username"
            className={styles.input}
            value={username}
            onChange={edit(setUsername)}
            autoFocus
            autoComplete="username"
            autoCapitalize="none"
            spellCheck={false}
            inputMode="email"
            aria-invalid={!!error}
            aria-describedby={error ? "login-error" : undefined}
            required
          />

          <label className={styles.label} htmlFor="password">Password</label>
          <div className={styles.pwWrap}>
            <input
              id="password"
              className={styles.input}
              type={reveal ? "text" : "password"}
              value={password}
              onChange={edit(setPassword)}
              autoComplete="current-password"
              aria-invalid={!!error}
              aria-describedby={error ? "login-error" : undefined}
              required
            />
            <button
              type="button"
              className={styles.reveal}
              onClick={() => setReveal((v) => !v)}
              aria-label={reveal ? "Hide password" : "Show password"}
              aria-pressed={reveal}
            >
              {reveal ? <LuEyeOff size={18} /> : <LuEye size={18} />}
            </button>
          </div>

          <p id="login-error" className={styles.error} role="alert" aria-live="polite">
            {error}
          </p>

          <button
            type="submit"
            className={styles.submit}
            disabled={loading || !username.trim() || !password}
            aria-busy={loading}
          >
            {loading ? <span className={styles.spinner} aria-hidden="true" /> : null}
            {loading ? "Signing in" : "Sign in"}
          </button>
        </form>

        <footer className={styles.footer}>Self-hosted. Your notes never leave this server.</footer>
      </main>

      <aside className={styles.artSide} aria-hidden="true">
        <Illustration />
      </aside>
    </div>
  );
};

export default Login;
