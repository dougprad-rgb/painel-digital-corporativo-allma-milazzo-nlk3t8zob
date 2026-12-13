import { useEffect, useState, useCallback, useMemo } from 'react'
import {
  Clock,
  AlertTriangle,
  Info,
  Cake,
  Shield,
  Heart,
  Award,
  WifiOff,
  Building2,
  Newspaper,
  Megaphone,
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
              <div className="min-w-0">
                <span className="font-bold tracking-wide text-lg uppercase text-white block leading-tight truncate">
                  {configs.nome_empresa || 'Grupo Allma Milazzo'}
                </span>
                <span className="text-xs text-sky-300 font-medium tracking-widest uppercase block truncate">
                  {configs.unidade || 'Refeitório Central'}
                </span>
              </div>
            </div>
          )}

          <div className="hidden xl:block h-8 w-px bg-white/15 shrink-0" />

          {/* Mensagem institucional */}
          <p className="hidden xl:block text-sm text-slate-300 font-medium truncate max-w-md">
            {configs.mensagem_institucional || 'Excelência e respeito em tudo o que fazemos.'}
          </p>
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

      {/* Grid principal 16:9 — Aniversariantes dominam (6 de 10 colunas), notícias e comunicados à esquerda */}
      <main className="flex-1 min-h-0 p-6 grid grid-cols-10 gap-5 overflow-hidden">
        {/* COLUNA ESQUERDA (2 de 10 colunas): Notícia em destaque + Campanhas */}
        <section
          aria-label="Notícias e Campanhas"
          className="col-span-2 flex flex-col gap-4 min-h-0 overflow-hidden"
        >
          {/* Notícia principal (rotativa a cada 10s) */}
          <article className="flex-1 min-h-0 rounded-xl bg-white p-4 flex flex-col shadow-md border border-slate-200 overflow-hidden">
            {/* Rótulo da seção */}
            <div className="flex items-center justify-between gap-2 mb-2 shrink-0">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-sky-700">
                <Newspaper className="w-4 h-4" aria-hidden="true" />
                Notícias
              </span>
              {noticiaAtual?.destaque && (
                <span className="px-2 py-0.5 rounded text-[11px] font-bold bg-amber-100 text-amber-800 border border-amber-300 uppercase tracking-wider">
                  Destaque
                </span>
              )}
              {noticias.length > 1 && (
                <span className="text-xs text-slate-400 tabular-nums">
                  {noticiaIndex + 1}/{noticias.length}
                </span>
              )}
            </div>

            {/* Imagem da notícia */}
            <div className="relative w-full h-28 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
              {(() => {
                const img = noticiaAtual
                  ? getPbImageUrl(noticiaAtual, noticiaAtual.imagem, noticiaAtual.imagem_url)
                  : null
                return img ? (
                  <img
                    src={img}
                    alt={noticiaAtual?.titulo || 'Imagem da Notícia'}
                    className="w-full h-full object-cover"
                  />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-400 gap-1.5">
                    <Newspaper className="w-9 h-9 opacity-50" aria-hidden="true" />
                    <span className="text-[11px] font-medium uppercase tracking-wider">
                      Informativo interno
                    </span>
                  </div>
                )
              })()}
            </div>

            {/* Texto da notícia (área de leitura em branco, alto contraste) */}
            <div className="flex-1 flex flex-col justify-end mt-2 min-h-0">
              <h2 className="text-2xl xl:text-3xl font-bold text-slate-900 leading-snug line-clamp-2">
                {noticiaAtual?.titulo || 'Nenhuma notícia publicada no momento'}
              </h2>
              <p className="text-lg xl:text-xl text-slate-600 mt-1.5 line-clamp-3 leading-relaxed">
                {noticiaAtual?.descricao ||
                  'Novas informações e atualizações serão exibidas em breve.'}
              </p>
            </div>

            {/* Indicador de paginação de notícias */}
            {noticias.length > 1 && (
              <div
                className="flex gap-1.5 mt-3 pt-2.5 border-t border-slate-200 shrink-0"
                aria-hidden="true"
              >
                {noticias
                  .slice(inicioPaginacao, inicioPaginacao + JANELA_PAGINACAO)
                  .map((_, offset) => {
                    const idx = inicioPaginacao + offset
                    return (
                      <div
                        key={idx}
                        className={`h-1.5 rounded-full transition-all duration-300 ${
                          idx === noticiaIndex ? 'w-8 bg-sky-600' : 'w-2 bg-slate-300'
                        }`}
                      />
                    )
                  })}
              </div>
            )}
          </article>

          {/* Campanhas institucionais (rotativa a cada 12s) */}
          <article className="h-48 shrink-0 rounded-xl bg-white p-4 flex gap-4 items-center shadow-md border border-slate-200 overflow-hidden">
            {/* Imagem da campanha */}
            <div className="w-24 h-full rounded-lg overflow-hidden bg-slate-100 border border-slate-200 shrink-0">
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
                  <div className="w-full h-full flex flex-col items-center justify-center text-emerald-700/60">
                    <Shield className="w-9 h-9 mb-1" aria-hidden="true" />
                    <span className="text-[10px] uppercase font-bold tracking-wider">Campanha</span>
                  </div>
                )
              })()}
            </div>

            {/* Conteúdo da campanha */}
            <div className="flex-1 flex flex-col justify-center min-w-0 overflow-hidden">
              <span className="flex items-center gap-1.5 text-xs font-bold uppercase tracking-widest text-emerald-700 mb-1">
                <Award className="w-4 h-4" aria-hidden="true" />
                Campanha {campanhaAtual?.tipo ? `• ${campanhaAtual.tipo}` : ''}
                {campanhas.length > 1 && (
                  <span className="text-slate-400 font-medium normal-case tracking-normal ml-1 tabular-nums">
                    {campanhaIndex + 1}/{campanhas.length}
                  </span>
                )}
              </span>
              <h3 className="text-xl xl:text-2xl font-bold text-slate-900 leading-tight line-clamp-2">
                {campanhaAtual?.titulo || 'Campanhas Allma Milazzo'}
              </h3>
              <p className="text-lg xl:text-xl text-slate-600 mt-1 line-clamp-2 leading-relaxed">
                {campanhaAtual?.descricao || 'Cuidar de você é o nosso maior compromisso diário.'}
              </p>
            </div>
          </article>
        </section>

        {/* COLUNA CENTRAL (2 de 10 colunas): Mural de comunicados */}
        <section
          aria-label="Comunicados e Avisos"
          className="col-span-2 flex flex-col min-h-0 overflow-hidden"
        >
          {/* Cabeçalho da seção */}
          <div className="flex items-center justify-between pb-2.5 mb-3 border-b border-white/10 shrink-0">
            <span className="flex items-center gap-2 text-sm font-bold uppercase tracking-widest text-orange-400">
              <Megaphone className="w-5 h-5 shrink-0" aria-hidden="true" />
              Mural de Avisos
            </span>
            <span className="text-xs px-2 py-0.5 rounded bg-white/10 border border-white/15 text-slate-300 font-semibold tabular-nums">
              {comunicados.length} {comunicados.length === 1 ? 'ativo' : 'ativos'}
            </span>
          </div>

          {/* Lista de comunicados — cartões brancos com prioridade diferenciada */}
          <div className="flex-1 flex flex-col gap-3 min-h-0 overflow-hidden">
            {comunicados.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-center p-6 border border-dashed border-white/15 rounded-xl gap-2">
                <Info className="w-9 h-9 opacity-50" aria-hidden="true" />
                <p className="text-sm font-medium">Nenhum comunicado ativo no momento.</p>
                <p className="text-xs text-slate-500">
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
                    className={`flex-1 min-h-0 rounded-lg bg-white p-4 flex flex-col justify-between shadow-md border border-l-4 border-slate-200 overflow-hidden ${
                      isUrgente
                        ? 'border-l-red-600'
                        : isImportante
                          ? 'border-l-amber-500'
                          : 'border-l-slate-300'
                    }`}
                  >
                    <div className="min-h-0">
                      <div className="flex items-center justify-between gap-2 mb-1.5">
                        <span
                          className={`px-2 py-0.5 rounded text-xs font-bold uppercase tracking-wider flex items-center gap-1.5 ${
                            isUrgente
                              ? 'bg-red-600 text-white'
                              : isImportante
                                ? 'bg-amber-500 text-amber-950'
                                : 'bg-slate-200 text-slate-600'
                          }`}
                        >
                          {isUrgente && <AlertTriangle className="w-3 h-3" aria-hidden="true" />}
                          {isImportante && <Info className="w-3 h-3" aria-hidden="true" />}
                          {item.prioridade}
                        </span>
                        {item.validade && (
                          <span className="text-xs text-slate-400 tabular-nums shrink-0">
                            Até {new Date(item.validade).toLocaleDateString('pt-BR')}
                          </span>
                        )}
                      </div>

                      <h3
                        className={`text-xl xl:text-2xl font-bold leading-snug line-clamp-2 ${
                          isUrgente ? 'text-red-800' : 'text-slate-900'
                        }`}
                      >
                        {item.titulo}
                      </h3>

                      <p className="text-base xl:text-lg text-slate-600 mt-1.5 line-clamp-3 leading-relaxed">
                        {item.mensagem}
                      </p>
                    </div>
                  </article>
                )
              })
            )}
          </div>
        </section>

        {/* COLUNA DIREITA (6 de 10 colunas, ~60% da tela): Aniversariantes do mês */}
        <AniversariantesDestaque
          aniversariantes={aniversariantes}
          mesCapitalizado={mesCapitalizado}
        />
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
          <span className="truncate">
            {configs.mensagem_rodape ||
              'Comunicação Interna • Atualização Contínua no Refeitório Central'}
          </span>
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
