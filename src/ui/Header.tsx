import { useEffect, useRef, useState, type MouseEvent } from "react";
import {
  Activity,
  ArrowUpRight,
  CircleQuestionMark,
  ListOrdered,
  Menu,
  Tag,
  X,
} from "lucide-react";
import { ThemePicker } from "./ThemePicker";
import { Brand } from "./components/Brand";
import { Button } from "./components/button";
import styles from "./Header.module.scss";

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
    <header className={styles.header}>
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
          <a
            className={styles.launch}
            href={prefix + "#tool"}
            onClick={selectLink}
          >
            <ArrowUpRight aria-hidden="true" />
            Launch tool
          </a>
          <a href={prefix + "#example"} onClick={selectLink}>
            <Activity aria-hidden="true" />
            Example replay
          </a>
          <a href={prefix + "#how-it-works"} onClick={selectLink}>
            <ListOrdered aria-hidden="true" />
            How it works
          </a>
          <a
            href="/pricing/"
            onClick={selectLink}
            aria-current={currentPage ? "page" : undefined}
          >
            <Tag aria-hidden="true" />
            Pricing
          </a>
          <a href={prefix + "#faq"} onClick={selectLink}>
            <CircleQuestionMark aria-hidden="true" />
            FAQ
          </a>
        </div>
      </nav>
      <div className={styles.actions}>
        <ThemePicker />
        <Button asChild size="sm">
          <a href={prefix + "#tool"}>
            Launch tool <ArrowUpRight aria-hidden="true" />
          </a>
        </Button>
      </div>
    </header>
  );
}
