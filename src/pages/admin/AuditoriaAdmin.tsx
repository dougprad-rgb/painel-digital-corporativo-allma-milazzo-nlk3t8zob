import React, { useEffect, useState } from 'react'
import { History, Clock, User, Shield, Search, Loader2 } from 'lucide-react'
import { listarLogs } from '@/services/auditoria'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Input } from '@/components/ui/input'
import type { AuditoriaLog } from '@/types'

export default function AuditoriaAdmin() {
  const [logs, setLogs] = useState<AuditoriaLog[]>([])
  const [loading, setLoading] = useState(true)
  const [busca, setBusca] = useState('')

  useEffect(() => {
    document.title = 'Auditoria & Logs | Allma Milazzo'
    async function carregar() {
      setLoading(true)
      try {
        const data = await listarLogs(100)
        setLogs(data)
      } catch (err) {
        console.error(err)
      } finally {
        setLoading(false)
      }
    }
    carregar()
  }, [])

  const logsFiltrados = logs.filter(
    (l) =>
      l.acao.toLowerCase().includes(busca.toLowerCase()) ||
      l.entidade.toLowerCase().includes(busca.toLowerCase()) ||
      (l.detalhes || '').toLowerCase().includes(busca.toLowerCase()) ||
      l.usuario_email.toLowerCase().includes(busca.toLowerCase()),
  )

  const getAcaoBadge = (acao: string) => {
    switch (acao) {
      case 'CRIAR':
        return 'bg-emerald-950 text-emerald-300 border-emerald-800'
      case 'ATUALIZAR':
        return 'bg-sky-950 text-sky-300 border-sky-800'
      case 'ALTERAR_STATUS':
        return 'bg-amber-950 text-amber-300 border-amber-800'
      case 'EXCLUIR':
        return 'bg-rose-950 text-rose-300 border-rose-800'
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700'
    }
  }

  return (
    <div className="space-y-6 max-w-6xl mx-auto">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Auditoria de Operações Administrativas
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Registro cronológico das alterações, criações, ativações e exclusões no painel.
          </p>
        </div>
      </div>

      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Buscar por ação, entidade ou usuário..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9 bg-slate-900 border-slate-800 text-white placeholder:text-slate-500"
          />
        </div>
        <span className="text-xs text-slate-400">Total: {logsFiltrados.length} registros</span>
      </div>

      <Card className="bg-slate-900 border-slate-800">
        <CardHeader>
          <CardTitle className="text-base text-white flex items-center gap-2">
            <History className="w-4 h-4 text-sky-400" />
            Histórico de Alterações
          </CardTitle>
          <CardDescription className="text-xs text-slate-400">
            Todas as ações de criação, atualização e exclusão são rastreadas automaticamente com
            e-mail e data/hora.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="p-12 text-center text-slate-400">
              <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-sky-400" />
              Carregando histórico...
            </div>
          ) : logsFiltrados.length === 0 ? (
            <p className="text-center text-slate-400 py-8 text-xs">
              Nenhum registro de log encontrado.
            </p>
          ) : (
            <div className="divide-y divide-slate-800">
              {logsFiltrados.map((log) => (
                <div
                  key={log.id}
                  className="py-3.5 flex flex-col sm:flex-row sm:items-center justify-between gap-2 text-xs"
                >
                  <div className="space-y-1">
                    <div className="flex items-center gap-2">
                      <span
                        className={`px-2 py-0.5 rounded font-mono font-bold text-[10px] border uppercase ${getAcaoBadge(log.acao)}`}
                      >
                        {log.acao}
                      </span>
                      <span className="font-semibold text-slate-200 uppercase tracking-wider text-[11px]">
                        [{log.entidade}]
                      </span>
                      <span className="text-slate-400 text-xs">
                        {log.detalhes || `Registro ID: ${log.registro_id}`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400 text-[11px]">
                      <User className="w-3.5 h-3.5" />
                      <span>{log.usuario_email}</span>
                    </div>
                  </div>

                  <div className="flex items-center gap-1.5 text-slate-400 font-mono text-[11px] shrink-0">
                    <Clock className="w-3.5 h-3.5" />
                    <span>{new Date(log.created).toLocaleString('pt-BR')}</span>
                  </div>
                </div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  )
}
