import { Link, NavLink, Outlet, useNavigation } from 'react-router'
import styles from './AppLayout.module.scss'

export const AppLayout = () => {
  const navigation = useNavigation()
  const isNavigating = navigation.state !== 'idle'

  return (
    <div className={styles.shell}>
      {isNavigating && (
        <div
          className={styles.progress}
          role="progressbar"
          aria-label="Loading page"
        />
      )}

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
