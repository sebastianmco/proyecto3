import { useState } from 'react'
import { useAuth } from '../context/AuthContext'
import { useNavigate } from 'react-router-dom'

export default function Login() {
  const { signIn } = useAuth()
  const navigate = useNavigate()
  const [email, setEmail] = useState('')
  const [password, setPassword] = useState('')
  const [error, setError] = useState('')
  const [loading, setLoading] = useState(false)

  async function handleSubmit(e) {
    e.preventDefault()
    setLoading(true)
    setError('')
    const { error } = await signIn(email, password)
    if (error) {
      setError('Credenciales incorrectas. Verifica tu correo y contraseña.')
      setLoading(false)
    } else {
      navigate('/dashboard')
    }
  }

  return (
    <div style={styles.container}>
      {/* Background grid */}
      <div style={styles.grid} />
      <div style={styles.glow} />

      <div style={styles.box}>
        <div style={styles.logo}>
          <div style={styles.logoIcon}>CUL</div>
          <div>
            <div style={styles.logoTitle}>Planes de Mejoramiento</div>
            <div style={styles.logoSub}>Corporación Universitaria Latinoamericana</div>
          </div>
        </div>

        <h1 style={styles.heading}>Iniciar sesión</h1>
        <p style={styles.sub}>Accede con tu correo institucional</p>

        <form onSubmit={handleSubmit} style={styles.form}>
          <div style={styles.field}>
            <label style={styles.label}>Correo electrónico</label>
            <input
              type="email"
              value={email}
              onChange={e => setEmail(e.target.value)}
              placeholder="usuario@correo.com"
              required
            />
          </div>

          <div style={styles.field}>
            <label style={styles.label}>Contraseña</label>
            <input
              type="password"
              value={password}
              onChange={e => setPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>

          {error && <div style={styles.error}>{error}</div>}

          <button type="submit" className="btn btn-primary" style={{ width: '100%', justifyContent: 'center', padding: '13px', fontSize: '1rem' }} disabled={loading}>
            {loading ? 'Ingresando...' : 'Ingresar al sistema'}
          </button>
        </form>

        <p style={styles.footer}>
          Sistema académico · Grupo 10 · 2026
        </p>
      </div>
    </div>
  )
}

const styles = {
  container: {
    minHeight: '100vh',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'center',
    position: 'relative',
    overflow: 'hidden',
    padding: '20px',
  },
  grid: {
    position: 'fixed', inset: 0,
    backgroundImage: `linear-gradient(rgba(79,124,255,0.04) 1px, transparent 1px), linear-gradient(90deg, rgba(79,124,255,0.04) 1px, transparent 1px)`,
    backgroundSize: '40px 40px',
    pointerEvents: 'none',
  },
  glow: {
    position: 'fixed',
    top: '-20%', left: '50%', transform: 'translateX(-50%)',
    width: '600px', height: '600px',
    background: 'radial-gradient(circle, rgba(79,124,255,0.12) 0%, transparent 70%)',
    pointerEvents: 'none',
  },
  box: {
    background: 'var(--bg-card)',
    border: '1px solid var(--border)',
    borderRadius: '20px',
    padding: '48px 40px',
    width: '100%',
    maxWidth: '440px',
    position: 'relative',
    boxShadow: '0 24px 80px rgba(0,0,0,0.5)',
    animation: 'fadeUp 0.5s ease forwards',
  },
  logo: {
    display: 'flex',
    alignItems: 'center',
    gap: '14px',
    marginBottom: '32px',
  },
  logoIcon: {
    width: '48px', height: '48px',
    background: 'linear-gradient(135deg, var(--accent), var(--accent2))',
    borderRadius: '12px',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    fontFamily: 'var(--font-head)',
    fontWeight: '800', fontSize: '0.9rem',
    color: '#fff',
    flexShrink: 0,
  },
  logoTitle: {
    fontFamily: 'var(--font-head)',
    fontWeight: '700',
    fontSize: '0.95rem',
    color: 'var(--text)',
  },
  logoSub: {
    fontSize: '0.75rem',
    color: 'var(--text-muted)',
  },
  heading: {
    fontSize: '1.8rem',
    fontWeight: '800',
    color: 'var(--text)',
    marginBottom: '6px',
  },
  sub: {
    color: 'var(--text-muted)',
    fontSize: '0.9rem',
    marginBottom: '28px',
  },
  form: { display: 'flex', flexDirection: 'column', gap: '18px' },
  field: { display: 'flex', flexDirection: 'column', gap: '6px' },
  label: {
    fontSize: '0.82rem',
    fontFamily: 'var(--font-head)',
    fontWeight: '600',
    color: 'var(--text-muted)',
    textTransform: 'uppercase',
    letterSpacing: '0.06em',
  },
  error: {
    background: 'rgba(255,80,80,0.1)',
    border: '1px solid rgba(255,80,80,0.2)',
    color: '#ff5050',
    padding: '10px 14px',
    borderRadius: '8px',
    fontSize: '0.85rem',
  },
  footer: {
    textAlign: 'center',
    color: 'var(--text-dim)',
    fontSize: '0.78rem',
    marginTop: '24px',
    fontFamily: 'var(--font-head)',
  },
}
