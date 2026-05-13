import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import Layout from '../components/Layout'
import { ClipboardList, Users, BookOpen, TrendingUp, Activity, AlertCircle } from 'lucide-react'

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', position: 'relative', overflow: 'hidden' }}>
      <div style={{
        width: '48px', height: '48px', borderRadius: '12px',
        background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center',
        flexShrink: 0,
      }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <div style={{ fontSize: '1.8rem', fontFamily: 'var(--font-head)', fontWeight: '800', lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '2px' }}>{label}</div>
        {sub && <div style={{ fontSize: '0.75rem', color, marginTop: '2px', fontWeight: '600' }}>{sub}</div>}
      </div>
      <div style={{
        position: 'absolute', right: '-20px', top: '-20px',
        width: '100px', height: '100px', borderRadius: '50%',
        background: `${color}06`,
      }} />
    </div>
  )
}

function RecentPlan({ plan }) {
  const statusMap = {
    'Pendiente': { cls: 'badge-pending', label: 'Pendiente' },
    'En proceso': { cls: 'badge-process', label: 'En proceso' },
    'Finalizado': { cls: 'badge-done', label: 'Finalizado' },
    'Atrasado': { cls: 'badge-late', label: 'Atrasado' },
    'Cancelado': { cls: 'badge-cancel', label: 'Cancelado' },
  }
  const st = statusMap[plan.plan_statuses?.name] || statusMap['Pendiente']
  const progress = plan.plan_followups?.length > 0
    ? plan.plan_followups[plan.plan_followups.length - 1]?.progress_percentage || 0
    : 0

  return (
    <div style={{
      padding: '14px 16px',
      borderBottom: '1px solid var(--border)',
      display: 'flex', flexDirection: 'column', gap: '8px',
    }}>
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
        <span style={{ fontWeight: '600', fontSize: '0.9rem' }}>{plan.title}</span>
        <span className={`badge ${st.cls}`}>{st.label}</span>
      </div>
      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>
        {plan.subjects?.name} · {plan.enrollments?.users?.full_name}
      </div>
      <div>
        <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '4px' }}>
          <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Progreso</span>
          <span style={{ fontSize: '0.75rem', fontWeight: '600', color: 'var(--accent)' }}>{progress}%</span>
        </div>
        <div className="progress-bar">
          <div className="progress-fill" style={{ width: `${progress}%` }} />
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { userProfile } = useAuth()
  const [stats, setStats] = useState({ plans: 0, users: 0, subjects: 0, followups: 0 })
  const [recentPlans, setRecentPlans] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const [plansRes, usersRes, subjectsRes, followupsRes, recentRes] = await Promise.all([
        supabase.from('improvement_plans').select('id', { count: 'exact', head: true }),
        supabase.from('users').select('id', { count: 'exact', head: true }),
        supabase.from('subjects').select('id', { count: 'exact', head: true }),
        supabase.from('plan_followups').select('id', { count: 'exact', head: true }),
        supabase.from('improvement_plans')
          .select('*, plan_statuses(name), subjects(name), enrollments(users(full_name)), plan_followups(progress_percentage)')
          .order('id', { ascending: false })
          .limit(5),
      ])
      setStats({
        plans: plansRes.count || 0,
        users: usersRes.count || 0,
        subjects: subjectsRes.count || 0,
        followups: followupsRes.count || 0,
      })
      setRecentPlans(recentRes.data || [])
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <Layout><div className="loading-spinner" /></Layout>

  return (
    <Layout>
      <div style={{ maxWidth: '1100px' }}>
        {/* Header */}
        <div style={{ marginBottom: '32px' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--accent)', fontFamily: 'var(--font-head)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>
            Panel principal
          </div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>
            Bienvenido, {userProfile?.full_name?.split(' ')[0]} 👋
          </h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '4px' }}>
            Resumen del sistema de planes de mejoramiento académico
          </p>
        </div>

        {/* Stats grid */}
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))', gap: '16px', marginBottom: '32px' }}>
          <StatCard icon={ClipboardList} label="Planes activos" value={stats.plans} color="#4f7cff" sub="Total registrados" />
          <StatCard icon={Users} label="Usuarios" value={stats.users} color="#00e5c0" sub="En el sistema" />
          <StatCard icon={BookOpen} label="Materias" value={stats.subjects} color="#a78bfa" sub="Registradas" />
          <StatCard icon={Activity} label="Seguimientos" value={stats.followups} color="#ff7849" sub="Registrados" />
        </div>

        {/* Recent plans */}
        <div className="card" style={{ padding: 0 }}>
          <div style={{ padding: '20px 20px 16px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <TrendingUp size={18} color="var(--accent)" />
            <h2 style={{ fontSize: '1rem', fontWeight: '700' }}>Planes recientes</h2>
          </div>
          {recentPlans.length === 0 ? (
            <div style={{ padding: '40px', textAlign: 'center', color: 'var(--text-muted)' }}>
              <AlertCircle size={32} style={{ margin: '0 auto 12px' }} />
              <p>No hay planes registrados aún</p>
            </div>
          ) : (
            recentPlans.map(plan => <RecentPlan key={plan.id} plan={plan} />)
          )}
        </div>
      </div>
    </Layout>
  )
}
