import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import { useAuth } from '../context/AuthContext'
import Layout from '../components/Layout'
import { Plus, X, Trash2, Activity, CheckCircle, XCircle, Clock, Send, MessageCircle } from 'lucide-react'

const statusBadge = {
  'Pendiente':  { cls: 'badge-pending',  icon: Clock },
  'En proceso': { cls: 'badge-process',  icon: Activity },
  'Entregado':  { cls: 'badge-process',  icon: Send },
  'Aprobado':   { cls: 'badge-done',     icon: CheckCircle },
  'Reprobado':  { cls: 'badge-late',     icon: XCircle },
  'Finalizado': { cls: 'badge-done',     icon: CheckCircle },
  'Atrasado':   { cls: 'badge-late',     icon: XCircle },
  'Cancelado':  { cls: 'badge-cancel',   icon: XCircle },
}

const labelStyle = {
  display: 'block', fontSize: '0.78rem', fontFamily: 'var(--font-head)',
  fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase',
  letterSpacing: '0.06em', marginBottom: '6px',
}

function PlanDetail({ plan, onClose, onUpdated, role, currentUser }) {
  const [activities, setActivities] = useState([])
  const [followups, setFollowups] = useState([])
  const [questions, setQuestions] = useState([])
  const [newActivity, setNewActivity] = useState({ title: '', description: '', due_date: '' })
  const [newFollowup, setNewFollowup] = useState({ comment: '', progress_percentage: 0 })
  const [newQuestion, setNewQuestion] = useState('')
  const [answerText, setAnswerText] = useState({})
  const [loading, setLoading] = useState(true)

  useEffect(() => { loadDetails() }, [plan.id])

  async function loadDetails() {
    const [actRes, folRes, qRes] = await Promise.all([
      supabase.from('plan_activities').select('*').eq('plan_id', plan.id).order('id'),
      supabase.from('plan_followups').select('*').eq('plan_id', plan.id).order('id'),
      supabase.from('plan_questions').select('*, users!plan_questions_student_user_id_fkey(full_name)').eq('plan_id', plan.id).order('id'),
    ])
    setActivities(actRes.data || [])
    setFollowups(folRes.data || [])
    setQuestions(qRes.data || [])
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
    loadDetails(); onUpdated()
  }

  async function entregarPlan() {
    const entregadoStatus = await supabase.from('plan_statuses').select('id').eq('name', 'Entregado').single()
    await supabase.from('improvement_plans').update({
      status_id: entregadoStatus.data.id,
      delivered_at: new Date().toISOString()
    }).eq('id', plan.id)
    onUpdated(); onClose()
  }

  async function revisarPlan(aprobado) {
    const statusName = aprobado ? 'Aprobado' : 'Reprobado'
    const statusRes = await supabase.from('plan_statuses').select('id').eq('name', statusName).single()
    await supabase.from('improvement_plans').update({
      status_id: statusRes.data.id,
      reviewed_at: new Date().toISOString(),
      review_notes: newFollowup.comment || (aprobado ? 'Plan aprobado' : 'Plan reprobado'),
    }).eq('id', plan.id)
    onUpdated(); onClose()
  }

  async function sendQuestion() {
    if (!newQuestion) return
    await supabase.from('plan_questions').insert({
      plan_id: plan.id,
      student_user_id: currentUser?.id,
      question: newQuestion,
    })
    setNewQuestion('')
    loadDetails()
  }

  async function answerQuestion(qId) {
    if (!answerText[qId]) return
    await supabase.from('plan_questions').update({
      answer: answerText[qId],
      answered_at: new Date().toISOString(),
    }).eq('id', qId)
    setAnswerText({ ...answerText, [qId]: '' })
    loadDetails()
  }

  const lastProgress = followups.length > 0 ? followups[followups.length - 1].progress_percentage : 0
  const st = plan.plan_statuses?.name || 'Pendiente'
  const isDocente = role === 'Docente' || role === 'Administrador'
  const isEstudiante = role === 'Estudiante'

  return (
    <div style={styles.overlay} onClick={e => e.target === e.currentTarget && onClose()}>
      <div style={styles.modal}>
        <div style={styles.modalHeader}>
          <div>
            <h2 style={{ fontSize: '1.2rem', fontWeight: '800' }}>{plan.title}</h2>
            <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem', marginTop: '2px' }}>{plan.description}</p>
            <div style={{ marginTop: '8px', display: 'flex', gap: '8px', alignItems: 'center' }}>
              <span className={`badge ${statusBadge[st]?.cls || 'badge-pending'}`}>{st}</span>
              {plan.delivered_at && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Entregado: {new Date(plan.delivered_at).toLocaleDateString()}</span>}
              {plan.reviewed_at && <span style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>Revisado: {new Date(plan.reviewed_at).toLocaleDateString()}</span>}
            </div>
          </div>
          <button onClick={onClose} style={{ background: 'none', color: 'var(--text-muted)', padding: '4px' }}><X size={20} /></button>
        </div>

        <div style={{ padding: '20px', overflowY: 'auto', maxHeight: 'calc(85vh - 100px)' }}>

          {/* Notas de revision si fue reprobado */}
          {st === 'Reprobado' && plan.review_notes && (
            <div style={{ background: 'rgba(255,80,80,0.08)', border: '1px solid rgba(255,80,80,0.2)', borderRadius: '10px', padding: '14px', marginBottom: '20px' }}>
              <div style={{ fontWeight: '700', color: '#ff5050', marginBottom: '4px', fontSize: '0.88rem' }}>⚠️ Motivo de reprobación</div>
              <div style={{ color: 'var(--text)', fontSize: '0.88rem' }}>{plan.review_notes}</div>
            </div>
          )}

          {st === 'Aprobado' && (
            <div style={{ background: 'rgba(34,197,94,0.08)', border: '1px solid rgba(34,197,94,0.2)', borderRadius: '10px', padding: '14px', marginBottom: '20px' }}>
              <div style={{ fontWeight: '700', color: '#22c55e', fontSize: '0.88rem' }}>✅ Plan aprobado — {plan.review_notes}</div>
            </div>
          )}

          {/* Progreso */}
          <div style={{ marginBottom: '20px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '6px' }}>
              <span style={{ fontSize: '0.85rem', fontWeight: '600' }}>Progreso general</span>
              <span style={{ color: 'var(--accent)', fontWeight: '700' }}>{lastProgress}%</span>
            </div>
            <div className="progress-bar" style={{ height: '10px' }}>
              <div className="progress-fill" style={{ width: `${lastProgress}%` }} />
            </div>
          </div>

          {/* Actividades */}
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: '700', marginBottom: '10px' }}>
              Actividades <span style={{ background: 'var(--border)', borderRadius: '20px', padding: '1px 8px', fontSize: '0.75rem' }}>{activities.length}</span>
            </h3>
            {activities.map(a => (
              <div key={a.id} style={styles.activityItem}>
                <div>
                  <div style={{ fontWeight: '600', fontSize: '0.88rem' }}>{a.title}</div>
                  <div style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>{a.description} · Entrega: {a.due_date}</div>
                </div>
                {isDocente && <button onClick={() => deleteActivity(a.id)} style={{ background: 'none', color: 'var(--text-dim)', cursor: 'pointer' }}><Trash2 size={13} /></button>}
              </div>
            ))}
            {isDocente && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr auto', gap: '8px', marginTop: '10px', alignItems: 'end' }}>
                <input placeholder="Título actividad" value={newActivity.title} onChange={e => setNewActivity({ ...newActivity, title: e.target.value })} />
                <input type="date" value={newActivity.due_date} onChange={e => setNewActivity({ ...newActivity, due_date: e.target.value })} />
                <button className="btn btn-primary" onClick={addActivity}><Plus size={16} /></button>
              </div>
            )}
          </div>

          {/* Seguimientos */}
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: '700', marginBottom: '10px' }}><Activity size={15} style={{ display: 'inline', marginRight: '6px' }} />Seguimientos</h3>
            {followups.map(f => (
              <div key={f.id} style={styles.followupItem}>
                <div style={{ fontSize: '0.88rem' }}>{f.comment}</div>
                <div style={{ fontSize: '0.78rem', color: 'var(--accent)', fontWeight: '700' }}>{f.progress_percentage}%</div>
              </div>
            ))}
            {isDocente && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 120px auto', gap: '8px', marginTop: '10px', alignItems: 'end' }}>
                <input placeholder="Comentario de seguimiento" value={newFollowup.comment} onChange={e => setNewFollowup({ ...newFollowup, comment: e.target.value })} />
                <input type="number" min="0" max="100" placeholder="%" value={newFollowup.progress_percentage} onChange={e => setNewFollowup({ ...newFollowup, progress_percentage: parseInt(e.target.value) || 0 })} />
                <button className="btn btn-success" onClick={addFollowup}><Plus size={16} /></button>
              </div>
            )}
          </div>

          {/* Preguntas estudiante -> docente */}
          <div style={{ marginBottom: '20px' }}>
            <h3 style={{ fontSize: '0.9rem', fontWeight: '700', marginBottom: '10px' }}><MessageCircle size={15} style={{ display: 'inline', marginRight: '6px' }} />Preguntas al docente</h3>
            {questions.length === 0 && <p style={{ color: 'var(--text-muted)', fontSize: '0.85rem' }}>No hay preguntas aún.</p>}
            {questions.map(q => (
              <div key={q.id} style={{ background: 'var(--bg)', borderRadius: '10px', padding: '12px', marginBottom: '10px', border: '1px solid var(--border)' }}>
                <div style={{ fontSize: '0.82rem', color: 'var(--text-muted)', marginBottom: '4px' }}>
                  {q.users?.full_name} preguntó:
                </div>
                <div style={{ fontWeight: '600', fontSize: '0.9rem', marginBottom: '8px' }}>{q.question}</div>
                {q.answer ? (
                  <div style={{ background: 'var(--accent-glow)', borderRadius: '8px', padding: '8px 12px' }}>
                    <div style={{ fontSize: '0.78rem', color: 'var(--accent)', fontWeight: '700', marginBottom: '2px' }}>Respuesta del docente:</div>
                    <div style={{ fontSize: '0.88rem' }}>{q.answer}</div>
                  </div>
                ) : (
                  isDocente ? (
                    <div style={{ display: 'flex', gap: '8px', marginTop: '8px' }}>
                      <input placeholder="Escribe tu respuesta..." value={answerText[q.id] || ''} onChange={e => setAnswerText({ ...answerText, [q.id]: e.target.value })} />
                      <button className="btn btn-primary" style={{ whiteSpace: 'nowrap' }} onClick={() => answerQuestion(q.id)}>Responder</button>
                    </div>
                  ) : <span style={{ fontSize: '0.78rem', color: 'var(--text-muted)' }}>Pendiente de respuesta...</span>
                )}
              </div>
            ))}
            {isEstudiante && (st === 'Reprobado' || st === 'Entregado' || st === 'En proceso') && (
              <div style={{ display: 'flex', gap: '8px', marginTop: '10px' }}>
                <input placeholder="¿Por qué me reprobaron? ¿Qué debo mejorar?" value={newQuestion} onChange={e => setNewQuestion(e.target.value)} />
                <button className="btn btn-primary" style={{ whiteSpace: 'nowrap' }} onClick={sendQuestion}><Send size={15} /></button>
              </div>
            )}
          </div>

          {/* Acciones */}
          <div style={{ display: 'flex', gap: '10px', flexWrap: 'wrap' }}>
            {isEstudiante && st === 'En proceso' && (
              <button className="btn btn-primary" onClick={entregarPlan}><Send size={15} /> Entregar plan</button>
            )}
            {isDocente && st === 'Entregado' && (
              <>
                <div style={{ flex: 1 }}>
                  <input placeholder="Notas de revisión (obligatorio si reprueba)..." value={newFollowup.comment} onChange={e => setNewFollowup({ ...newFollowup, comment: e.target.value })} />
                </div>
                <button className="btn btn-success" onClick={() => revisarPlan(true)}><CheckCircle size={15} /> Aprobar</button>
                <button className="btn btn-danger" onClick={() => revisarPlan(false)}><XCircle size={15} /> Reprobar</button>
              </>
            )}
          </div>
        </div>
      </div>
    </div>
  )
}

