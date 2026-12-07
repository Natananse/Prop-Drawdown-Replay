import { useEffect, useState } from "react";
import { Monitor, Moon, Sun } from "lucide-react";
import styles from "./Header.module.scss";

type Theme = "dark" | "light" | "system";
function readTheme(): Theme {
  try {
    const saved = localStorage.getItem("prop-replay-theme");
    if (saved === "light" || saved === "system") return saved;
  } catch {
    /* Use the default theme when storage is unavailable. */
  }
  return "dark";
}

export function ThemePicker() {
  const [theme, setTheme] = useState<Theme>(readTheme);
  useEffect(() => {
    const preference = matchMedia("(prefers-color-scheme: dark)");
    function apply() {
      document.documentElement.dataset.theme =
        theme === "system" ? (preference.matches ? "dark" : "light") : theme;
    }
    apply();
    preference.addEventListener("change", apply);
    return () => preference.removeEventListener("change", apply);
  }, [theme]);
  const Icon = theme === "dark" ? Moon : theme === "light" ? Sun : Monitor;
  return (
    <label className={styles.theme} title="Choose color theme">
      <Icon aria-hidden="true" />
      <select
        aria-label="Color theme"
        value={theme}
        onChange={(e) => {
          const next = e.currentTarget.value as Theme;
          setTheme(next);
          try {
            localStorage.setItem("prop-replay-theme", next);
          } catch {
            /* This visit still uses the selected theme. */
          }
        }}
      >
        <option value="dark">Dark</option>
        <option value="light">Light</option>
        <option value="system">System</option>
      </select>
    </label>
  );
}
