import { Link, useLocation } from 'react-router-dom'
import { useAuth } from '../context/AuthContext'
import {
  LayoutDashboard, BookOpen, Users, ClipboardList,
  Activity, LogOut, GraduationCap, Settings, ChevronRight
} from 'lucide-react'

const navByRole = {
  Administrador: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/users', label: 'Usuarios', icon: Users },
    { to: '/programs', label: 'Programas', icon: GraduationCap },
    { to: '/subjects', label: 'Materias', icon: BookOpen },
    { to: '/plans', label: 'Planes', icon: ClipboardList },
    { to: '/followups', label: 'Seguimientos', icon: Activity },
  ],
  Docente: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/plans', label: 'Mis Planes', icon: ClipboardList },
    { to: '/followups', label: 'Seguimientos', icon: Activity },
  ],
  Coordinador: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/programs', label: 'Programas', icon: GraduationCap },
    { to: '/plans', label: 'Planes', icon: ClipboardList },
    { to: '/users', label: 'Estudiantes', icon: Users },
  ],
  Estudiante: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/plans', label: 'Mis Planes', icon: ClipboardList },
  ],
  Invitado: [
    { to: '/dashboard', label: 'Dashboard', icon: LayoutDashboard },
    { to: '/plans', label: 'Ver Planes', icon: ClipboardList },
  ],
}

const roleColors = {
  Administrador: '#ff7849',
  Docente: '#4f7cff',
  Coordinador: '#00e5c0',
  Estudiante: '#a78bfa',
  Invitado: '#6b7a9e',
}

export default function Sidebar() {
  const { userProfile, signOut } = useAuth()
  const location = useLocation()
  const role = userProfile?.roles?.name || 'Invitado'
  const navItems = navByRole[role] || navByRole.Invitado

  return (
    <aside style={styles.sidebar}>
      {/* Logo */}
      <div style={styles.logo}>
        <div style={styles.logoBox}>CUL</div>
        <div>
          <div style={styles.logoName}>Mejoramiento</div>
          <div style={styles.logoSub}>Académico</div>
        </div>
      </div>

      {/* User info */}
      <div style={styles.userCard}>
        <div style={{ ...styles.avatar, background: `linear-gradient(135deg, ${roleColors[role]}, #4f7cff)` }}>
          {(userProfile?.full_name || 'U').charAt(0)}
        </div>
        <div style={styles.userInfo}>
          <div style={styles.userName}>{userProfile?.full_name || 'Usuario'}</div>
          <span style={{ ...styles.roleBadge, color: roleColors[role], borderColor: `${roleColors[role]}30`, background: `${roleColors[role]}10` }}>
            {role}
          </span>
        </div>
      </div>

      {/* Nav */}
      <nav style={styles.nav}>
        <div style={styles.navLabel}>Navegación</div>
        {navItems.map(({ to, label, icon: Icon }) => {
          const active = location.pathname === to
          return (
            <Link key={to} to={to} style={{ ...styles.navItem, ...(active ? styles.navActive : {}) }}>
              <Icon size={17} />
              <span>{label}</span>
              {active && <ChevronRight size={14} style={{ marginLeft: 'auto', opacity: 0.5 }} />}
            </Link>
          )
        })}
      </nav>

      {/* Logout */}
      <button onClick={signOut} style={styles.logout}>
        <LogOut size={16} />
        <span>Cerrar sesión</span>
      </button>
    </aside>
  )
}

const styles = {
  sidebar: {
    width: '240px',
    minHeight: '100vh',
    background: 'var(--bg-card)',
    borderRight: '1px solid var(--border)',
    display: 'flex',
    flexDirection: 'column',
    padding: '24px 16px',
    flexShrink: 0,
    position: 'sticky',
    top: 0,
    height: '100vh',
  },
  logo: {
    display: 'flex', alignItems: 'center', gap: '12px',
    marginBottom: '24px', paddingBottom: '20px',
    borderBottom: '1px solid var(--border)',
  },
  logoBox: {
    width: '40px', height: '40px',
    background: 'linear-gradient(135deg, #4f7cff, #00e5c0)',
    borderRadius: '10px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'var(--font-head)', fontWeight: '800', fontSize: '0.8rem', color: '#fff',
    flexShrink: 0,
  },
  logoName: { fontFamily: 'var(--font-head)', fontWeight: '700', fontSize: '0.95rem' },
  logoSub: { fontSize: '0.72rem', color: 'var(--text-muted)' },
  userCard: {
    display: 'flex', alignItems: 'center', gap: '10px',
    background: 'var(--bg)', borderRadius: '10px', padding: '12px',
    marginBottom: '24px',
  },
  avatar: {
    width: '36px', height: '36px', borderRadius: '50%',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'var(--font-head)', fontWeight: '700', fontSize: '1rem', color: '#fff',
    flexShrink: 0,
  },
  userInfo: { overflow: 'hidden' },
  userName: {
    fontSize: '0.85rem', fontWeight: '600',
    whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis',
  },
  roleBadge: {
    fontSize: '0.7rem', fontFamily: 'var(--font-head)', fontWeight: '600',
    letterSpacing: '0.04em', padding: '2px 8px', borderRadius: '20px',
    border: '1px solid',
  },
  nav: { display: 'flex', flexDirection: 'column', gap: '2px', flex: 1 },
  navLabel: {
    fontSize: '0.68rem', fontFamily: 'var(--font-head)', fontWeight: '700',
    textTransform: 'uppercase', letterSpacing: '0.1em',
    color: 'var(--text-dim)', padding: '0 8px', marginBottom: '6px',
  },
  navItem: {
    display: 'flex', alignItems: 'center', gap: '10px',
    padding: '9px 10px', borderRadius: '8px',
    fontSize: '0.88rem', color: 'var(--text-muted)',
    transition: 'all 0.15s',
    cursor: 'pointer',
  },
  navActive: {
    background: 'var(--accent-glow)',
    color: 'var(--accent)',
    fontWeight: '600',
  },
  logout: {
    display: 'flex', alignItems: 'center', gap: '8px',
    padding: '10px', borderRadius: '8px',
    background: 'transparent', color: 'var(--text-muted)',
    fontSize: '0.88rem', cursor: 'pointer', marginTop: '8px',
    transition: 'all 0.15s', border: '1px solid transparent',
    fontFamily: 'var(--font-body)',
  },
}
