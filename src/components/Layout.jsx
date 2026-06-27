import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import { useTheme } from '../context/ThemeContext'

const NAV_ITEMS = [
  { to: '/', label: 'Tableau de bord', icon: '◷' },
  { to: '/patients', label: 'Patients', icon: '⚕' },
  { to: '/medecins', label: 'Médecins', icon: '✚' },
  { to: '/rendez-vous', label: 'Rendez-vous', icon: '▤' },
]

export default function Layout() {
  const { user, logout, isAdmin } = useAuth()
  const { theme, toggleTheme } = useTheme()
  const navigate = useNavigate()

  const handleLogout = () => {
    logout()
    navigate('/connexion')
  }

  return (
    <div className="app-shell">
      <aside className="sidebar">
        <div className="brand">
          <span className="brand-mark">+</span>
          <span className="brand-name">MediFlow</span>
        </div>
        <nav className="nav-list">
          {NAV_ITEMS.map((item) => (
            <NavLink
              key={item.to}
              to={item.to}
              end={item.to === '/'}
              className={({ isActive }) => 'nav-link' + (isActive ? ' active' : '')}
            >
              <span className="nav-icon">{item.icon}</span>
              {item.label}
            </NavLink>
          ))}
        </nav>
        <div className="sidebar-footer">
          <div className="user-pill">
            <div className="avatar">{user?.nom?.[0] || '?'}</div>
            <div>
              <div className="user-name">{user?.nom}</div>
              <div className="user-role">{isAdmin ? 'Administrateur' : 'Secrétariat'}</div>
            </div>
          </div>
          <button className="btn btn-ghost btn-block" onClick={handleLogout}>Se déconnecter</button>
        </div>
      </aside>

      <div className="main-area">
        <header className="topbar">
          <div className="topbar-spacer" />
          <button className="icon-btn theme-toggle" onClick={toggleTheme} title="Changer de thème">
            {theme === 'light' ? '🌙' : '☀️'}
          </button>
        </header>
        <main className="content">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
