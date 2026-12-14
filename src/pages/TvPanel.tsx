import { useEffect, useState, useCallback } from 'react'
import { Clock, WifiOff, Building2, Cake } from 'lucide-react'
import { useClock } from '@/hooks/use-clock'
import AniversariantesDestaque from '@/components/tv/AniversariantesDestaque'
import MuralAvisos from '@/components/tv/MuralAvisos'
import { listarNoticias } from '@/services/noticias'
import { listarAniversariantesDoMesAtual } from '@/services/aniversariantes'
import { listarComunicados } from '@/services/comunicados'
import { listarCampanhas } from '@/services/campanhas'
import { obterConfiguracoes, CONFIG_PADRAO } from '@/services/configuracoes'
import { getPbImageUrl } from '@/lib/pb-helpers'
import { MarqueeHorizontal } from '@/components/tv/texto-rotativo'
import { useAtalhoAdmin } from '@/hooks/use-atalho-admin'
import type { Noticia, Aniversariante, Comunicado, Campanha, Configuracoes } from '@/types'

export default function TvPanel() {
  const { horaFormatada, dataFormatada } = useClock()

  const [noticias, setNoticias] = useState<Noticia[]>([])
  const [aniversariantes, setAniversariantes] = useState<Aniversariante[]>([])
  const [comunicados, setComunicados] = useState<Comunicado[]>([])
  const [campanhas, setCampanhas] = useState<Campanha[]>([])
  const [configs, setConfigs] = useState<Configuracoes>({
    id: 'padrao',
    ...CONFIG_PADRAO,
    created: '',
    updated: '',
  })

  const [loading, setLoading] = useState(true)
  const [erroConexao, setErroConexao] = useState(false)
  const [ultimaAtualizacao, setUltimaAtualizacao] = useState<Date>(new Date())
  const [segundosParaRefresh, setSegundosParaRefresh] = useState(30)

  // Atalho oculto para o login admin (tecla A três vezes seguidas)
  useAtalhoAdmin()

  const carregarDados = useCallback(async (isBackground = false) => {
    if (!isBackground) setLoading(true)
    try {
      const [notRes, anivRes, comRes, campRes, cfgRes] = await Promise.all([
        listarNoticias(true),
        listarAniversariantesDoMesAtual(),
        listarComunicados(true),
        listarCampanhas(true),
        obterConfiguracoes(),
      ])

      setNoticias(notRes)
      setAniversariantes(anivRes)
      setComunicados(comRes)
      setCampanhas(campRes)
      if (cfgRes) setConfigs(cfgRes)

      setErroConexao(false)
      setUltimaAtualizacao(new Date())
      setSegundosParaRefresh(30)
    } catch (err) {
      console.error('Erro ao sincronizar painel de TV:', err)
      setErroConexao(true)
    } finally {
      if (!isBackground) setLoading(false)
    }
  }, [])

  // Carga inicial
  useEffect(() => {
    document.title = 'Painel Digital TV | Allma Milazzo'
    carregarDados()
  }, [carregarDados])

  // Timer de 30 segundos com contagem regressiva para atualização contínua e reconexão autônoma
  useEffect(() => {
    const timer = setInterval(() => {
      setSegundosParaRefresh((prev) => {
        if (prev <= 1) {
          carregarDados(true)
          return 30
        }
        return prev - 1
      })
    }, 1000)

    return () => clearInterval(timer)
  }, [carregarDados])

  const mesAtualNome = new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(new Date())
  const mesCapitalizado = mesAtualNome.charAt(0).toUpperCase() + mesAtualNome.slice(1)

  // Cores institucionais (configuráveis no painel administrativo)
  const corFundo = configs.cor_fundo || '#0B192C'
  const corPrimaria = configs.cor_primaria || '#0F2744'

  // URL do logotipo configurado
  const logoUrl = getPbImageUrl(configs, configs.logotipo, configs.logotipo_url)

  return (
    <div
      className="w-screen h-dvh overflow-hidden select-none flex flex-col text-slate-100 font-sans"
      style={{ backgroundColor: corFundo }}
    >
      {/* Cabeçalho corporativo: barra sóbria com logotipo, empresa, mensagem, status e relógio */}
      <header
        className="h-20 px-8 flex items-center justify-between border-b border-white/10 relative z-20 shrink-0"
        style={{ backgroundColor: corPrimaria }}
      >
        {/* Identidade institucional */}
        <div className="flex items-center gap-5 min-w-0">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt="Logotipo Oficial Allma Milazzo"
              className="h-12 max-w-[220px] object-contain"
            />
          ) : (
            <div className="flex items-center gap-3 min-w-0">
              <div
                className="w-11 h-11 rounded-lg flex items-center justify-center shrink-0"
                style={{ backgroundColor: '#1E3A5F' }}
              >
                <Building2 className="w-6 h-6 text-sky-400" aria-hidden="true" />
              </div>
              <div className="min-w-0 max-w-[320px]">
                <MarqueeHorizontal
                  texto={configs.nome_empresa || 'Grupo Allma Milazzo'}
                  duracaoMs={12000}
                  corDegrade={corPrimaria}
                  className="font-bold tracking-wide text-lg uppercase text-white leading-tight"
                >
                  {configs.nome_empresa || 'Grupo Allma Milazzo'}
                </MarqueeHorizontal>
                <MarqueeHorizontal
                  texto={configs.unidade || 'Refeitório Central'}
                  duracaoMs={12000}
                  corDegrade={corPrimaria}
                  className="text-xs text-sky-300 font-medium tracking-widest uppercase"
                >
                  {configs.unidade || 'Refeitório Central'}
                </MarqueeHorizontal>
              </div>
            </div>
          )}

          <div className="hidden xl:block h-8 w-px bg-white/15 shrink-0" />

          {/* Mensagem institucional: se for longa, desliza sozinha — sem truncar */}
          <div className="hidden xl:block max-w-md min-w-0">
            <MarqueeHorizontal
              texto={
                configs.mensagem_institucional || 'Excelência e respeito em tudo o que fazemos.'
              }
              duracaoMs={16000}
              corDegrade={corPrimaria}
              className="text-sm text-slate-300 font-medium"
            >
              {configs.mensagem_institucional || 'Excelência e respeito em tudo o que fazemos.'}
            </MarqueeHorizontal>
          </div>
        </div>

        {/* Status de sincronização + data e relógio */}
        <div className="flex items-center gap-6 shrink-0">
          {erroConexao ? (
            <div
              role="alert"
              className="flex items-center gap-2 px-3 py-1.5 rounded-md bg-amber-500/10 border border-amber-500/40 text-amber-300 text-xs font-semibold"
            >
              <WifiOff className="w-4 h-4" aria-hidden="true" />
              <span>Sem conexão • Reconectando em {segundosParaRefresh}s</span>
            </div>
          ) : (
            <div className="flex items-center gap-2.5 text-xs text-slate-400 font-medium">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping motion-reduce:animate-none absolute inline-flex h-full w-full rounded-full bg-emerald-500 opacity-60"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span>Ao Vivo • Próxima atualização em {segundosParaRefresh}s</span>
            </div>
          )}

          <div className="h-8 w-px bg-white/15" />

          <div className="flex items-center gap-3">
            <div className="text-right">
              <div className="text-xs font-semibold text-sky-300 capitalize leading-tight">
                {dataFormatada}
              </div>
              <div className="text-3xl font-bold tracking-tight text-white leading-none tabular-nums">
                {horaFormatada}
              </div>
            </div>
            <Clock className="w-7 h-7 text-sky-400 shrink-0" aria-hidden="true" />
          </div>
        </div>
      </header>

      {/* Grid principal 16:9 — dois cards lado a lado, sem coluna lateral de notícias:
          Aniversariantes (grade) e Mural de Avisos (carrossel de comunicados, notícias e campanhas) */}
      <main className="flex-1 min-h-0 p-6 overflow-hidden">
        <div className="h-full flex gap-5 min-h-0 min-w-0 overflow-hidden">
          {/* Card Aniversariantes do mês (grade adaptativa com zoom rotativo) */}
          <AniversariantesDestaque
            aniversariantes={aniversariantes}
            mesCapitalizado={mesCapitalizado}
          />

          {/* Card Mural de Avisos (carrossel de comunicados, notícias e campanhas ativas) */}
          <MuralAvisos comunicados={comunicados} campanhas={campanhas} noticias={noticias} />
        </div>
      </main>

      {/* Rodapé institucional */}
      <footer
        className="h-12 px-8 flex items-center justify-between border-t border-white/10 text-xs text-slate-400 shrink-0 relative z-20"
        style={{ backgroundColor: corFundo }}
      >
        <div className="flex items-center gap-3 min-w-0">
          <span className="font-bold text-slate-300 uppercase tracking-wider shrink-0">
            {configs.nome_empresa || 'Grupo Allma Milazzo'}
          </span>
          <span aria-hidden="true">•</span>
          <div className="min-w-0 flex-1">
            <MarqueeHorizontal
              texto={
                configs.mensagem_rodape ||
                'Comunicação Interna • Atualização Contínua no Refeitório Central'
              }
              duracaoMs={16000}
              corDegrade={corFundo}
            >
              {configs.mensagem_rodape ||
                'Comunicação Interna • Atualização Contínua no Refeitório Central'}
            </MarqueeHorizontal>
          </div>
        </div>

        <div className="flex items-center gap-4 text-[11px] text-slate-500 shrink-0 tabular-nums">
          <span className="flex items-center gap-1.5">
            <Cake className="w-3.5 h-3.5 text-sky-500" aria-hidden="true" />
            Parabéns aos aniversariantes do mês
          </span>
          <span>
            Última sincronização:{' '}
            {ultimaAtualizacao.toLocaleTimeString('pt-BR', {
              hour: '2-digit',
              minute: '2-digit',
              second: '2-digit',
            })}
          </span>
        </div>
      </footer>
    </div>
  )
}
