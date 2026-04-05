import { Outlet, Link, useLocation } from 'react-router-dom'
import { useThemeStore } from '../store'
import styles from './Layout.module.css'

export default function Layout() {
  const dark = useThemeStore((s) => s.dark)
  const toggle = useThemeStore((s) => s.toggle)
  const location = useLocation()

  return (
    <div className={styles.root}>
      <header className={styles.header}>
        <div className={styles.headerInner}>
          <Link to="/ads" className={styles.logo}>
            <span className={styles.logoIcon}>А</span>
            <span className={styles.logoText}>Авито</span>
          </Link>
          <nav className={styles.nav}>
            <Link
              to="/ads"
              className={`${styles.navLink} ${location.pathname === '/ads' || location.pathname.startsWith('/ads/') ? styles.navLinkActive : ''}`}
            >
              Мои объявления
            </Link>
          </nav>
          <button className={styles.themeBtn} onClick={toggle} title="Сменить тему">
            {dark ? (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <circle cx="12" cy="12" r="5" />
                <line x1="12" y1="1" x2="12" y2="3" />
                <line x1="12" y1="21" x2="12" y2="23" />
                <line x1="4.22" y1="4.22" x2="5.64" y2="5.64" />
                <line x1="18.36" y1="18.36" x2="19.78" y2="19.78" />
                <line x1="1" y1="12" x2="3" y2="12" />
                <line x1="21" y1="12" x2="23" y2="12" />
                <line x1="4.22" y1="19.78" x2="5.64" y2="18.36" />
                <line x1="18.36" y1="5.64" x2="19.78" y2="4.22" />
              </svg>
            ) : (
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2">
                <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
              </svg>
            )}
          </button>
        </div>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
