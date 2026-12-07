import { useEffect, useState } from "react";
import { LockKeyhole, Monitor, Moon, Sun, TrendingUp } from "lucide-react";
import { Button } from "./components/button";

type Theme = "system" | "dark" | "light";
function readTheme(): Theme {
  try {
    const saved = localStorage.getItem("prop-replay-theme");
    if (saved === "dark" || saved === "light") return saved;
  } catch {
    /* System preference works when browser storage is disabled. */
  }
  return "system";
}

export function Header({ currentPage }: { currentPage?: "pricing" }) {
  const [theme, setTheme] = useState<Theme>(readTheme);
  useEffect(() => {
    const preference = matchMedia("(prefers-color-scheme: dark)");
    const apply = () =>
      document.documentElement.classList.toggle(
        "dark",
        theme === "dark" || (theme === "system" && preference.matches),
      );
    apply();
    preference.addEventListener("change", apply);
    try {
      localStorage.setItem("prop-replay-theme", theme);
    } catch {
      /* The preference lasts for this visit. */
    }
    return () => preference.removeEventListener("change", apply);
  }, [theme]);
  const next =
    theme === "system"
      ? matchMedia("(prefers-color-scheme: dark)").matches
        ? "light"
        : "dark"
      : theme === "dark"
        ? "light"
        : "system";
  const label = `Theme: ${theme}. Switch to ${next}.`;
  const Icon = theme === "system" ? Monitor : theme === "light" ? Sun : Moon;
  return (
    <header className="app-header">
      <div className="page-width header-inner">
        <a className="brand" href="/" aria-label="Prop Replay home">
          <span className="brand-mark">
            <TrendingUp aria-hidden="true" size={23} strokeWidth={2.6} />
          </span>
          Prop Replay
        </a>
        <div className="header-actions">
          <a
            className="header-pricing"
            href="/pricing/"
            aria-current={currentPage === "pricing" ? "page" : undefined}
          >
            Pricing
          </a>
          <span className="privacy" title="Your data stays on this device.">
            <LockKeyhole size={15} aria-hidden="true" />
            <span className="privacy-long">
              Your data stays on this device.
            </span>
            <span className="privacy-short">On-device</span>
          </span>
          <Button
            variant="ghost"
            size="icon"
            className="theme-toggle"
            onClick={() => setTheme(next)}
            aria-label={label}
            title={label}
          >
            <Icon size={18} />
          </Button>
        </div>
      </div>
    </header>
  );
}
