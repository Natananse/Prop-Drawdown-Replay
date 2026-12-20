import styles from "./Brand.module.scss";

export function Brand() {
  return (
    <a className={styles.brand} href="/" aria-label="Prop Replay home">
      <svg viewBox="0 0 40 32" aria-hidden="true" fill="currentColor">
        <path d="M21 1 1 16l20 15v-9l-8-6 8-6zM39 1 19 16l20 15v-9l-8-6 8-6z" />
      </svg>
      <span>Prop Replay</span>
    </a>
  );
}
