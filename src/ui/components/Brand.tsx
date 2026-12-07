import styles from "./Brand.module.scss";

export function Brand() {
  return (
    <a className={styles.brand} href="/" aria-label="Prop Replay home">
      <svg viewBox="0 0 32 32" aria-hidden="true" fill="none">
        <path d="M3 23 13 7h6L9 23zM14 25 24 9h5L19 25z" fill="currentColor" />
      </svg>
      <span>Prop Replay</span>
    </a>
  );
}
