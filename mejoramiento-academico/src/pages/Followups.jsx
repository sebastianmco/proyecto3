import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import Layout from '../components/Layout'
import { Activity } from 'lucide-react'

export default function Followups() {
  const [followups, setFollowups] = useState([])
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    async function load() {
      const { data } = await supabase
        .from('plan_followups')
        .select('*, improvement_plans(title, subjects(name))')
        .order('id', { ascending: false })
      setFollowups(data || [])
      setLoading(false)
    }
    load()
  }, [])

  if (loading) return <Layout><div className="loading-spinner" /></Layout>

  return (
    <Layout>
      <div style={{ maxWidth: '900px' }}>
        <div style={{ marginBottom: '28px' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--accent)', fontFamily: 'var(--font-head)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>Histórico</div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: '800' }}>Seguimientos</h1>
          <p style={{ color: 'var(--text-muted)', marginTop: '4px' }}>Historial de todos los seguimientos registrados</p>
        </div>

        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>#</th>
                  <th>Plan</th>
                  <th>Materia</th>
                  <th>Comentario</th>
                  <th>Progreso</th>
                </tr>
              </thead>
              <tbody>
                {followups.map(f => (
                  <tr key={f.id}>
                    <td style={{ color: 'var(--text-dim)', width: '40px' }}>{f.id}</td>
                    <td style={{ fontWeight: '600' }}>{f.improvement_plans?.title}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{f.improvement_plans?.subjects?.name}</td>
                    <td style={{ color: 'var(--text-muted)' }}>{f.comment}</td>
                    <td style={{ minWidth: '140px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                        <div className="progress-bar" style={{ flex: 1 }}>
                          <div className="progress-fill" style={{ width: `${f.progress_percentage}%` }} />
                        </div>
                        <span style={{ fontSize: '0.78rem', fontWeight: '700', color: f.progress_percentage === 100 ? 'var(--success)' : 'var(--accent)', width: '36px', textAlign: 'right' }}>
                          {f.progress_percentage}%
                        </span>
                      </div>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  )
}
