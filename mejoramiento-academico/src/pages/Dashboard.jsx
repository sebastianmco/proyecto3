import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import Layout from '../components/Layout'
import { ClipboardList, Users, BookOpen, Activity, CheckCircle, XCircle, Send, AlertCircle, TrendingUp } from 'lucide-react'

function StatCard({ icon: Icon, label, value, color, sub }) {
  return (
    <div className="card" style={{ display: 'flex', alignItems: 'center', gap: '16px', position: 'relative', overflow: 'hidden' }}>
      <div style={{ width: '48px', height: '48px', borderRadius: '12px', background: `${color}18`, display: 'flex', alignItems: 'center', justifyContent: 'center', flexShrink: 0 }}>
        <Icon size={22} color={color} />
      </div>
      <div>
        <div style={{ fontSize: '1.8rem', fontFamily: 'var(--font-head)', fontWeight: '800', lineHeight: 1 }}>{value}</div>
        <div style={{ fontSize: '0.85rem', color: 'var(--text-muted)', marginTop: '2px' }}>{label}</div>
        {sub && <div style={{ fontSize: '0.75rem', color, marginTop: '2px', fontWeight: '600' }}>{sub}</div>}
      </div>
    </div>
  )
}

// Panel especial para el Administrador
function AdminPanel({ plans }) {
  const docentesMap = {}
  plans.forEach(plan => {
    const nombre = plan.enrollments?.users?.full_name || 'Desconocido'
    if (!docentesMap[nombre]) docentesMap[nombre] = { total: 0, entregados: 0, revisados: 0, pendientes: 0 }
    docentesMap[nombre].total++
    const st = plan.plan_statuses?.name
    if (st === 'Entregado') docentesMap[nombre].entregados++
    if (st === 'Aprobado' || st === 'Reprobado') docentesMap[nombre].revisados++
    if (st === 'Pendiente' || st === 'En proceso') docentesMap[nombre].pendientes++
  })

  const planesEntregados = plans.filter(p => p.plan_statuses?.name === 'Entregado')
  const planesAprobados = plans.filter(p => p.plan_statuses?.name === 'Aprobado')
  const planesReprobados = plans.filter(p => p.plan_statuses?.name === 'Reprobado')
  const planesPendientes = plans.filter(p => ['Pendiente', 'En proceso'].includes(p.plan_statuses?.name))

  return (
    <div style={{ marginTop: '28px' }}>
      <h2 style={{ fontSize: '1.1rem', fontWeight: '800', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px' }}>
        <TrendingUp size={18} color="var(--accent)" /> Panel de supervisión — Administrador
      </h2>

      {/* Estado general de planes */}
      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(180px, 1fr))', gap: '12px', marginBottom: '24px' }}>
        <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
          <div style={{ fontSize: '2rem', fontWeight: '800', color: '#ff7849' }}>{planesPendientes.length}</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Sin entregar</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
          <div style={{ fontSize: '2rem', fontWeight: '800', color: '#4f7cff' }}>{planesEntregados.length}</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Entregados (sin revisar)</div>
          {planesEntregados.length > 0 && <div style={{ fontSize: '0.72rem', color: '#ff7849', fontWeight: '700', marginTop: '4px' }}>⚠️ Requieren revisión</div>}
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
          <div style={{ fontSize: '2rem', fontWeight: '800', color: '#22c55e' }}>{planesAprobados.length}</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Aprobados</div>
        </div>
        <div className="card" style={{ textAlign: 'center', padding: '16px' }}>
          <div style={{ fontSize: '2rem', fontWeight: '800', color: '#ff5050' }}>{planesReprobados.length}</div>
          <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)' }}>Reprobados</div>
        </div>
      </div>

      {/* Planes entregados sin revisar — alertas */}
      {planesEntregados.length > 0 && (
        <div className="card" style={{ padding: 0, marginBottom: '20px', border: '1px solid rgba(255,120,73,0.3)' }}>
          <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
            <AlertCircle size={16} color="#ff7849" />
            <span style={{ fontWeight: '700', fontSize: '0.95rem', color: '#ff7849' }}>Planes entregados pendientes de revisión</span>
          </div>
          <div className="table-wrap">
            <table>
              <thead><tr><th>Plan</th><th>Materia</th><th>Estudiante</th><th>Entregado</th></tr></thead>
              <tbody>
                {planesEntregados.map(p => (
                  <tr key={p.id}>
                    <td style={{ fontWeight: '600' }}>{p.title}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{p.subjects?.name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{p.enrollments?.users?.full_name}</td>
                    <td style={{ color: '#ff7849', fontSize: '0.82rem' }}>{p.delivered_at ? new Date(p.delivered_at).toLocaleDateString() : '—'}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Todos los planes recientes */}
      <div className="card" style={{ padding: 0 }}>
        <div style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
          <span style={{ fontWeight: '700', fontSize: '0.95rem' }}>Todos los planes</span>
        </div>
        <div className="table-wrap">
          <table>
            <thead><tr><th>Plan</th><th>Materia</th><th>Estudiante</th><th>Estado</th><th>Revisado</th></tr></thead>
            <tbody>
              {plans.slice(0, 10).map(p => {
                const st = p.plan_statuses?.name
                const badgeMap = { 'Aprobado': 'badge-done', 'Reprobado': 'badge-late', 'Entregado': 'badge-process', 'Pendiente': 'badge-pending', 'En proceso': 'badge-process' }
                return (
                  <tr key={p.id}>
                    <td style={{ fontWeight: '600' }}>{p.title}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{p.subjects?.name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{p.enrollments?.users?.full_name}</td>
                    <td><span className={`badge ${badgeMap[st] || 'badge-pending'}`}>{st}</span></td>
                    <td style={{ fontSize: '0.82rem', color: p.reviewed_at ? '#22c55e' : 'var(--text-muted)' }}>
                      {p.reviewed_at ? '✅ ' + new Date(p.reviewed_at).toLocaleDateString() : '—'}
                    </td>
                  </tr>
                )
              })}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  )
}

export default function Dashboard() {
  const { userProfile } = useAuth()
  const role = userProfile?.roles?.name || 'Invitado'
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
          .select('*, plan_statuses(name), subjects(name), enrollments(users(full_name, id)), plan_followups(progress_percentage)')
          .order('id', { ascending: false })
          .limit(20),
      ])
      setStats({ plans: plansRes.count || 0, users: usersRes.count || 0, subjects: subjectsRes.count || 0, followups: followupsRes.count || 0 })
      setRecentPlans(recentRes.data || [])
      setLoading(false)
    }
    load()
  }, [])

  const aprobados = recentPlans.filter(p => p.plan_statuses?.name === 'Aprobado').length
  const reprobados = recentPlans.filter(p => p.plan_statuses?.name === 'Reprobado').length
  const entregados = recentPlans.filter(p => p.plan_statuses?.name === 'Entregado').length

  if (loading) return <Layout><div className="loading-spinner" /></Layout>

  return (
    <Layout>
      <div style={{ maxWidth: '1100px' }}>
        <div style={{ marginBottom: '28px' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--accent)', fontFamily: 'var(--font-head)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '6px' }}>Panel principal</div>
          <h1 style={{ fontSize: '2rem', fontWeight: '800' }}>Bienvenido, {userProfile?.full_name?.split(' ')[0]} 👋</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '4px' }}>Sistema de planes de mejoramiento académico — CUL 2026</p>
        </div>

        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(200px, 1fr))', gap: '16px', marginBottom: '28px' }}>
          <StatCard icon={ClipboardList} label="Total planes" value={stats.plans} color="#4f7cff" />
          <StatCard icon={Send} label="Entregados" value={entregados} color="#ff7849" sub={entregados > 0 ? 'Sin revisar' : undefined} />
          <StatCard icon={CheckCircle} label="Aprobados" value={aprobados} color="#22c55e" />
          <StatCard icon={XCircle} label="Reprobados" value={reprobados} color="#ff5050" />
          {(role === 'Administrador') && <StatCard icon={Users} label="Usuarios" value={stats.users} color="#00e5c0" />}
          {(role === 'Administrador') && <StatCard icon={BookOpen} label="Materias" value={stats.subjects} color="#a78bfa" />}
        </div>

        {role === 'Administrador' && <AdminPanel plans={recentPlans} />}

        {role !== 'Administrador' && (
          <div className="card" style={{ padding: 0 }}>
            <div style={{ padding: '18px 20px', borderBottom: '1px solid var(--border)', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <TrendingUp size={17} color="var(--accent)" />
              <h2 style={{ fontSize: '1rem', fontWeight: '700' }}>Planes recientes</h2>
            </div>
            {recentPlans.slice(0, 5).map(plan => {
              const progress = plan.plan_followups?.length > 0 ? plan.plan_followups[plan.plan_followups.length - 1]?.progress_percentage || 0 : 0
              const st = plan.plan_statuses?.name || 'Pendiente'
              const badgeMap = { 'Aprobado': 'badge-done', 'Reprobado': 'badge-late', 'Entregado': 'badge-process', 'Pendiente': 'badge-pending', 'En proceso': 'badge-process' }
              return (
                <div key={plan.id} style={{ padding: '14px 20px', borderBottom: '1px solid var(--border)' }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '6px' }}>
                    <span style={{ fontWeight: '600' }}>{plan.title}</span>
                    <span className={`badge ${badgeMap[st] || 'badge-pending'}`}>{st}</span>
                  </div>
                  <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)', marginBottom: '6px' }}>{plan.subjects?.name} · {plan.enrollments?.users?.full_name}</div>
                  <div className="progress-bar"><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
                </div>
              )
            })}
          </div>
        )}
      </div>
    </Layout>
  )
}
