import { useEffect, useState } from 'react'
import { supabase } from '../lib/supabase'
import Layout from '../components/Layout'
import { Plus, Trash2, ChevronUp } from 'lucide-react'

const labelStyle = {
  display: 'block', fontSize: '0.78rem', fontFamily: 'var(--font-head)',
  fontWeight: '600', color: 'var(--text-muted)', textTransform: 'uppercase',
  letterSpacing: '0.06em', marginBottom: '6px',
}

const roleColors = {
  Administrador: '#ff7849', Docente: '#4f7cff',
  Coordinador: '#00e5c0', Estudiante: '#a78bfa', Invitado: '#6b7a9e',
}

export default function UsersPage() {
  const [users, setUsers] = useState([])
  const [roles, setRoles] = useState([])
  const [loading, setLoading] = useState(true)
  const [showForm, setShowForm] = useState(false)
  const [form, setForm] = useState({ role_id: '', full_name: '', email: '' })

  useEffect(() => { loadAll() }, [])

  async function loadAll() {
    const [uRes, rRes] = await Promise.all([
      supabase.from('users').select('*, roles(name)').order('id'),
      supabase.from('roles').select('*'),
    ])
    setUsers(uRes.data || [])
    setRoles(rRes.data || [])
    setLoading(false)
  }

  async function createUser() {
    if (!form.full_name || !form.email || !form.role_id) return
    await supabase.from('users').insert(form)
    setForm({ role_id: '', full_name: '', email: '' })
    setShowForm(false)
    loadAll()
  }

  async function deleteUser(id) {
    if (!confirm('¿Eliminar este usuario?')) return
    await supabase.from('users').delete().eq('id', id)
    loadAll()
  }

  if (loading) return <Layout><div className="loading-spinner" /></Layout>

  return (
    <Layout>
      <div style={{ maxWidth: '900px' }}>
        <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'flex-end', marginBottom: '28px' }}>
          <div>
            <div style={{ fontSize: '0.8rem', color: 'var(--accent)', fontFamily: 'var(--font-head)', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.1em', marginBottom: '4px' }}>Gestión</div>
            <h1 style={{ fontSize: '1.8rem', fontWeight: '800' }}>Usuarios</h1>
          </div>
          <button className="btn btn-primary" onClick={() => setShowForm(!showForm)}>
            {showForm ? <ChevronUp size={16} /> : <Plus size={16} />}
            {showForm ? 'Cancelar' : 'Nuevo usuario'}
          </button>
        </div>

        {showForm && (
          <div className="card" style={{ marginBottom: '24px' }}>
            <h3 style={{ marginBottom: '16px', fontSize: '1rem', fontWeight: '700' }}>Registrar usuario</h3>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '14px' }}>
              <div>
                <label style={labelStyle}>Nombre completo</label>
                <input placeholder="Carlos Pérez" value={form.full_name} onChange={e => setForm({ ...form, full_name: e.target.value })} />
              </div>
              <div>
                <label style={labelStyle}>Correo</label>
                <input type="email" placeholder="correo@ejemplo.com" value={form.email} onChange={e => setForm({ ...form, email: e.target.value })} />
              </div>
              <div>
                <label style={labelStyle}>Rol</label>
                <select value={form.role_id} onChange={e => setForm({ ...form, role_id: e.target.value })}>
                  <option value="">Seleccionar...</option>
                  {roles.map(r => <option key={r.id} value={r.id}>{r.name}</option>)}
                </select>
              </div>
            </div>
            <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '16px' }}>
              <button className="btn btn-primary" onClick={createUser}>Guardar usuario</button>
            </div>
          </div>
        )}

        <div className="card" style={{ padding: 0 }}>
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>Nombre</th>
                  <th>Correo</th>
                  <th>Rol</th>
                  <th>Estado</th>
                  <th>Acciones</th>
                </tr>
              </thead>
              <tbody>
                {users.map(u => {
                  const roleName = u.roles?.name || 'Sin rol'
                  const color = roleColors[roleName] || '#6b7a9e'
                  return (
                    <tr key={u.id}>
                      <td>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                          <div style={{
                            width: '32px', height: '32px', borderRadius: '50%',
                            background: `linear-gradient(135deg, ${color}, #4f7cff)`,
                            display: 'flex', alignItems: 'center', justifyContent: 'center',
                            fontWeight: '700', fontSize: '0.8rem', flexShrink: 0,
                          }}>
                            {u.full_name?.charAt(0)}
                          </div>
                          <span style={{ fontWeight: '600' }}>{u.full_name}</span>
                        </div>
                      </td>
                      <td style={{ color: 'var(--text-muted)' }}>{u.email}</td>
                      <td>
                        <span style={{
                          fontSize: '0.75rem', fontFamily: 'var(--font-head)', fontWeight: '600',
                          padding: '3px 10px', borderRadius: '20px',
                          background: `${color}15`, color, border: `1px solid ${color}30`,
                        }}>
                          {roleName}
                        </span>
                      </td>
                      <td>
                        <span style={{
                          fontSize: '0.75rem', padding: '3px 10px', borderRadius: '20px',
                          background: u.active ? 'rgba(34,197,94,0.1)' : 'rgba(255,80,80,0.1)',
                          color: u.active ? '#22c55e' : '#ff5050',
                        }}>
                          {u.active ? 'Activo' : 'Inactivo'}
                        </span>
                      </td>
                      <td>
                        <button className="btn btn-danger" style={{ padding: '5px 10px', fontSize: '0.8rem' }} onClick={() => deleteUser(u.id)}>
                          <Trash2 size={13} />
                        </button>
                      </td>
                    </tr>
                  )
                })}
              </tbody>
            </table>
          </div>
        </div>
      </div>
    </Layout>
  )
}
