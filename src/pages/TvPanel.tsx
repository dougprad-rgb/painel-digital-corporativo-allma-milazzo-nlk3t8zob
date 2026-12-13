import React, { useEffect, useState, useCallback, useRef, useMemo } from 'react'
import {
  Clock,
  Calendar,
  AlertTriangle,
  Info,
  Flame,
  Cake,
  Shield,
  Heart,
  Sparkles,
  Award,
  WifiOff,
  RefreshCw,
  Building2,
  Newspaper,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useClock } from '@/hooks/use-clock'
import AniversariantesDestaque from '@/components/tv/AniversariantesDestaque'
import { listarNoticias } from '@/services/noticias'
import { listarAniversariantesDoMesAtual } from '@/services/aniversariantes'
import { listarComunicados } from '@/services/comunicados'
import { listarCampanhas } from '@/services/campanhas'
import { obterConfiguracoes, CONFIG_PADRAO } from '@/services/configuracoes'
import { getPbImageUrl } from '@/lib/pb-helpers'
import { useAtalhoAdmin } from '@/hooks/use-atalho-admin'
import { montarPaginasComunicados } from '@/lib/tv-comunicados'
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

  // Índices para rotação suave de destaques
  const [noticiaIndex, setNoticiaIndex] = useState(0)
  const [campanhaIndex, setCampanhaIndex] = useState(0)
  const [paginaComunicados, setPaginaComunicados] = useState(0)
  const [audioAtivo, setAudioAtivo] = useState(false)

  // Atalho oculto para o login admin (tecla A três vezes seguidas)
  useAtalhoAdmin()

  const isFirstMount = useRef(true)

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

  // Rotação suave de notícias (a cada 10s)
  useEffect(() => {
    if (noticias.length <= 1) return
    const rotInterval = setInterval(() => {
      setNoticiaIndex((prev) => (prev + 1) % noticias.length)
    }, 10000)
    return () => clearInterval(rotInterval)
  }, [noticias.length])

  // Rotação suave de campanhas (a cada 12s)
  useEffect(() => {
    if (campanhas.length <= 1) return
    const rotInterval = setInterval(() => {
      setCampanhaIndex((prev) => (prev + 1) % campanhas.length)
    }, 12000)
    return () => clearInterval(rotInterval)
  }, [campanhas.length])

  // Rotação do mural de comunicados (a cada 9s) para que todos os ativos apareçam
  const paginasComunicados = useMemo(() => montarPaginasComunicados(comunicados), [comunicados])
  useEffect(() => {
    if (paginasComunicados.length <= 1) return
    const rotInterval = setInterval(() => {
      setPaginaComunicados((prev) => (prev + 1) % paginasComunicados.length)
    }, 9000)
    return () => clearInterval(rotInterval)
  }, [paginasComunicados.length])

  const mesAtualNome = new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(new Date())
  const mesCapitalizado = mesAtualNome.charAt(0).toUpperCase() + mesAtualNome.slice(1)

  const noticiaAtual = noticias[noticiaIndex] || noticias[0]
  const campanhaAtual = campanhas[campanhaIndex] || campanhas[0]

  // Janela de até 7 indicadores de paginação de notícias (evita fileira longa)
  const JANELA_PAGINACAO = 7
  const inicioPaginacao = Math.max(
    0,
    Math.min(noticiaIndex - 3, noticias.length - JANELA_PAGINACAO),
  )

  // Comunicados visíveis nesta janela do mural
  const paginaComunicadosVisivel =
    paginasComunicados.length > 0
      ? paginasComunicados[paginaComunicados % paginasComunicados.length]
      : []

  // Cores dinâmicas definidas nas configurações do painel
  const corFundo = configs.cor_fundo || '#0B192C'
  const corPrimaria = configs.cor_primaria || '#0F2744'
  const corSecundaria = configs.cor_secundaria || '#0284C7'
  const corDestaque = configs.cor_destaque || '#F97316'

  // URL do logotipo configurado
  const logoUrl = getPbImageUrl(configs, configs.logotipo, configs.logotipo_url)

  return (
    <div
      className="w-screen h-screen overflow-hidden select-none flex flex-col text-slate-100 font-sans"
      style={{
        backgroundColor: corFundo,
        backgroundImage: `radial-gradient(circle at 80% 20%, ${corPrimaria}40 0%, transparent 60%), radial-gradient(circle at 10% 80%, ${corSecundaria}20 0%, transparent 50%)`,
      }}
    >
      {/* Barra de Topo do Painel TV */}
      <header
        className="h-20 px-6 flex items-center justify-between border-b border-slate-700/60 shadow-lg relative z-20 shrink-0"
        style={{ backgroundColor: `${corPrimaria}EE` }}
      >
        {/* Identidade Visual / Logotipo / Empresa */}
        <div className="flex items-center gap-4">
          {logoUrl ? (
            <img
              src={logoUrl}
              alt="Logotipo Oficial Allma Milazzo"
              className="h-12 max-w-[200px] object-contain rounded"
            />
          ) : (
            <div className="h-12 px-4 rounded-lg bg-white/10 border border-white/20 flex items-center gap-3 shadow-inner">
              <Building2 className="w-6 h-6 text-sky-400" aria-hidden="true" />
              <div>
                <span className="font-black tracking-wider text-lg uppercase text-white block leading-tight">
                  {configs.nome_empresa || 'Grupo Allma Milazzo'}
                </span>
                <span className="text-xs text-sky-300 font-medium tracking-widest uppercase block">
                  {configs.unidade || 'Refeitório Central'}
                </span>
              </div>
            </div>
          )}

          <div className="hidden xl:block h-8 w-px bg-slate-700/80 mx-2" />

          {/* Mensagem Institucional de Topo */}
          <div className="hidden xl:flex items-center gap-2 text-sm text-slate-300">
            <Sparkles className="w-4 h-4 text-amber-400 shrink-0" aria-hidden="true" />
            <span className="truncate max-w-xl font-medium">
              {configs.mensagem_institucional || 'Excelência e respeito em tudo o que fazemos.'}
            </span>
          </div>
        </div>

        {/* Indicador de Status / Reconexão / Relógio */}
        <div className="flex items-center gap-6">
          {erroConexao ? (
            <div
              role="alert"
              className="flex items-center gap-2 px-3 py-1.5 rounded-full bg-amber-500/20 border border-amber-500/50 text-amber-300 text-xs font-semibold animate-pulse"
            >
              <WifiOff className="w-4 h-4 text-amber-400" aria-hidden="true" />
              <span>Sem conexão • Tentando reconectar ({segundosParaRefresh}s)...</span>
            </div>
          ) : (
            <div className="flex items-center gap-2 text-xs text-slate-400 font-medium">
              <span className="relative flex h-2.5 w-2.5">
                <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-emerald-400 opacity-75"></span>
                <span className="relative inline-flex rounded-full h-2.5 w-2.5 bg-emerald-500"></span>
              </span>
              <span>Ao Vivo • Próxima atualização em {segundosParaRefresh}s</span>
            </div>
          )}

          {/* Data e Relógio Grande da TV */}
          <div className="flex items-center gap-4 bg-black/40 border border-white/10 px-4 py-2 rounded-xl backdrop-blur-md">
            <div className="text-right">
              <div className="text-xs font-semibold text-sky-300 capitalize">{dataFormatada}</div>
              <div className="text-2xl font-black tracking-tight text-white font-mono leading-none">
                {horaFormatada}
              </div>
            </div>
            <Clock className="w-7 h-7 text-sky-400 shrink-0" aria-hidden="true" />
          </div>
        </div>
      </header>

      {/* Grid Principal 16:9 - Aniversariantes DOMINAM a tela (6 colunas), notícias e comunicados rebaixados */}
      <main className="flex-1 p-5 grid grid-cols-10 gap-5 overflow-hidden">
        {/* COLUNA ESQUERDA (2 de 10 colunas): Notícia em Destaque + Campanhas */}
        <section
          aria-label="Notícias e Campanhas"
          className="col-span-2 flex flex-col gap-5 h-full overflow-hidden"
        >
          {/* Card Notícia Principal (Rotativa a cada 10s) */}
          <article
            className="flex-1 rounded-2xl p-5 flex flex-col justify-between relative overflow-hidden border border-white/10 shadow-2xl backdrop-blur-md transition-all duration-500"
            style={{
              background: `linear-gradient(145deg, ${corPrimaria}DD, #0F172ACC)`,
            }}
          >
            {/* Tag / Cabeçalho da Notícia */}
            <div className="flex items-center justify-between gap-3 mb-2 z-10">
              <div className="flex items-center gap-2">
                <span
                  className="px-3 py-1 rounded-full text-sm font-bold uppercase tracking-wider shadow"
                  style={{ backgroundColor: corSecundaria, color: '#FFFFFF' }}
                >
                  <Newspaper className="w-3.5 h-3.5 inline mr-1" aria-hidden="true" />
                  Notícias Allma Milazzo
                </span>
                {noticiaAtual?.destaque && (
                  <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-amber-500 text-slate-950 uppercase tracking-wider">
                    ★ Destaque
                  </span>
                )}
              </div>
              {noticias.length > 1 && (
                <span className="text-sm text-slate-400 font-mono">
                  {noticiaIndex + 1} de {noticias.length}
                </span>
              )}
            </div>

            {/* Imagem da Notícia */}
            <div className="relative w-full h-32 my-2 rounded-xl overflow-hidden bg-slate-900/80 border border-white/10 shrink-0">
              {(() => {
                const img = noticiaAtual
                  ? getPbImageUrl(noticiaAtual, noticiaAtual.imagem, noticiaAtual.imagem_url)
                  : null
                return img ? (
                  <img
                    src={img}
                    alt={noticiaAtual?.titulo || 'Imagem da Notícia'}
                    className="w-full h-full object-cover transition-transform duration-700 hover:scale-105"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 gap-2">
                    <Newspaper className="w-12 h-12 opacity-40" aria-hidden="true" />
                    <span className="text-xs">Informativo Allma Milazzo</span>
                  </div>
                )
              })()}
              <div className="absolute inset-0 bg-gradient-to-t from-slate-950/80 via-transparent to-transparent pointer-events-none" />
            </div>

            {/* Texto da Notícia */}
            <div className="flex-1 flex flex-col justify-end z-10 mt-1">
              <h2 className="text-2xl xl:text-3xl font-bold text-white leading-snug line-clamp-2">
                {noticiaAtual?.titulo || 'Nenhuma notícia publicada no momento'}
              </h2>
              <p className="text-lg xl:text-xl text-slate-300 mt-2 line-clamp-3 leading-relaxed font-normal">
                {noticiaAtual?.descricao ||
                  'Novas informações e atualizações das concessionárias serão exibidas em breve.'}
              </p>
            </div>

            {/* Indicador de paginação de notícias */}
            {noticias.length > 1 && (
              <div className="flex gap-1.5 mt-3 pt-2 border-t border-white/10" aria-hidden="true">
                {noticias
                  .slice(inicioPaginacao, inicioPaginacao + JANELA_PAGINACAO)
                  .map((_, offset) => {
                    const idx = inicioPaginacao + offset
                    return (
                      <div
                        key={idx}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === noticiaIndex ? 'w-8 bg-sky-400' : 'w-2 bg-slate-700'
                        }`}
                      />
                    )
                  })}
              </div>
            )}
          </article>

          {/* Card Campanhas Institucionais (Rotativa a cada 12s) */}
          <article
            className="h-52 rounded-2xl p-3 flex gap-3 items-center relative overflow-hidden border border-emerald-500/30 shadow-xl backdrop-blur-md"
            style={{
              background: 'linear-gradient(135deg, rgba(6, 78, 59, 0.4), rgba(15, 23, 42, 0.8))',
            }}
          >
            {/* Foto / Imagem da Campanha */}
            <div className="w-28 h-full rounded-xl overflow-hidden bg-slate-900/90 border border-white/10 shrink-0 relative">
              {(() => {
                const campImg = campanhaAtual
                  ? getPbImageUrl(campanhaAtual, campanhaAtual.imagem, campanhaAtual.imagem_url)
                  : null
                return campImg ? (
                  <img
                    src={campImg}
                    alt={campanhaAtual?.titulo || 'Imagem da Campanha'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-emerald-400/60">
                    <Shield className="w-10 h-10 mb-1" aria-hidden="true" />
                    <span className="text-[10px] uppercase font-bold">Campanha</span>
                  </div>
                )
              })()}
            </div>

            {/* Conteúdo da Campanha */}
            <div className="flex-1 flex flex-col justify-center overflow-hidden">
              <div className="flex items-center gap-2 mb-1.5">
                <span className="px-2.5 py-0.5 rounded-full text-sm font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 uppercase tracking-wider flex items-center gap-1">
                  <Award className="w-3 h-3" aria-hidden="true" />
                  Campanha • {campanhaAtual?.tipo || 'Institucional'}
                </span>
                {campanhas.length > 1 && (
                  <span className="text-sm text-slate-400 font-mono">
                    {campanhaIndex + 1}/{campanhas.length}
                  </span>
                )}
              </div>
              <h3 className="text-xl xl:text-2xl font-bold text-white leading-tight line-clamp-2">
                {campanhaAtual?.titulo || 'Campanhas Allma Milazzo'}
              </h3>
              <p className="text-lg xl:text-xl text-slate-300 mt-1 line-clamp-2 leading-relaxed">
                {campanhaAtual?.descricao || 'Cuidar de você é o nosso maior compromisso diário.'}
              </p>
            </div>
          </article>
        </section>

        {/* COLUNA CENTRAL (2 de 10 colunas): Mural de Comunicados (Urgentes, Importantes e Normais) */}
        <section
          aria-label="Comunicados e Avisos"
          className="col-span-2 rounded-2xl p-4 flex flex-col border border-white/10 shadow-2xl backdrop-blur-md overflow-hidden"
          style={{
            background: `linear-gradient(180deg, ${corPrimaria}CC, #0B1329DD)`,
          }}
        >
          {/* Cabeçalho da Seção */}
          <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3 shrink-0">
            <div className="flex items-center gap-2.5">
              <div
                className="w-8 h-8 rounded-lg flex items-center justify-center shadow"
                style={{ backgroundColor: corDestaque }}
              >
                <Flame className="w-5 h-5 text-white" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white uppercase tracking-wide">
                  Mural de Avisos
                </h2>
                <p className="text-xs text-slate-400">Comunicados Internos do Grupo</p>
              </div>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-white/10 text-slate-300 font-semibold">
              {comunicados.length} {comunicados.length === 1 ? 'ativo' : 'ativos'}
            </span>
          </div>

          {/* Lista de Comunicados com Destaques Visuais Otimizados para TV */}
          <div className="flex-1 flex flex-col gap-3 overflow-hidden">
            {comunicados.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-center p-6 border border-dashed border-white/10 rounded-xl">
                <Info className="w-10 h-10 mb-2 opacity-50" aria-hidden="true" />
                <p className="text-sm font-medium">Nenhum comunicado ativo no momento.</p>
                <p className="text-xs text-slate-500 mt-1">
                  Novos comunicados aparecerão automaticamente aqui.
                </p>
              </div>
            ) : (
              paginaComunicadosVisivel.map((item) => {
                const isUrgente = item.prioridade === 'urgente'
                const isImportante = item.prioridade === 'importante'

                return (
                  <article
                    key={item.id}
                    className={`flex-1 rounded-xl p-4 flex flex-col justify-between border transition-all duration-300 shadow-md ${
                      isUrgente
                        ? 'bg-rose-950/40 border-rose-500/80 ring-2 ring-rose-500/30'
                        : isImportante
                          ? 'bg-amber-950/40 border-amber-500/80 ring-1 ring-amber-500/20'
                          : 'bg-slate-900/60 border-slate-700/60'
                    }`}
                  >
                    <div>
                      {/* Badge da prioridade */}
                      <div className="flex items-center justify-between mb-1.5">
                        <span
                          className={`px-2.5 py-0.5 rounded-md text-sm font-black uppercase tracking-wider flex items-center gap-1.5 ${
                            isUrgente
                              ? 'bg-rose-600 text-white shadow-rose-900/50 shadow'
                              : isImportante
                                ? 'bg-amber-500 text-slate-950'
                                : 'bg-slate-700 text-slate-200'
                          }`}
                        >
                          {isUrgente && (
                            <AlertTriangle className="w-3.5 h-3.5" aria-hidden="true" />
                          )}
                          {isImportante && <Info className="w-3.5 h-3.5" aria-hidden="true" />}
                          {item.prioridade.toUpperCase()}
                        </span>
                        {item.validade && (
                          <span className="text-sm text-slate-400">
                            Até {new Date(item.validade).toLocaleDateString('pt-BR')}
                          </span>
                        )}
                      </div>

                      {/* Título */}
                      <h3
                        className={`text-xl xl:text-2xl font-bold leading-snug line-clamp-2 ${
                          isUrgente ? 'text-rose-100 font-extrabold' : 'text-white'
                        }`}
                      >
                        {item.titulo}
                      </h3>

                      {/* Mensagem */}
                      <p className="text-base xl:text-lg text-slate-300 mt-1.5 line-clamp-3 leading-relaxed">
                        {item.mensagem}
                      </p>
                    </div>
                  </article>
                )
              })
            )}
          </div>
        </section>

        {/* COLUNA DIREITA (6 de 10 colunas, ~60% da tela): DESTAQUE PRINCIPAL - Aniversariantes do Mês */}
        <AniversariantesDestaque
          aniversariantes={aniversariantes}
          mesCapitalizado={mesCapitalizado}
        />
      </main>

      {/* Rodapé Dinâmico da TV com Mensagem Institucional */}
      <footer
        className="h-12 px-6 flex items-center justify-between border-t border-slate-800 text-xs text-slate-400 shrink-0 relative z-20"
        style={{ backgroundColor: `${corFundo}FB` }}
      >
        <div className="flex items-center gap-3">
          <span className="font-bold text-slate-300 uppercase tracking-wider">
            {configs.nome_empresa || 'Grupo Allma Milazzo'}
          </span>
          <span>•</span>
          <span className="text-slate-400">
            {configs.mensagem_rodape ||
              'Comunicação Interna • Atualização Contínua no Refeitório Central'}
          </span>
        </div>

        <div className="flex items-center gap-4 text-[11px] text-slate-500">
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
