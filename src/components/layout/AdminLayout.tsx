import { useState } from 'react'
import { NavLink, Outlet, useNavigate } from 'react-router-dom'
import { useAuthStore } from '../../store/auth.store'
import { useLogout } from '../../features/auth/hooks/useAuth'
import { cn } from '../../utils/cn'

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: '▣', end: true },
  { to: '/admin/pedidos', label: 'Pedidos', icon: '◈' },
  { to: '/admin/produtos', label: 'Produtos', icon: '◉' },
  { to: '/admin/dropshipping', label: 'Dropshipping', icon: '◑' },
  { to: '/admin/ads', label: 'ADS / Métricas', icon: '◎' },
  { to: '/admin/config', label: 'Configurações', icon: '◌' },
]

function Sidebar({ collapsed }: { collapsed: boolean }) {
  return (
    <aside
      className={cn(
        'fixed left-0 top-0 h-full bg-dark text-white flex flex-col transition-all duration-200 z-40',
        collapsed ? 'w-16' : 'w-56',
      )}
    >
      {/* Logo */}
      <div className="h-16 flex items-center justify-center border-b border-white/10 px-4">
        {collapsed ? (
          <span className="font-heading font-black text-lg">L</span>
        ) : (
          <span className="font-heading font-black text-xl tracking-widest">LUXE.</span>
        )}
      </div>

      {/* Nav */}
      <nav className="flex-1 py-4 overflow-y-auto">
        {NAV_ITEMS.map((item) => (
          <NavLink
            key={item.to}
            to={item.to}
            end={item.end}
            className={({ isActive }) =>
              cn(
                'flex items-center gap-3 px-4 py-3 text-sm font-body transition-colors',
                isActive
                  ? 'bg-white/10 text-white font-semibold'
                  : 'text-white/60 hover:bg-white/5 hover:text-white',
              )
            }
          >
            <span className="text-base flex-shrink-0">{item.icon}</span>
            {!collapsed && <span>{item.label}</span>}
          </NavLink>
        ))}
      </nav>

      {/* Back to store */}
      {!collapsed && (
        <div className="border-t border-white/10 p-4">
          <NavLink
            to="/"
            className="text-xs text-white/40 hover:text-white/70 transition-colors"
          >
            ← Ver loja
          </NavLink>
        </div>
      )}
    </aside>
  )
}

export function AdminLayout() {
  const [collapsed, setCollapsed] = useState(false)
  const user = useAuthStore((s) => s.user)
  const navigate = useNavigate()
  const logoutMutation = useLogout()

  function handleLogout() {
    logoutMutation.mutate(undefined, {
      onSettled: () => navigate('/', { replace: true }),
    })
  }

  const sideWidth = collapsed ? 64 : 224

  return (
    <div className="min-h-screen bg-[#f9f8f6]">
      <Sidebar collapsed={collapsed} />

      {/* Main content */}
      <div
        style={{ marginLeft: sideWidth }}
        className="flex flex-col min-h-screen transition-all duration-200"
      >
        {/* Topbar */}
        <header className="h-16 bg-white border-b border-slate-200 flex items-center justify-between px-6 sticky top-0 z-30">
          <button
            onClick={() => setCollapsed(!collapsed)}
            className="text-slate-400 hover:text-dark transition-colors"
            aria-label="Toggle sidebar"
          >
            {collapsed ? '→' : '←'}
          </button>

          <div className="flex items-center gap-4">
            <span className="text-sm text-slate-500 font-body hidden sm:block">
              {user?.email}
            </span>
            <button
              onClick={handleLogout}
              className="text-sm font-heading font-semibold text-slate-500 hover:text-dark transition-colors"
            >
              Sair
            </button>
          </div>
        </header>

        {/* Page content */}
        <main className="flex-1 p-6 md:p-8">
          <Outlet />
        </main>
      </div>
    </div>
  )
}
