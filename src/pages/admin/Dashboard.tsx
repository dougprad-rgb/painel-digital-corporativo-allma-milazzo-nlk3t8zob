import React, { useEffect, useState } from 'react'
import { Link } from 'react-router-dom'
import {
  Newspaper,
  Cake,
  Megaphone,
  ShieldAlert,
  Settings,
  History,
  Tv,
  CheckCircle2,
  Clock,
  ArrowRight,
  Sparkles,
} from 'lucide-react'
import { listarNoticias } from '@/services/noticias'
import { listarAniversariantes } from '@/services/aniversariantes'
import { listarComunicados } from '@/services/comunicados'
import { listarCampanhas } from '@/services/campanhas'
import { listarLogs } from '@/services/auditoria'
import { obterConfiguracoes } from '@/services/configuracoes'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import { Button } from '@/components/ui/button'
import type { AuditoriaLog } from '@/types'

export default function Dashboard() {
  const [loading, setLoading] = useState(true)
  const [counts, setCounts] = useState({
    noticiasAtivas: 0,
    noticiasTotal: 0,
    aniversariantesAtivos: 0,
    aniversariantesTotal: 0,
    comunicadosAtivos: 0,
    comunicadosTotal: 0,
    campanhasAtivas: 0,
    campanhasTotal: 0,
  })
  const [logs, setLogs] = useState<AuditoriaLog[]>([])
  const [empresa, setEmpresa] = useState('Grupo Allma Milazzo')

  useEffect(() => {
    document.title = 'Dashboard | Painel Corporativo Allma Milazzo'

    async function carregarDados() {
      setLoading(true)
      try {
        const [not, aniv, com, camp, logsRes, cfg] = await Promise.all([
          listarNoticias(false),
          listarAniversariantes(false),
          listarComunicados(false),
          listarCampanhas(false),
          listarLogs(6),
          obterConfiguracoes(),
        ])

        setCounts({
          noticiasAtivas: not.filter((n) => n.status === 'ativo').length,
          noticiasTotal: not.length,
          aniversariantesAtivos: aniv.filter((a) => a.status === 'ativo' && a.autoriza_divulgacao)
            .length,
          aniversariantesTotal: aniv.length,
          comunicadosAtivos: com.filter((c) => c.status === 'ativo').length,
          comunicadosTotal: com.length,
          campanhasAtivas: camp.filter((cp) => cp.status === 'ativo').length,
          campanhasTotal: camp.length,
        })

        setLogs(logsRes)
        if (cfg?.nome_empresa) setEmpresa(cfg.nome_empresa)
      } catch (err) {
        console.error('Erro ao carregar dados do dashboard:', err)
      } finally {
        setLoading(false)
      }
    }

    carregarDados()
  }, [])

  const cards = [
    {
      title: 'Notícias',
      countActive: counts.noticiasAtivas,
      countTotal: counts.noticiasTotal,
      to: '/admin/noticias',
      icon: Newspaper,
      color: 'text-sky-400 bg-sky-950/50 border-sky-800/60',
      desc: 'Destaques e informativos gerais',
    },
    {
      title: 'Aniversariantes',
      countActive: counts.aniversariantesAtivos,
      countTotal: counts.aniversariantesTotal,
      to: '/admin/aniversariantes',
      icon: Cake,
      color: 'text-pink-400 bg-pink-950/50 border-pink-800/60',
      desc: 'Com autorização para TV',
    },
    {
      title: 'Comunicados',
      countActive: counts.comunicadosAtivos,
      countTotal: counts.comunicadosTotal,
      to: '/admin/comunicados',
      icon: Megaphone,
      color: 'text-amber-400 bg-amber-950/50 border-amber-800/60',
      desc: 'Urgentes, importantes e normais',
    },
    {
      title: 'Campanhas',
      countActive: counts.campanhasAtivas,
      countTotal: counts.campanhasTotal,
      to: '/admin/campanhas',
      icon: ShieldAlert,
      color: 'text-emerald-400 bg-emerald-950/50 border-emerald-800/60',
      desc: 'Segurança, saúde e motivação',
    },
  ]

  return (
    <div className="space-y-8 max-w-7xl mx-auto">
      {/* Top Banner de Boas-Vindas */}
      <div className="rounded-2xl p-6 bg-gradient-to-r from-sky-900/60 via-slate-900 to-slate-900 border border-slate-800 shadow-xl flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <div className="flex items-center gap-2 text-xs font-semibold uppercase tracking-wider text-sky-400 mb-1">
            <Sparkles className="w-4 h-4" />
            Visão Geral da Operação
          </div>
          <h1 className="text-2xl sm:text-3xl font-bold text-white tracking-tight">
            Gestão do Painel Digital
          </h1>
          <p className="text-sm text-slate-400 mt-1 max-w-2xl">
            {empresa} — Gerencie todos os comunicados, aniversariantes, notícias e campanhas que
            estão sendo exibidos continuamente na TV do refeitório.
          </p>
        </div>

        <div className="flex items-center gap-3 shrink-0">
          <Button asChild className="bg-sky-600 hover:bg-sky-500 text-white font-medium shadow-md">
            <Link to="/" target="_blank" rel="noopener noreferrer">
              <Tv className="w-4 h-4 mr-2" />
              Abrir Painel de TV
            </Link>
          </Button>
          <Button
            asChild
            variant="outline"
            className="border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
          >
            <Link to="/admin/configuracoes">
              <Settings className="w-4 h-4 mr-2" />
              Cores & Logo
            </Link>
          </Button>
        </div>
      </div>

      {/* Grid de Contadores / Status Rápido */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        {cards.map((card) => {
          const Icon = card.icon
          return (
            <Card
              key={card.title}
              className="bg-slate-900/90 border-slate-800 hover:border-slate-700 transition-all shadow-md"
            >
              <CardHeader className="flex flex-row items-center justify-between pb-2">
                <CardTitle className="text-sm font-semibold text-slate-300">{card.title}</CardTitle>
                <div className={`p-2 rounded-lg border ${card.color}`}>
                  <Icon className="w-4 h-4" aria-hidden="true" />
                </div>
              </CardHeader>
              <CardContent>
                <div className="flex items-baseline gap-2">
                  <span className="text-3xl font-extrabold text-white">
                    {loading ? '…' : card.countActive}
                  </span>
                  <span className="text-xs text-slate-400">
                    ativos no ar ({loading ? '…' : card.countTotal} cadastrados)
                  </span>
                </div>
                <p className="text-xs text-slate-400 mt-1">{card.desc}</p>
                <Button
                  asChild
                  variant="ghost"
                  size="sm"
                  className="w-full mt-4 justify-between text-xs text-sky-400 hover:text-sky-300 hover:bg-slate-800/80 px-2"
                >
                  <Link to={card.to}>
                    Gerenciar {card.title}
                    <ArrowRight className="w-3.5 h-3.5" />
                  </Link>
                </Button>
              </CardContent>
            </Card>
          )
        })}
      </div>

      {/* Atalhos Rápidos e Últimos Logs de Auditoria */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Guia de Transmissão da TV */}
        <Card className="lg:col-span-1 bg-slate-900/90 border-slate-800">
          <CardHeader>
            <CardTitle className="text-base text-white flex items-center gap-2">
              <Tv className="w-4 h-4 text-sky-400" />
              Status da Transmissão TV
            </CardTitle>
            <CardDescription className="text-slate-400 text-xs">
              Como funciona a exibição no refeitório
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-xs text-slate-300">
            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-950/60 border border-slate-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Atualização Sem Rolagem</p>
                <p className="text-slate-400 mt-0.5">
                  O painel de TV atualiza os dados sozinhos a cada 30 segundos sem recarregar a
                  página.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-950/60 border border-slate-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Privacidade de Aniversariantes</p>
                <p className="text-slate-400 mt-0.5">
                  Apenas colaboradores que marcaram "Autorizar divulgação" são exibidos no mês, sem
                  o ano de nascimento.
                </p>
              </div>
            </div>

            <div className="flex items-start gap-2.5 p-3 rounded-lg bg-slate-950/60 border border-slate-800">
              <CheckCircle2 className="w-4 h-4 text-emerald-400 shrink-0 mt-0.5" />
              <div>
                <p className="font-semibold text-white">Reconexão Automática</p>
                <p className="text-slate-400 mt-0.5">
                  Em oscilações de rede, um aviso discreto é mostrado e a TV tenta reconectar
                  automaticamente a cada ciclo.
                </p>
              </div>
            </div>
          </CardContent>
        </Card>

        {/* Últimas Ações Administrativas (Auditoria) */}
        <Card className="lg:col-span-2 bg-slate-900/90 border-slate-800">
          <CardHeader className="flex flex-row items-center justify-between">
            <div>
              <CardTitle className="text-base text-white flex items-center gap-2">
                <History className="w-4 h-4 text-sky-400" />
                Registro de Operações Administrativas
              </CardTitle>
              <CardDescription className="text-slate-400 text-xs">
                Auditoria de alterações realizadas na comunicação
              </CardDescription>
            </div>
            <Button
              asChild
              variant="outline"
              size="sm"
              className="text-xs border-slate-700 bg-slate-800/40 text-slate-300"
            >
              <Link to="/admin/auditoria">Ver Histórico Completo</Link>
            </Button>
          </CardHeader>
          <CardContent>
            {logs.length === 0 ? (
              <p className="text-xs text-slate-400 py-4 text-center">
                Nenhum registro de log recente.
              </p>
            ) : (
              <div className="space-y-2.5">
                {logs.map((log) => (
                  <div
                    key={log.id}
                    className="p-2.5 rounded-lg bg-slate-950/50 border border-slate-800 flex items-center justify-between text-xs"
                  >
                    <div className="flex items-center gap-2 min-w-0 pr-2">
                      <span className="px-2 py-0.5 rounded font-mono font-bold text-[10px] bg-sky-950 text-sky-300 border border-sky-800/60 uppercase shrink-0">
                        {log.acao}
                      </span>
                      <span className="text-slate-300 truncate">
                        {log.detalhes || `${log.entidade} (${log.registro_id})`}
                      </span>
                    </div>
                    <div className="flex items-center gap-2 text-slate-400 shrink-0 font-mono text-[11px]">
                      <Clock className="w-3.5 h-3.5" />
                      <span>
                        {new Date(log.created).toLocaleTimeString('pt-BR', {
                          hour: '2-digit',
                          minute: '2-digit',
                        })}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </div>
  )
}
