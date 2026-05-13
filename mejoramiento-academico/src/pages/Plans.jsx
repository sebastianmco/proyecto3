import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import Layout from '../components/Layout'
import { Plus, X, ChevronDown, ChevronUp, Activity, Trash2 } from 'lucide-react'

const statusBadge = {
  'Pendiente': 'badge-pending',
  'En proceso': 'badge-process',
  'Finalizado': 'badge-done',
  'Atrasado': 'badge-late',
  'Cancelado': 'badge-cancel',
}

function PlanDetail({ plan, onClose, onUpdated }) {
  const [activities, setActivities] = useState([])
  const [followups, setFollowups] = useState([])
  const [newActivity, setNewActivity] = useState({ title: '', description: '', due_date: '' })
  const [newFollowup, setNewFollowup] = useState({ comment: '', progress_percentage: 0 })
  const [loading, setLoading] = useState(true)

  useEffect(() => {
    loadDetails()
  }, [plan.id])

  async function loadDetails() {
    const [actRes, folRes] = await Promise.all([
      supabase.from('plan_activities').select('*').eq('plan_id', plan.id).order('id'),
      supabase.from('plan_followups').select('*').eq('plan_id', plan.id).order('id'),
    ])
    setActivities(actRes.data || [])
    setFollowups(folRes.data || [])
    setLoading(false)
  }

  async function addActivity() {
    if (!newActivity.title) return
    await supabase.from('plan_activities').insert({ ...newActivity, plan_id: plan.id })
    setNewActivity({ title: '', description: '', due_date: '' })
    loadDetails()
  }

  async function deleteActivity(id) {
    await supabase.from('plan_activities').delete().eq('id', id)
    loadDetails()
  }

  async function addFollowup() {
    if (!newFollowup.comment) return
    await supabase.from('plan_followups').insert({ ...newFollowup, plan_id: plan.id })
    setNewFollowup({ comment: '', progress_percentage: 0 })
    loadDetails()
    onUpdated()
  }

  const lastProgress = followups.length > 0 ? followups[followups.length - 1].progress_percentage : 0

  return (
    <div style={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal}>
        <div style={styles.modalHeader}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: '800' }}>{plan.title}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '2px' }}>{plan.description}</p>
          </div>
          <button onClick={onClose} style={{ background: 'none', color: 'var(--text-muted)', padding: '4px' }}>
            <X size={20} />
          </button>
        </div>

        <div style={{ padding: '20px', overflowY: 'auto', maxHeight: 'calc(80vh - 80px)' }}>
          {/* Progress */}
          <div style={{ marginBottom: '24px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>Progreso general</span>
              <span style={{ color: 'var(--accent)', fontWeight: '700' }}>{lastProgress}%</span>
            </div>
            <div className="progress-bar" style={{ height: '10px' }}>
              <div className="progress-fill" style={{ width: `${lastProgress}%` }} />
            </div>
          </div>

          {/* Activities */}
          <div style={{ marginBottom: '24px' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: '700', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              Actividades <span style={{ background: 'var(--border)', borderRadius: '20px', padding: '1px 8px', fontSize: '0.75rem' }}>{activities.length}</span>
            </h3>
            {loading ? <div style={{ color: 'var(--text-muted)' }}>Cargando...</div> : (
              <>
                {activities.map(a => (
                  <div key={a.id} style={styles.activityItem}>
                    <div>
                      <div style={{ fontWeight: '600', fontSize: '0.88rem' }}>{a.title}</div>
                      <div style={{ fontSize: '0.8rem', color: 'var(--text-muted)' }}>{a.description} · Entrega: {a.due_date}</div>
                    </div>
                    <button onClick={() => deleteActivity(a.id)} style={{ background: 'none', color: 'var(--text-dim)', cursor: 'pointer' }}>
                      <Trash2 size={14} />
                    </button>
                  </div>
                ))}
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '8px', marginTop: '12px', alignItems: 'end' }}>
                  <input placeholder="Título actividad" value={newActivity.title} onChange={e => setNewActivity({ ...newActivity, title: e.target.value })} />
                  <input type="date" value={newActivity.due_date} onChange={e => setNewActivity({ ...newActivity, due_date: e.target.value })} />
                  <button className="btn btn-primary" onClick={addActivity}><Plus size={16} /></button>
                </div>
              </>
            )}
          </div>

          {/* Followups */}
          <div>
            <h3 style={{ fontSize: '0.9rem', fontWeight: '700', marginBottom: '12px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <Activity size={15} /> Seguimientos
            </h3>
            {followups.map(f => (
              <div key={f.id} style={styles.followupItem}>
                <div style={{ fontSize: '0.88rem' }}>{f.comment}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--accent)', fontWeight: '700' }}>{f.progress_percentage}%</div>
              </div>
            ))}
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px auto', gap: '8px', marginTop: '12px', alignItems: 'end' }}>
              <input placeholder="Comentario de seguimiento" value={newFollowup.comment} onChange={e => setNewFollowup({ ...newFollowup, comment: e.target.value })} />
              <input type="number" min="0" max="100" placeholder="%" value={newFollowup.progress_percentage} onChange={e => setNewFollowup({ ...newFollowup, progress_percentage: parseInt(e.target.value) || 0 })} />
              <button className="btn btn-success" onClick={addFollowup}><Plus size={16} /></button>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Plans() {
  const [plans, setPlans] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [subjects, setSubjects] = useState([])
  const [statuses, setStatuses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [form, setForm] = useState({ enrollment_id: '', subject_id: '', status_id: '', title: '', description: '' })

  useEffect(() => { loadAll() }, [])

  async function loadAll() {
    const [plansRes, enrollRes, subjRes, statRes] = await Promise.all([
      supabase.from('improvement_plans')
        .select('*, plan_statuses(name), subjects(name), enrollments(users(full_name)), plan_followups(progress_percentage)')
        .order('id', { ascending: false }),
      supabase.from('enrollments').select('id, users(full_name), academic_programs(name)'),
      supabase.from('subjects').select('id, name'),
      supabase.from('plan_statuses').select('id, name'),
    ])
    setPlans(plansRes.data || [])
    setEnrollments(enrollRes.data || [])
    setSubjects(subjRes.data || [])
    setStatuses(statRes.data || [])
    setLoading(false)
  }

  async function createPlan() {
    if (!form.title || !form.enrollment_id || !form.subject_id || !form.status_id) return
    await supabase.from('improvement_plans').insert(form)
    setForm({ enrollment_id: '', subject_id: '', status_id: '', title: '', description: '' })
    setShowForm(false)
    loadAll()
  }

  async function deletePlan(id) {
    if (!confirm('¿Eliminar este plan y todos sus datos?')) return
    await supabase.from('plan_followups').delete().eq('plan_id', id)
    await supabase.from('plan_activities').delete().eq('plan_id', id)
    await supabase.from('improvement_plans').delete().eq('id', id)
    loadAll()
  }

  if (loading) return <Layout><div className="loading-spinner" /></Layout>

  return (
    <Layout>
      <div style={{ maxWidth: '1000px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '28px' }}>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--accent)', fontFamily: 'var(--font-head)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>Gestión</div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: '800' }}>Planes de Mejoramiento</h1>
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? <ChevronUp size={16} /> : <Plus size={16} />}
            {showForm ? 'Cancelar' : 'Nuevo plan'}
          </button>
        </div>

        {showForm && (
          <div className="card" style={{ marginBottom: '24px' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '1rem', fontWeight: '700' }}>Crear nuevo plan</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div>
                <label style={labelStyle}>Título</label>
                <input placeholder="Ej: Mejorar SQL" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} />
              </div>
              <div>
                <label style={labelStyle}>Materia</label>
                <select value={form.subject_id} onChange={e => setForm({ ...form, subject_id: e.target.value })}>
                  <option value="">Seleccionar...</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Estudiante (Enrollment)</label>
                <select value={form.enrollment_id} onChange={e => setForm({ ...form, enrollment_id: e.target.value })}>
                  <option value="">Seleccionar...</option>
                  {enrollments.map(e => (
                    <option key={e.id} value={e.id}>
                      {e.users?.full_name} — {e.academic_programs?.name}
                    </option>
                  ))}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Estado</label>
                <select value={form.status_id} onChange={e => setForm({ ...form, status_id: e.target.value })}>
                  <option value="">Seleccionar...</option>
                  {statuses.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div style={{ gridColumn: '1/-1' }}>
                <label style={labelStyle}>Descripción</label>
                <textarea rows={2} placeholder="Descripción del plan..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ resize: 'vertical' }} />
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
              <button className="btn btn-primary" onClick={createPlan}>Guardar plan</button>
            </div>
          </div>
        )}

        <div className="card" style={{ padding: 0 }}>
          {plans.length === 0 ? (
            <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>No hay planes registrados</div>
          ) : (
            <div className="table-wrap">
              <table>
                <thead>
                  <tr>
                    <th>Plan</th>
                    <th>Materia</th>
                    <th>Estudiante</th>
                    <th>Estado</th>
                    <th>Progreso</th>
                    <th>Acciones</th>
                  </tr>
                </thead>
                <tbody>
                  {plans.map(plan => {
                    const progress = plan.plan_followups?.length > 0
                      ? plan.plan_followups[plan.plan_followups.length - 1]?.progress_percentage || 0
                      : 0
                    const st = plan.plan_statuses?.name || 'Pendiente'
                    return (
                      <tr key={plan.id}>
                        <td>
                          <div style={{ fontWeight: '600' }}>{plan.title}</div>
                          <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{plan.description}</div>
                        </td>
                        <td style={{ color: 'var(--text-muted)' }}>{plan.subjects?.name}</td>
                        <td style={{ color: 'var(--text-muted)' }}>{plan.enrollments?.users?.full_name}</td>
                        <td><span className={`badge ${statusBadge[st] || 'badge-pending'}`}>{st}</span></td>
                        <td style={{ minWidth: '120px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div className="progress-bar" style={{ flex: 1 }}>
                              <div className="progress-fill" style={{ width: `${progress}%` }} />
                            </div>
                            <span style={{ fontSize: '0.78rem', color: 'var(--accent)', width: '32px', textAlign: 'right' }}>{progress}%</span>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button className="btn btn-ghost" style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => setSelectedPlan(plan)}>
                              Ver
                            </button>
                            <button className="btn btn-danger" style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => deletePlan(plan.id)}>
                              <Trash2 size={13} />
                            </button>
                          </div>
                        </td>
                      </tr>
                    )
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      </div>

      {selectedPlan && (
        <PlanDetail
          plan={selectedPlan}
          onClose={() => setSelectedPlan(null)}
          onUpdated={loadAll}
        />
      )}
    </Layout>
  )
}

const labelStyle = {
  display: 'block', fontSize: '0.78rem', fontFamily: 'var(--font-head)',
  fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase',
  letterSpacing: '0.06em', marginBottom: '6px',
}

const styles = {
  overlay: {
    position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)',
    display: 'flex', alignItems: 'center', justifyContent: 'center',
    zIndex: 1000, backdropFilter: 'blur(4px)',
  },
  modal: {
    background: 'var(--bg-card)', border: '1px solid var(--border)',
    borderRadius: '16px', width: '90%', maxWidth: '700px',
    maxHeight: '85vh', overflow: 'hidden',
    boxShadow: '0 32px 80px rgba(0,0,0,0.6)',
  },
  modalHeader: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
    padding: '20px', borderBottom: '1px solid var(--border)',
  },
  activityItem: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '8px 12px', background: 'var(--bg)', borderRadius: '8px', marginBottom: '6px',
  },
  followupItem: {
    display: 'flex', justifyContent: 'space-between', alignItems: 'center',
    padding: '8px 12px', background: 'var(--bg)', borderRadius: '8px', marginBottom: '6px',
  },
}