export default function Plans() {
  const { userProfile } = useAuth()
  const role = userProfile?.roles?.name || 'Invitado'
  const [plans, setPlans] = useState([])
  const [enrollments, setEnrollments] = useState([])
  const [subjects, setSubjects] = useState([])
  const [statuses, setStatuses] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [selectedPlan, setSelectedPlan] = useState(null)
  const [filterStatus, setFilterStatus] = useState('todos')
  const [form, setForm] = useState({ enrollment_id: '', subject_id: '', status_id: '', title: '', description: '' })

  useEffect(() => { loadAll() }, [])

  async function loadAll() {
    const [plansRes, enrollRes, subjRes, statRes] = await Promise.all([
      supabase.from('improvement_plans')
        .select('*, plan_statuses(name), subjects(name), enrollments(users(full_name, id)), plan_followups(progress_percentage)')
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
    if (!confirm('¿Eliminar este plan?')) return
    await supabase.from('plan_followups').delete().eq('plan_id', id)
    await supabase.from('plan_activities').delete().eq('plan_id', id)
    await supabase.from('plan_questions').delete().eq('plan_id', id)
    await supabase.from('improvement_plans').delete().eq('id', id)
    loadAll()
  }

  const filteredPlans = filterStatus === 'todos' ? plans : plans.filter(p => p.plan_statuses?.name === filterStatus)
  const canCreate = role === 'Docente' || role === 'Administrador'

  if (loading) return <Layout><div className="loading-spinner" /></Layout>

  return (
    <Layout>
      <div style={{ maxWidth: '1100px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '24px' }}>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--accent)', fontFamily: 'var(--font-head)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>Gestión</div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: '800' }}>Planes de Mejoramiento</h1>
          </div>
          {canCreate && (
            <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
              <Plus size={16} /> {showForm ? 'Cancelar' : 'Nuevo plan'}
            </button>
          )}
        </div>

        {/* Filtros por estado */}
        <div style={{ display: 'flex', gap: '6px', marginBottom: '20px', flexWrap: 'wrap' }}>
          {['todos', 'Pendiente', 'En proceso', 'Entregado', 'Aprobado', 'Reprobado'].map(s => (
            <button key={s} onClick={() => setFilterStatus(s)} style={{
              padding: '6px 14px', borderRadius: '20px', fontSize: '0.82rem', fontWeight: '600',
              background: filterStatus === s ? 'var(--accent)' : 'var(--bg-card)',
              color: filterStatus === s ? '#fff' : 'var(--text-muted)',
              border: `1px solid ${filterStatus === s ? 'var(--accent)' : 'var(--border)'}`,
              cursor: 'pointer', fontFamily: 'var(--font-head)',
            }}>
              {s === 'todos' ? 'Todos' : s}
              <span style={{ marginLeft: '6px', opacity: 0.7 }}>
                {s === 'todos' ? plans.length : plans.filter(p => p.plan_statuses?.name === s).length}
              </span>
            </button>
          ))}
        </div>

        {/* Formulario nuevo plan */}
        {showForm && canCreate && (
          <div className="card" style={{ marginBottom: '24px' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '1rem', fontWeight: '700' }}>Crear nuevo plan de mejoramiento</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
              <div><label style={labelStyle}>Título del plan</label><input placeholder="Ej: Mejorar SQL" value={form.title} onChange={e => setForm({ ...form, title: e.target.value })} /></div>
              <div>
                <label style={labelStyle}>Materia (Asignatura)</label>
                <select value={form.subject_id} onChange={e => setForm({ ...form, subject_id: e.target.value })}>
                  <option value="">Seleccionar materia...</option>
                  {subjects.map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Estudiante</label>
                <select value={form.enrollment_id} onChange={e => setForm({ ...form, enrollment_id: e.target.value })}>
                  <option value="">Seleccionar estudiante...</option>
                  {enrollments.map(e => <option key={e.id} value={e.id}>{e.users?.full_name} — {e.academic_programs?.name}</option>)}
                </select>
              </div>
              <div>
                <label style={labelStyle}>Estado inicial</label>
                <select value={form.status_id} onChange={e => setForm({ ...form, status_id: e.target.value })}>
                  <option value="">Seleccionar estado...</option>
                  {statuses.filter(s => ['Pendiente', 'En proceso'].includes(s.name)).map(s => <option key={s.id} value={s.id}>{s.name}</option>)}
                </select>
              </div>
              <div style={{ gridColumn: '1/-1' }}><label style={labelStyle}>Descripción</label><textarea rows={2} placeholder="Descripción del plan..." value={form.description} onChange={e => setForm({ ...form, description: e.target.value })} style={{ resize: 'vertical' }} /></div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
              <button className="btn btn-primary" onClick={createPlan}>Guardar plan</button>
            </div>
          </div>
        )}

        {/* Tabla de planes */}
        <div className="card" style={{ padding: 0 }}>
          {filteredPlans.length === 0 ? (
            <div style={{ padding: '48px', textAlign: 'center', color: 'var(--text-muted)' }}>No hay planes con ese estado</div>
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
                  {filteredPlans.map(plan => {
                    const progress = plan.plan_followups?.length > 0 ? plan.plan_followups[plan.plan_followups.length - 1]?.progress_percentage || 0 : 0
                    const st = plan.plan_statuses?.name || 'Pendiente'
                    const stInfo = statusBadge[st] || statusBadge['Pendiente']
                    return (
                      <tr key={plan.id}>
                        <td>
                          <div style={{ fontWeight: '600' }}>{plan.title}</div>
                          <div style={{ fontSize: '0.75rem', color: 'var(--text-muted)' }}>{plan.description}</div>
                        </td>
                        <td style={{ color: 'var(--text-muted)' }}>{plan.subjects?.name}</td>
                        <td style={{ color: 'var(--text-muted)' }}>{plan.enrollments?.users?.full_name}</td>
                        <td><span className={`badge ${stInfo.cls}`}>{st}</span></td>
                        <td style={{ minWidth: '120px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                            <div className="progress-bar" style={{ flex: 1 }}><div className="progress-fill" style={{ width: `${progress}%` }} /></div>
                            <span style={{ fontSize: '0.78rem', color: 'var(--accent)', width: '32px', textAlign: 'right' }}>{progress}%</span>
                          </div>
                        </td>
                        <td>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button className="btn btn-ghost" style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => setSelectedPlan(plan)}>Ver</button>
                            {(role === 'Administrador') && <button className="btn btn-danger" style={{ padding: '5px 10px' }} onClick={() => deletePlan(plan.id)}><Trash2 size={13} /></button>}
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
          role={role}
          currentUser={userProfile}
        />
      )}
    </Layout>
  )
}

const styles = {
  overlay: { position: 'fixed', inset: 0, background: 'rgba(0,0,0,0.7)', display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000, backdropFilter: 'blur(4px)' },
  modal: { background: 'var(--bg-card)', border: '1px solid var(--border)', borderRadius: '16px', width: '90%', maxWidth: '750px', maxHeight: '90vh', overflow: 'hidden', boxShadow: '0 32px 80px rgba(0,0,0,0.6)' },
  modalHeader: { display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start', padding: '20px', borderBottom: '1px solid var(--border)' },
  activityItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--bg)', borderRadius: '8px', marginBottom: '6px' },
  followupItem: { display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '8px 12px', background: 'var(--bg)', borderRadius: '8px', marginBottom: '6px' },
}
