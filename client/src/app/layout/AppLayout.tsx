import { Link, NavLink, Outlet } from 'react-router'
import styles from './AppLayout.module.scss'

export const AppLayout = () => {
  return (
    <div className={styles.shell}>
      <header className={styles.header}>
        <Link to="/boards" className={styles.logo}>
          Taskboard
        </Link>
        <nav className={styles.nav}>
          <NavLink to="/boards" className={styles.navLink}>
            Boards
          </NavLink>
        </nav>
      </header>
      <main className={styles.main}>
        <Outlet />
      </main>
    </div>
  )
}
