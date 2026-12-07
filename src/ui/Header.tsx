import { useEffect, useRef, useState, type MouseEvent } from "react";
import { ArrowUpRight, Menu, X } from "lucide-react";
import { ThemePicker } from "./ThemePicker";
import { Brand } from "./components/Brand";
import { Button } from "./components/button";
import styles from "./Header.module.scss";

function trackHomeScroll(header: HTMLElement | null) {
  if (!header) return;
  const update = () =>
    header.toggleAttribute("data-page-top", window.scrollY <= 0);
  update();
  window.addEventListener("scroll", update, { passive: true });
  return () => window.removeEventListener("scroll", update);
}

export function Header({ currentPage }: { currentPage?: "pricing" }) {
  const [open, setOpen] = useState(false);
  const menu = useRef<HTMLButtonElement>(null);
  const navigation = useRef<HTMLElement>(null);
  useEffect(() => {
    if (!open) return;
    function outside(event: PointerEvent) {
      if (
        event.target instanceof Node &&
        !navigation.current?.contains(event.target)
      )
        setOpen(false);
    }
    function closeOnDesktop() {
      if (!menu.current?.getClientRects().length) setOpen(false);
    }
    window.addEventListener("resize", closeOnDesktop);
    document.addEventListener("pointerdown", outside);
    return () => {
      window.removeEventListener("resize", closeOnDesktop);
      document.removeEventListener("pointerdown", outside);
    };
  }, [open]);

  function selectLink(event: MouseEvent<HTMLAnchorElement>) {
    if (event.metaKey || event.ctrlKey || event.shiftKey || event.altKey)
      return;
    const { hash, pathname } = event.currentTarget;
    if (hash && pathname === location.pathname) {
      const target = document.getElementById(hash.slice(1));
      if (target) target.tabIndex = -1;
    }
    setOpen(false);
  }
  const prefix = currentPage ? "/" : "";
  return (
    <header
      className={styles.header}
      ref={currentPage ? undefined : trackHomeScroll}
    >
      <a className={styles.skip} href="#main-content">
        Skip to content
      </a>
      <Brand />
      <nav
        ref={navigation}
        className={styles.navigation}
        aria-label="Main navigation"
        onBlur={(event) => {
          if (!event.currentTarget.contains(event.relatedTarget))
            setOpen(false);
        }}
        onKeyDown={(event) => {
          if (open && event.key === "Escape") {
            setOpen(false);
            menu.current?.focus();
          }
        }}
      >
        <button
          className={styles.menu}
          ref={menu}
          aria-label={open ? "Close menu" : "Open menu"}
          type="button"
          aria-expanded={open}
          aria-controls="primary-navigation"
          onClick={() => setOpen((previous) => !previous)}
        >
          {open ? <X aria-hidden="true" /> : <Menu aria-hidden="true" />}
        </button>
        <div className={styles.links} id="primary-navigation" data-open={open}>
          <a href={prefix + "#tool"} onClick={selectLink}>
            Tool
          </a>
          <a href={prefix + "#how-it-works"} onClick={selectLink}>
            How it works
          </a>
          <a
            href="/pricing/"
            onClick={selectLink}
            aria-current={currentPage ? "page" : undefined}
          >
            Pricing
          </a>
        </div>
      </nav>
      <div className={styles.actions}>
        <ThemePicker />
        <Button asChild size="sm">
          <a href={prefix + "#tool"}>
            Try free <ArrowUpRight aria-hidden="true" />
          </a>
        </Button>
      </div>
    </header>
  );
}
