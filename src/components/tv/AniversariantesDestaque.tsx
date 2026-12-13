import { useEffect, useMemo, useState, type CSSProperties } from 'react'
import { Cake, Heart, PartyPopper } from 'lucide-react'
import { getPbImageUrl } from '@/lib/pb-helpers'
import type { Aniversariante } from '@/types'

interface AniversariantesDestaqueProps {
  aniversariantes: Aniversariante[]
  mesCapitalizado: string
}

interface FaixaLayout {
  /** Limite superior de aniversariantes para esta faixa */
  ate: number
  colunas: number
  /** Teto do lado do card quadrado (px); evita fotos enormes quando há poucas pessoas */
  teto: number
  nome: string
  setor: string
  iniciais: string
  selo: string
}

/** Espaço entre os cards da grade (px), igual ao gap usado no estilo da grade. */
const GAP_PX = 12

/**
 * Faixas de layout calibradas para caber em 1920×1080 (área do mural ~720px de altura
 * e ~1130px de largura). Cada aniversariante vira um card QUADRADO que é a própria
 * foto, de borda a borda, com selo, nome e setor sobrepostos em faixas de gradiente
 * escuro. O lado do quadrado é o menor valor entre a largura e a altura disponíveis
 * por célula (e o teto da faixa), então todos cabem sem rolagem e sem cortes.
 */
const FAIXAS: FaixaLayout[] = [
  {
    ate: 4,
    colunas: 2,
    teto: 280,
    nome: 'text-xl',
    setor: 'text-base',
    iniciais: 'text-5xl',
    selo: 'text-[11px]',
  },
  {
    ate: 6,
    colunas: 3,
    teto: 220,
    nome: 'text-lg',
    setor: 'text-sm',
    iniciais: 'text-4xl',
    selo: 'text-[11px]',
  },
  {
    ate: 12,
    colunas: 4,
    teto: 180,
    nome: 'text-base',
    setor: 'text-sm',
    iniciais: 'text-3xl',
    selo: 'text-[11px]',
  },
  {
    ate: 24,
    colunas: 6,
    teto: 160,
    nome: 'text-sm',
    setor: 'text-xs',
    iniciais: 'text-xl',
    selo: 'text-[10px]',
  },
  {
    ate: 32,
    colunas: 10,
    teto: 999,
    nome: 'text-xs',
    setor: 'text-[11px]',
    iniciais: 'text-lg',
    selo: 'text-[9px]',
  },
  {
    ate: 45,
    colunas: 9,
    teto: 999,
    nome: 'text-[11px]',
    setor: 'text-[10px]',
    iniciais: 'text-base',
    selo: 'text-[9px]',
  },
  {
    ate: Number.POSITIVE_INFINITY,
    colunas: 10,
    teto: 999,
    nome: 'text-[11px]',
    setor: 'text-[10px]',
    iniciais: 'text-sm',
    selo: 'text-[9px]',
  },
]

/**
 * Extrai apenas o DIA (dois dígitos) de uma data de nascimento.
 * O PocketBase devolve campos "date" como "2025-03-12 00:00:00.000Z"
 * (com espaço, não "T"), então a hora nunca pode entrar no selo da TV.
 */
function extrairDia(nascimento: string | undefined): string {
  const match = nascimento?.match(/^\d{4}-(\d{2})-(\d{2})/)
  return match ? match[2] : '--'
}

/**
 * Escolhe a faixa de layout que mostra TODOS os aniversariantes do mês de uma só vez.
 */
function escolherFaixa(total: number): FaixaLayout {
  return FAIXAS.find((faixa) => total <= faixa.ate) ?? FAIXAS[FAIXAS.length - 1]
}

/** Intervalo do ciclo de zoom (ms): cada aniversariante fica em destaque este tempo. */
const INTERVALO_ZOOM_MS = 6000

