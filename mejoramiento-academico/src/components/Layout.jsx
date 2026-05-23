import Sidebar from './Sidebar'

export default function Layout({ children }) {
  return (
    <div style={{ display: 'flex', minHeight: '100vh' }}>
      <Sidebar />
      <main style={{
        flex: 1,
        padding: '32px',
        overflow: 'auto',
        background: 'var(--bg)',
      }}>
        <div className="page-fade">
          {children}
        </div>
      </main>
    </div>
  )
}
