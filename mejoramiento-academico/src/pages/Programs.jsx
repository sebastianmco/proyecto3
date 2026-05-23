import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import Layout from '../components/Layout'
import { Plus, Trash2, GraduationCap, BookOpen } from 'lucide-react'

const labelStyle = {
  display: 'block', fontSize: '0.78rem', fontFamily: 'var(--font-head)',
  fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase',
  letterSpacing: '0.06em', marginBottom: '6px',
}

export default function Programs() {
  const [programs, setPrograms] = useState([])
  const [subjects, setSubjects] = useState([])
  const [loading, setLoading] = useState(true)
  const [tab, setTab] = useState('programs')
  const [formP, setFormP] = useState({ name: '', description: '' })
  const [formS, setFormS] = useState({ name: '', credits: '', academic_programs_id: '' })
  const [showFormP, setShowFormP] = useState(false)
  const [showFormS, setShowFormS] = useState(false)

  useEffect(() => { loadAll() }, [])

  async function loadAll() {
    const [pRes, sRes] = await Promise.all([
      supabase.from('academic_programs').select('*').order('id'),
      supabase.from('subjects').select('*, academic_programs(name)').order('id'),
    ])
    setPrograms(pRes.data || [])
    setSubjects(sRes.data || [])
    setLoading(false)
  }

  async function createProgram() {
    if (!formP.name) return
    await supabase.from('academic_programs').insert(formP)
    setFormP({ name: '', description: '' })
    setShowFormP(false)
    loadAll()
  }

  async function createSubject() {
    if (!formS.name || !formS.academic_programs_id) return
    await supabase.from('subjects').insert({ ...formS, credits: parseInt(formS.credits) || 3 })
    setFormS({ name: '', credits: '', academic_programs_id: '' })
    setShowFormS(false)
    loadAll()
  }

  async function deleteProgram(id) {
    if (!confirm('¿Eliminar este programa?')) return
    await supabase.from('academic_programs').delete().eq('id', id)
    loadAll()
  }

  async function deleteSubject(id) {
    await supabase.from('subjects').delete().eq('id', id)
    loadAll()
  }

  if (loading) return <Layout><div className="loading-spinner" /></Layout>

  return (
    <Layout>
      <div style={{ maxWidth: '900px' }}>
        <div style={{ marginBottom: '28px' }}>
          <div style={{ fontSize: '0.8rem', color: 'var(--accent)', fontFamily: 'var(--font-head)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>Académico</div>
          <h1 style={{ fontSize: '1.8rem', fontWeight: '800' }}>Programas y Materias</h1>
        </div>

        {/* Tabs */}
        <div style={{ display: 'flex', gap: '4px', background: 'var(--bg-card)', borderRadius: '10px', padding: '4px', border: '1px solid var(--border)', marginBottom: '24px', width: 'fit-content' }}>
          {[{ id: 'programs', label: 'Programas', icon: GraduationCap }, { id: 'subjects', label: 'Materias', icon: BookOpen }].map(t => (
            <button key={t.id} onClick={() => setTab(t.id)} style={{
              display: 'flex', alignItems: 'center', gap: '6px',
              padding: '8px 18px', borderRadius: '7px', fontSize: '0.88rem', fontWeight: '600',
              background: tab === t.id ? 'var(--accent)' : 'transparent',
              color: tab === t.id ? '#fff' : 'var(--text-muted)',
              transition: 'all 0.2s', fontFamily: 'var(--font-head)',
            }}>
              <t.icon size={15} /> {t.label}
            </button>
          ))}
        </div>

        {tab === 'programs' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
              <button className="btn btn-primary" onClick={() => setShowFormP(!showFormP)}>
                <Plus size={16} /> Nuevo programa
              </button>
            </div>
            {showFormP && (
              <div className="card" style={{ marginBottom: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '14px' }}>
                  <div><label style={labelStyle}>Nombre</label><input placeholder="Ej: Ingeniería de Sistemas" value={formP.name} onChange={e => setFormP({ ...formP, name: e.target.value })} /></div>
                  <div><label style={labelStyle}>Descripción</label><input placeholder="Descripción del programa" value={formP.description} onChange={e => setFormP({ ...formP, description: e.target.value })} /></div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px' }}>
                  <button className="btn btn-primary" onClick={createProgram}>Guardar</button>
                </div>
              </div>
            )}
            <div className="card" style={{ padding: 0 }}>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>#</th><th>Nombre</th><th>Descripción</th><th>Acciones</th></tr></thead>
                  <tbody>
                    {programs.map(p => (
                      <tr key={p.id}>
                        <td style={{ color: 'var(--text-dim)', width: '40px' }}>{p.id}</td>
                        <td style={{ fontWeight: '600' }}>{p.name}</td>
                        <td style={{ color: 'var(--text-muted)' }}>{p.description}</td>
                        <td><button className="btn btn-danger" style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => deleteProgram(p.id)}><Trash2 size={13} /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}

        {tab === 'subjects' && (
          <>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginBottom: '16px' }}>
              <button className="btn btn-primary" onClick={() => setShowFormS(!showFormS)}>
                <Plus size={16} /> Nueva materia
              </button>
            </div>
            {showFormS && (
              <div className="card" style={{ marginBottom: '16px' }}>
                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
                  <div><label style={labelStyle}>Nombre</label><input placeholder="Base de Datos" value={formS.name} onChange={e => setFormS({ ...formS, name: e.target.value })} /></div>
                  <div><label style={labelStyle}>Créditos</label><input type="number" placeholder="3" value={formS.credits} onChange={e => setFormS({ ...formS, credits: e.target.value })} /></div>
                  <div>
                    <label style={labelStyle}>Programa académico</label>
                    <select value={formS.academic_programs_id} onChange={e => setFormS({ ...formS, academic_programs_id: e.target.value })}>
                      <option value="">Seleccionar...</option>
                      {programs.map(p => <option key={p.id} value={p.id}>{p.name}</option>)}
                    </select>
                  </div>
                </div>
                <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '14px' }}>
                  <button className="btn btn-primary" onClick={createSubject}>Guardar</button>
                </div>
              </div>
            )}
            <div className="card" style={{ padding: 0 }}>
              <div className="table-wrap">
                <table>
                  <thead><tr><th>#</th><th>Materia</th><th>Créditos</th><th>Programa</th><th>Acciones</th></tr></thead>
                  <tbody>
                    {subjects.map(s => (
                      <tr key={s.id}>
                        <td style={{ color: 'var(--text-dim)', width: '40px' }}>{s.id}</td>
                        <td style={{ fontWeight: '600' }}>{s.name}</td>
                        <td><span style={{ background: 'var(--accent-glow)', color: 'var(--accent)', padding: '2px 10px', borderRadius: '20px', fontSize: '0.8rem', fontWeight: '600' }}>{s.credits}</span></td>
                        <td style={{ color: 'var(--text-muted)' }}>{s.academic_programs?.name}</td>
                        <td><button className="btn btn-danger" style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => deleteSubject(s.id)}><Trash2 size={13} /></button></td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          </>
        )}
      </div>
    </Layout>
  )
}
