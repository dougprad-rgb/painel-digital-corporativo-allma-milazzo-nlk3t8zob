import React, { useState } from 'react'
import { Outlet, NavLink, useNavigate, Link } from 'react-router-dom'
import {
  LayoutDashboard,
  Newspaper,
  Cake,
  Megaphone,
  ShieldAlert,
  Settings,
  History,
  LogOut,
  Tv,
  Menu,
  X,
  User,
  Building2,
} from 'lucide-react'
import { useAuth } from '@/hooks/use-auth'
import { Button } from '@/components/ui/button'

const NAV_ITEMS = [
  { to: '/admin', label: 'Dashboard', icon: LayoutDashboard, end: true },
  { to: '/admin/noticias', label: 'Notícias', icon: Newspaper },
  { to: '/admin/aniversariantes', label: 'Aniversariantes', icon: Cake },
  { to: '/admin/comunicados', label: 'Comunicados', icon: Megaphone },
  { to: '/admin/campanhas', label: 'Campanhas', icon: ShieldAlert },
  { to: '/admin/configuracoes', label: 'Configurações', icon: Settings },
  { to: '/admin/auditoria', label: 'Auditoria & Logs', icon: History },
]

export default function AdminLayout() {
  const { user, logout } = useAuth()
  const navigate = useNavigate()
  const [mobileMenuOpen, setMobileMenuOpen] = useState(false)

  const handleLogout = () => {
    logout()
    navigate('/admin/login')
  }

  return (
    <div className="min-h-dvh flex flex-col md:flex-row bg-slate-950 text-slate-100 font-sans">
      {/* Sidebar Desktop */}
      <aside className="hidden md:flex md:w-64 flex-col bg-slate-900 border-r border-slate-800 shrink-0">
        {/* Brand */}
        <div className="h-16 px-5 flex items-center justify-between border-b border-slate-800">
          <Link to="/admin" className="flex items-center gap-2.5">
            <div className="w-8 h-8 rounded-lg bg-sky-600 flex items-center justify-center text-white shadow-md">
              <Building2 className="w-5 h-5" aria-hidden="true" />
            </div>
            <div className="min-w-0">
              <span className="font-bold text-sm tracking-tight text-white block leading-tight truncate">
                Allma Milazzo
              </span>
              <span className="text-[11px] text-sky-400 font-medium block">
                Gestão do Painel TV
              </span>
            </div>
          </Link>
        </div>

        {/* Links de Navegação */}
        <nav aria-label="Navegação Administrativa" className="flex-1 p-3 space-y-1 overflow-y-auto">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-colors ${
                    isActive
                      ? 'bg-sky-600 text-white shadow-sm'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800/60'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
        </nav>

        {/* Rodapé da Sidebar */}
        <div className="p-3 border-t border-slate-800 space-y-2">
          {/* Botão Ver TV */}
          <Button
            asChild
            variant="outline"
            className="w-full justify-start text-xs border-slate-700 bg-slate-800/40 hover:bg-slate-800 text-sky-300"
          >
            <Link to="/" target="_blank" rel="noopener noreferrer">
              <Tv className="w-4 h-4 mr-2 text-sky-400" aria-hidden="true" />
              Abrir TV em Nova Aba
            </Link>
          </Button>

          {/* Usuário e Logout */}
          <div className="pt-2 flex items-center justify-between text-xs text-slate-400">
            <div className="flex items-center gap-2 truncate pr-2">
              <div className="w-6 h-6 rounded-full bg-slate-800 flex items-center justify-center text-slate-300 shrink-0">
                <User className="w-3.5 h-3.5" aria-hidden="true" />
              </div>
              <span className="truncate">{user?.name || user?.email || 'Administrador'}</span>
            </div>
            <button
              onClick={handleLogout}
              className="p-1.5 rounded hover:bg-rose-950/60 text-slate-400 hover:text-rose-400 transition-colors"
              title="Sair do sistema"
              aria-label="Sair do sistema"
            >
              <LogOut className="w-4 h-4" />
            </button>
          </div>
        </div>
      </aside>

      {/* Topbar Mobile */}
      <header className="md:hidden h-14 px-4 bg-slate-900 border-b border-slate-800 flex items-center justify-between shrink-0">
        <Link to="/admin" className="flex items-center gap-2">
          <Building2 className="w-5 h-5 text-sky-400" aria-hidden="true" />
          <span className="font-bold text-sm text-white">Allma Milazzo Admin</span>
        </Link>
        <button
          onClick={() => setMobileMenuOpen((prev) => !prev)}
          className="p-2 rounded-lg bg-slate-800 text-slate-300 hover:text-white"
          aria-label={mobileMenuOpen ? 'Fechar menu' : 'Abrir menu'}
        >
          {mobileMenuOpen ? <X className="w-5 h-5" /> : <Menu className="w-5 h-5" />}
        </button>
      </header>

      {/* Menu Mobile Dropdown */}
      {mobileMenuOpen && (
        <div className="md:hidden bg-slate-900 border-b border-slate-800 p-3 space-y-1">
          {NAV_ITEMS.map((item) => {
            const Icon = item.icon
            return (
              <NavLink
                key={item.to}
                to={item.to}
                end={item.end}
                onClick={() => setMobileMenuOpen(false)}
                className={({ isActive }) =>
                  `flex items-center gap-3 px-3 py-2 rounded-lg text-sm font-medium ${
                    isActive
                      ? 'bg-sky-600 text-white'
                      : 'text-slate-400 hover:text-white hover:bg-slate-800'
                  }`
                }
              >
                <Icon className="w-4 h-4 shrink-0" aria-hidden="true" />
                <span>{item.label}</span>
              </NavLink>
            )
          })}
          <div className="pt-2 border-t border-slate-800 flex items-center justify-between">
            <Link
              to="/"
              className="text-xs text-sky-400 flex items-center gap-1.5"
              onClick={() => setMobileMenuOpen(false)}
            >
              <Tv className="w-4 h-4" /> Ver Painel TV
            </Link>
            <Button
              size="sm"
              variant="ghost"
              onClick={handleLogout}
              className="text-xs text-rose-400"
            >
              <LogOut className="w-3.5 h-3.5 mr-1" /> Sair
            </Button>
          </div>
        </div>
      )}

      {/* Conteúdo Principal das Telas Administrativas */}
      <main className="flex-1 min-w-0 overflow-y-auto p-4 sm:p-6 lg:p-8">
        <Outlet />
      </main>
    </div>
  )
}
