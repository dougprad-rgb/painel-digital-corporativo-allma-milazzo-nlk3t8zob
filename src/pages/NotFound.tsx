import { useLocation, Link } from 'react-router-dom'
import { useEffect } from 'react'
import { Tv, ShieldAlert } from 'lucide-react'
import { Button } from '@/components/ui/button'

const NotFound = () => {
  const location = useLocation()

  useEffect(() => {
    document.title = '404 - Página Não Encontrada | Allma Milazzo'
  }, [location.pathname])

  return (
    <main className="min-h-dvh flex items-center justify-center bg-slate-950 text-slate-100 p-4">
      <div className="text-center bg-slate-900 border border-slate-800 p-8 rounded-2xl shadow-2xl max-w-md w-full">
        <ShieldAlert className="w-12 h-12 text-sky-400 mx-auto mb-3" aria-hidden="true" />
        <h1 className="text-5xl font-black text-white mb-2">404</h1>
        <p className="text-base text-slate-400 mb-6">
          Página não encontrada no Painel Allma Milazzo.
        </p>
        <div className="flex flex-col sm:flex-row gap-2 justify-center">
          <Button asChild className="bg-sky-600 hover:bg-sky-500 text-white">
            <Link to="/">
              <Tv className="w-4 h-4 mr-2" />
              Painel de TV
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="border-slate-700 bg-slate-800 text-slate-300"
          >
            <Link to="/admin">Área Administrativa</Link>
          </Button>
        </div>
      </div>
    </main>
  )
}

export default NotFound
