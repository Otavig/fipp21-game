import Link from "next/link";
import styles from "./Logo.module.css";

export default function Logo({ tamanho = "md", href = "/" }) {
  return (
    <Link href={href} className={`${styles.logo} ${styles[tamanho]}`} aria-label="FIPP21 início">
      <svg className={styles.marca} viewBox="0 0 48 48" aria-hidden="true">
        <defs>
          <linearGradient id="lg-latao" x1="0" y1="0" x2="1" y2="1">
            <stop offset="0" stopColor="#f6dc9a" />
            <stop offset="1" stopColor="#9a7a35" />
          </linearGradient>
        </defs>
        <rect x="6" y="6" width="36" height="36" rx="6" transform="rotate(45 24 24)" fill="none" stroke="url(#lg-latao)" strokeWidth="2" />
        <rect x="12" y="12" width="24" height="24" rx="4" transform="rotate(45 24 24)" fill="#c9ff4f" opacity=".14" />
        <path d="M24 14c4 5 8 7 8 11a4.5 4.5 0 0 1-8 2.8A4.5 4.5 0 0 1 16 25c0-4 4-6 8-11Z" fill="#c9ff4f" />
        <path d="M22.5 29h3l1 5h-5Z" fill="#c9ff4f" />
      </svg>
      <span className={styles.texto}>
        <span className={`display ${styles.nome}`}>FIPP</span>
        <span className={`display ${styles.vinte}`}>21</span>
      </span>
    </Link>
  );
}
