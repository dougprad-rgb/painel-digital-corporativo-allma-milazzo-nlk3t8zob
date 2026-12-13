import React, { useEffect, useState, useCallback, useRef } from 'react'
import { Link } from 'react-router-dom'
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
  Lock,
  Building2,
  Newspaper,
  Volume2,
  VolumeX,
} from 'lucide-react'
import { useClock } from '@/hooks/use-clock'
import { listarNoticias } from '@/services/noticias'
import { listarAniversariantesDoMesAtual } from '@/services/aniversariantes'
import { listarComunicados } from '@/services/comunicados'
import { listarCampanhas } from '@/services/campanhas'
import { obterConfiguracoes, CONFIG_PADRAO } from '@/services/configuracoes'
import { getPbImageUrl } from '@/lib/pb-helpers'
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
  const [audioAtivo, setAudioAtivo] = useState(false)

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

  const mesAtualNome = new Intl.DateTimeFormat('pt-BR', { month: 'long' }).format(new Date())
  const mesCapitalizado = mesAtualNome.charAt(0).toUpperCase() + mesAtualNome.slice(1)

  const noticiaAtual = noticias[noticiaIndex] || noticias[0]
  const campanhaAtual = campanhas[campanhaIndex] || campanhas[0]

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

          {/* Atalho discreto para login administrativo */}
          <Link
            to="/admin/login"
            className="p-2 rounded-lg bg-white/5 hover:bg-white/15 text-slate-400 hover:text-white transition-colors border border-white/10"
            title="Acesso Administrativo"
            aria-label="Acessar Gestão Administrativa"
          >
            <Lock className="w-4 h-4" />
          </Link>
        </div>
      </header>

      {/* Grid Principal 16:9 - 3 Colunas Otimizadas para Tela de TV 1920x1080 sem Rolagem */}
      <main className="flex-1 p-5 grid grid-cols-12 gap-5 overflow-hidden">
        {/* COLUNA ESQUERDA (5 colunas): Notícia em Destaque + Campanhas */}
        <section
          aria-label="Notícias e Campanhas"
          className="col-span-5 flex flex-col gap-5 h-full overflow-hidden"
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
                  className="px-3 py-1 rounded-full text-xs font-bold uppercase tracking-wider shadow"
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
                <span className="text-xs text-slate-400 font-mono">
                  {noticiaIndex + 1} de {noticias.length}
                </span>
              )}
            </div>

            {/* Imagem da Notícia */}
            <div className="relative w-full h-48 my-2 rounded-xl overflow-hidden bg-slate-900/80 border border-white/10 shrink-0">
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
              <h2 className="text-xl xl:text-2xl font-bold text-white leading-snug line-clamp-2">
                {noticiaAtual?.titulo || 'Nenhuma notícia publicada no momento'}
              </h2>
              <p className="text-sm xl:text-base text-slate-300 mt-2 line-clamp-3 leading-relaxed font-normal">
                {noticiaAtual?.descricao ||
                  'Novas informações e atualizações das concessionárias serão exibidas em breve.'}
              </p>
            </div>

            {/* Indicador de paginação de notícias */}
            {noticias.length > 1 && (
              <div className="flex gap-1.5 mt-3 pt-2 border-t border-white/10">
                {noticias.map((_, idx) => (
                  <div
                    key={idx}
                    className={`h-1.5 rounded-full transition-all duration-300 ${
                      idx === noticiaIndex ? 'w-8 bg-sky-400' : 'w-2 bg-slate-700'
                    }`}
                  />
                ))}
              </div>
            )}
          </article>

          {/* Card Campanhas Institucionais (Rotativa a cada 12s) */}
          <article
            className="h-56 rounded-2xl p-4 flex gap-4 items-center relative overflow-hidden border border-emerald-500/30 shadow-xl backdrop-blur-md"
            style={{
              background: 'linear-gradient(135deg, rgba(6, 78, 59, 0.4), rgba(15, 23, 42, 0.8))',
            }}
          >
            {/* Foto / Imagem da Campanha */}
            <div className="w-44 h-full rounded-xl overflow-hidden bg-slate-900/90 border border-white/10 shrink-0 relative">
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
                <span className="px-2.5 py-0.5 rounded-full text-[11px] font-bold bg-emerald-500/20 text-emerald-300 border border-emerald-500/40 uppercase tracking-wider flex items-center gap-1">
                  <Award className="w-3 h-3" aria-hidden="true" />
                  Campanha • {campanhaAtual?.tipo || 'Institucional'}
                </span>
                {campanhas.length > 1 && (
                  <span className="text-[11px] text-slate-400 font-mono">
                    {campanhaIndex + 1}/{campanhas.length}
                  </span>
                )}
              </div>
              <h3 className="text-lg font-bold text-white leading-tight line-clamp-2">
                {campanhaAtual?.titulo || 'Campanhas Allma Milazzo'}
              </h3>
              <p className="text-xs xl:text-sm text-slate-300 mt-1.5 line-clamp-3 leading-relaxed">
                {campanhaAtual?.descricao || 'Cuidar de você é o nosso maior compromisso diário.'}
              </p>
            </div>
          </article>
        </section>

        {/* COLUNA CENTRAL (4 colunas): Mural de Comunicados (Urgentes, Importantes e Normais) */}
        <section
          aria-label="Comunicados e Avisos"
          className="col-span-4 rounded-2xl p-5 flex flex-col border border-white/10 shadow-2xl backdrop-blur-md overflow-hidden"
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
              comunicados.slice(0, 3).map((item) => {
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
                          className={`px-2.5 py-0.5 rounded-md text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 ${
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
                          <span className="text-[11px] text-slate-400">
                            Até {new Date(item.validade).toLocaleDateString('pt-BR')}
                          </span>
                        )}
                      </div>

                      {/* Título */}
                      <h3
                        className={`text-base xl:text-lg font-bold leading-snug line-clamp-2 ${
                          isUrgente ? 'text-rose-100 font-extrabold' : 'text-white'
                        }`}
                      >
                        {item.titulo}
                      </h3>

                      {/* Mensagem */}
                      <p className="text-xs xl:text-sm text-slate-300 mt-1.5 line-clamp-3 leading-relaxed">
                        {item.mensagem}
                      </p>
                    </div>

                    <div className="pt-2 border-t border-white/5 flex items-center justify-between text-[11px] text-slate-400">
                      <span>Refeitório & Setores</span>
                      <span>Grupo Allma Milazzo</span>
                    </div>
                  </article>
                )
              })
            )}
          </div>
        </section>

        {/* COLUNA DIREITA (3 colunas): Aniversariantes do Mês com Fotos e Sem Ano */}
        <section
          aria-label="Aniversariantes do Mês"
          className="col-span-3 rounded-2xl p-5 flex flex-col border border-white/10 shadow-2xl backdrop-blur-md overflow-hidden"
          style={{
            background: 'linear-gradient(180deg, rgba(30, 41, 59, 0.85), rgba(15, 23, 42, 0.95))',
          }}
        >
          {/* Cabeçalho Aniversariantes */}
          <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-lg bg-pink-500/20 border border-pink-500/40 flex items-center justify-center text-pink-400 shadow">
                <Cake className="w-5 h-5" aria-hidden="true" />
              </div>
              <div>
                <h2 className="text-lg font-bold text-white uppercase tracking-wide">
                  Aniversariantes
                </h2>
                <p className="text-xs text-pink-300 font-medium">Mês de {mesCapitalizado}</p>
              </div>
            </div>
            <span className="text-xs px-2.5 py-1 rounded-full bg-pink-500/20 border border-pink-500/30 text-pink-300 font-bold">
              {aniversariantes.length}
            </span>
          </div>

          {/* Lista de Aniversariantes do Mês Atual (Apenas com Autorização e Ordenados por Dia) */}
          <div className="flex-1 flex flex-col gap-2.5 overflow-hidden">
            {aniversariantes.length === 0 ? (
              <div className="flex-1 flex flex-col items-center justify-center text-slate-400 text-center p-4 border border-dashed border-white/10 rounded-xl">
                <Cake className="w-10 h-10 mb-2 text-pink-400/50" aria-hidden="true" />
                <p className="text-sm font-medium">
                  Nenhum aniversariante registrado para este mês.
                </p>
                <p className="text-xs text-slate-500 mt-1">
                  Parabéns antecipado a todos os nossos colegas!
                </p>
              </div>
            ) : (
              aniversariantes.slice(0, 5).map((aniv) => {
                // Extrai apenas o dia da data de nascimento YYYY-MM-DD (sem expor o ano de nascimento)
                const diaNasc = aniv.nascimento ? aniv.nascimento.split('T')[0].split('-')[2] : '--'
                const fotoSrc = getPbImageUrl(aniv, aniv.foto, aniv.foto_url)

                return (
                  <article
                    key={aniv.id}
                    className="flex items-center gap-3 p-2.5 rounded-xl bg-slate-800/60 border border-white/10 hover:border-pink-500/40 transition-all shadow-sm"
                  >
                    {/* Badge do Dia de Aniversário */}
                    <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex flex-col items-center justify-center text-white shrink-0 shadow-md">
                      <span className="text-[10px] font-bold uppercase tracking-wider leading-none">
                        DIA
                      </span>
                      <span className="text-lg font-black leading-tight">{diaNasc}</span>
                    </div>

                    {/* Foto do Aniversariante */}
                    <div className="w-11 h-11 rounded-full overflow-hidden bg-slate-700 border-2 border-pink-400/60 shrink-0">
                      {fotoSrc ? (
                        <img src={fotoSrc} alt={aniv.nome} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-slate-300 font-bold text-sm bg-slate-700">
                          {aniv.nome.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>

                    {/* Dados: Nome e Setor (sem o ano) */}
                    <div className="min-w-0 flex-1">
                      <h3 className="text-sm font-bold text-white truncate leading-snug">
                        {aniv.nome}
                      </h3>
                      <p className="text-xs text-slate-400 truncate">{aniv.setor}</p>
                    </div>
                  </article>
                )
              })
            )}

            {aniversariantes.length > 5 && (
              <div className="text-center text-xs text-pink-300 font-medium py-1">
                + {aniversariantes.length - 5} colegas comemorando neste mês!
              </div>
            )}
          </div>

          {/* Mensagem de felicitações */}
          <div className="mt-3 p-3 rounded-xl bg-pink-950/30 border border-pink-500/20 flex items-center gap-2 shrink-0">
            <Heart className="w-4 h-4 text-pink-400 shrink-0" aria-hidden="true" />
            <p className="text-[11px] text-pink-200 leading-tight">
              O Grupo Allma Milazzo deseja muitas felicidades e realizações a cada um de vocês!
            </p>
          </div>
        </section>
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
          <span>Otimizado Full HD (1920×1080)</span>
          <span>•</span>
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
