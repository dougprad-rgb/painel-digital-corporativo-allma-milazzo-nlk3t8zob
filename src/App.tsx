import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom'
import { Toaster } from '@/components/ui/toaster'
import { Toaster as Sonner } from '@/components/ui/sonner'
import { TooltipProvider } from '@/components/ui/tooltip'
import TvPanel from '@/pages/TvPanel'
import Login from '@/pages/admin/Login'
import AdminLayout from '@/components/admin/AdminLayout'
import ProtectedRoute from '@/components/admin/ProtectedRoute'
import Dashboard from '@/pages/admin/Dashboard'
import NoticiasAdmin from '@/pages/admin/NoticiasAdmin'
import AniversariantesAdmin from '@/pages/admin/AniversariantesAdmin'
import ComunicadosAdmin from '@/pages/admin/ComunicadosAdmin'
import CampanhasAdmin from '@/pages/admin/CampanhasAdmin'
import ConfiguracoesAdmin from '@/pages/admin/ConfiguracoesAdmin'
import AuditoriaAdmin from '@/pages/admin/AuditoriaAdmin'
import NotFound from '@/pages/NotFound'

const App = () => (
  <BrowserRouter>
    <TooltipProvider>
      <Toaster />
      <Sonner position="top-right" richColors />
      <Routes>
        {/* Rota Raiz: Painel de TV Full HD 16:9 contínuo para exibição no refeitório */}
        <Route path="/" element={<TvPanel />} />

        {/* Login Administrativo */}
        <Route path="/admin/login" element={<Login />} />

        {/* Rotas Protegidas da Administração do Painel */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute>
              <AdminLayout />
            </ProtectedRoute>
          }
        >
          <Route index element={<Dashboard />} />
          <Route path="noticias" element={<NoticiasAdmin />} />
          <Route path="aniversariantes" element={<AniversariantesAdmin />} />
          <Route path="comunicados" element={<ComunicadosAdmin />} />
          <Route path="campanhas" element={<CampanhasAdmin />} />
          <Route path="configuracoes" element={<ConfiguracoesAdmin />} />
          <Route path="auditoria" element={<AuditoriaAdmin />} />
        </Route>

        {/* Rota 404 */}
        <Route path="*" element={<NotFound />} />
      </Routes>
    </TooltipProvider>
  </BrowserRouter>
)

export default App