export default function AniversariantesDestaque({
  aniversariantes,
  mesCapitalizado,
}: AniversariantesDestaqueProps) {
  const total = aniversariantes.length
  const faixa = escolherFaixa(total)
  const colunas = faixa.colunas
  const linhas = Math.max(1, Math.ceil(total / colunas))
  const diaHoje = new Date().getDate()

  // Ferramenta de zoom rotativa: um aniversariante por vez em destaque, ciclando
  // pela lista inteira do mês. A grade com todos permanece sempre visível.
  const [indiceZoom, setIndiceZoom] = useState(0)

  useEffect(() => {
    if (total === 0) return

    setIndiceZoom((atual) => (atual >= total ? 0 : atual))

    const timer = window.setInterval(() => {
      setIndiceZoom((atual) => (atual + 1) % total)
    }, INTERVALO_ZOOM_MS)

    return () => window.clearInterval(timer)
  }, [total])

  // Ordem do ciclo de zoom: aniversariantes do dia atual primeiro, depois a ordem da lista
  const ordemZoom = useMemo(() => {
    const hoje = aniversariantes.filter((a) => parseInt(extrairDia(a.nascimento), 10) === diaHoje)
    const outros = aniversariantes.filter((a) => parseInt(extrairDia(a.nascimento), 10) !== diaHoje)
    return [...hoje, ...outros]
  }, [aniversariantes, diaHoje])

  const indiceValido = total === 0 ? 0 : Math.min(indiceZoom, total - 1)
  const idEmZoom = ordemZoom[indiceValido]?.id ?? null

  // Lado do card quadrado: o menor entre a largura da célula, a altura da célula e o teto.
  // O contêiner (containerType: size) fornece as medidas em cqw/cqh.
  const ladoCard = `min(calc((100cqw - ${(colunas - 1) * GAP_PX}px) / ${colunas}), calc((100cqh - ${(linhas - 1) * GAP_PX}px) / ${linhas}), ${faixa.teto}px)`

  const estiloGrade = {
    gridTemplateColumns: `repeat(${colunas}, ${ladoCard})`,
    gridAutoRows: ladoCard,
    gap: `${GAP_PX}px`,
    '--lado-card': ladoCard,
  } as CSSProperties

  return (
    <section
      aria-label={`Aniversariantes do mês de ${mesCapitalizado}`}
      className="col-span-6 h-full rounded-xl p-5 flex flex-col bg-white border border-slate-300 shadow-lg relative overflow-hidden"
    >
      {/* Cabeçalho da Seção Principal */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-11 h-11 rounded-lg bg-sky-800 flex items-center justify-center text-white">
            <Cake className="w-6 h-6" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-lg font-bold text-slate-900 uppercase tracking-wide leading-tight">
              Aniversariantes
            </h2>
            <p className="text-sm text-sky-800 font-semibold">
              Mês de {mesCapitalizado} • Nossos homenageados
            </p>
          </div>
        </div>
        <span className="text-sm px-3 py-1.5 rounded-md bg-sky-50 border border-sky-200 text-sky-900 font-bold">
          {total} {total === 1 ? 'aniversariante' : 'aniversariantes'}
        </span>
      </div>

      {/* Mural Completo: todos de uma vez, ordenados pelo dia, sem ano e sem cortes.
          A folga interna acomoda o crescimento do card em zoom sem recortá-lo nas bordas. */}
      <div className="flex-1 min-h-0 p-7">
        {total === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-500 text-center p-6 border border-dashed border-slate-300 rounded-lg gap-3">
            <PartyPopper className="w-14 h-14 text-slate-300" aria-hidden="true" />
            <p className="text-lg font-semibold">
              Nenhum aniversariante registrado para o mês de {mesCapitalizado}.
            </p>
            <p className="text-sm text-slate-400">
              Os colegas que autorizarem a divulgação aparecerão aqui automaticamente.
            </p>
          </div>
        ) : (
          <div className="h-full w-full" style={{ containerType: 'size' }}>
            <div className="h-full w-full grid place-content-center" style={estiloGrade}>
              {aniversariantes.map((aniv) => {
                // Apenas o DIA do nascimento (nunca o ano, nunca a hora)
                const diaNasc = extrairDia(aniv.nascimento)
                const ehHoje = parseInt(diaNasc, 10) === diaHoje
                const fotoSrc = getPbImageUrl(aniv, aniv.foto, aniv.foto_url)
                const emZoom = aniv.id === idEmZoom

                return (
                  <article
                    key={aniv.id}
                    title={`${aniv.nome} • ${aniv.setor || ''}`}
                    className={`relative overflow-hidden rounded-lg bg-slate-700 transition-all duration-700 ease-in-out ${
                      ehHoje ? 'ring-2 ring-amber-500' : ''
                    } ${
                      emZoom
                        ? `z-10 shadow-xl ${ehHoje ? 'ring-amber-400' : 'ring-2 ring-sky-400'}`
                        : ''
                    }`}
                    style={{
                      width: 'var(--lado-card)',
                      height: 'var(--lado-card)',
                      transform: emZoom ? 'scale(1.15)' : 'scale(1)',
                      willChange: 'transform',
                    }}
                  >
                    {/* Foto de borda a borda: quadrado, object-cover (sem distorção, sem barras) */}
                    {fotoSrc ? (
                      <img
                        src={fotoSrc}
                        alt={`Foto de ${aniv.nome}`}
                        width={256}
                        height={256}
                        className="absolute inset-0 w-full h-full object-cover object-[50%_25%]"
                      />
                    ) : (
                      <div
                        className={`absolute inset-0 flex items-center justify-center text-white font-bold ${faixa.iniciais} bg-slate-400`}
                        aria-hidden="true"
                      >
                        {aniv.nome.slice(0, 2).toUpperCase()}
                      </div>
                    )}

                    {/* Gradiente escuro na base: garante contraste para o texto sobre a foto */}
                    <div
                      className="absolute inset-x-0 bottom-0 h-1/2 bg-gradient-to-t from-black/85 via-black/50 to-transparent pointer-events-none"
                      aria-hidden="true"
                    />

                    {/* Selo do dia (ou destaque de HOJE) sobreposto no topo */}
                    <span
                      className={`absolute top-1.5 left-1.5 max-w-[calc(100%-0.75rem)] whitespace-nowrap px-1.5 py-0.5 rounded-full ${faixa.selo} font-bold uppercase tracking-wide leading-none shadow-sm ${
                        ehHoje ? 'bg-amber-500 text-white' : 'bg-white/90 text-slate-800'
                      }`}
                    >
                      {ehHoje ? `Hoje • dia ${diaNasc}` : `Dia ${diaNasc}`}
                    </span>

                    {/* Nome e Setor sobrepostos na base */}
                    <div className="absolute inset-x-0 bottom-0 px-1.5 pb-1.5 pt-4 min-w-0 text-left">
                      <h3
                        className={`${faixa.nome} font-semibold text-white truncate leading-snug drop-shadow`}
                      >
                        {aniv.nome}
                      </h3>
                      <p
                        className={`${faixa.setor} text-slate-200 truncate leading-tight drop-shadow`}
                      >
                        {aniv.setor}
                      </p>
                    </div>
                  </article>
                )
              })}
            </div>
          </div>
        )}
      </div>

      {/* Mensagem de felicitações */}
      <div className="mt-3 pt-2.5 border-t border-slate-200 flex items-center justify-center gap-2 shrink-0">
        <Heart className="w-4 h-4 text-orange-500 shrink-0" aria-hidden="true" />
        <p className="text-xs xl:text-sm text-slate-600 font-medium leading-tight text-center">
          O Grupo Allma Milazzo deseja muitas felicidades a cada um de vocês!
        </p>
      </div>
    </section>
  )
}
