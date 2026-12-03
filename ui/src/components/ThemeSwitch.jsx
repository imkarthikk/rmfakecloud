import { useState } from "react";
import { LuMonitor, LuSun, LuMoon } from "react-icons/lu";
import s from "./ThemeSwitch.module.scss";

// Same key and logic as the no-flash script in index.html.
const KEY = "rmfc-theme";
const OPTIONS = [
  { value: "system", label: "System", icon: LuMonitor },
  { value: "light", label: "Light", icon: LuSun },
  { value: "dark", label: "Dark", icon: LuMoon },
];

function read() {
  try {
    const v = localStorage.getItem(KEY);
    return v === "light" || v === "dark" ? v : "system";
  } catch {
    return "system";
  }
}

function apply(theme) {
  const root = document.documentElement;
  if (theme === "system") root.removeAttribute("data-theme");
  else root.setAttribute("data-theme", theme);
  // Browser chrome color: forced theme pins both metas, System restores the OS pair.
  const metas = document.querySelectorAll('meta[name="theme-color"]');
  metas.forEach((m) => {
    const dark = theme === "dark" || (theme === "system" && m.media.includes("dark"));
    m.content = dark ? "#111112" : "#ffffff";
  });
  try {
    if (theme === "system") localStorage.removeItem(KEY);
    else localStorage.setItem(KEY, theme);
  } catch { /* storage blocked: theme still applies for this page */ }
}

export default function ThemeSwitch({ className = "" }) {
  const [theme, setTheme] = useState(read);
  const pick = (v) => { apply(v); setTheme(v); };

  return (
    <div className={`${s.switch} ${className}`} role="radiogroup" aria-label="Theme">
      {OPTIONS.map(({ value, label, icon: Icon }) => (
        <button
          key={value}
          type="button"
          role="radio"
          aria-checked={theme === value}
          className={s.option}
          onClick={() => pick(value)}
        >
          <Icon size={16} strokeWidth={1.5} aria-hidden="true" />
          {label}
        </button>
      ))}
    </div>
  );
}
