import { useEffect, useMemo, useState } from 'react'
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
  foto: string
  nome: string
  setor: string
  iniciais: string
  selo: string
}

/**
 * Faixas de layout calibradas para caber em 1920×1080 (área do mural ~720px de altura
 * e ~1130px de largura, ~60% da tela). A altura é a restrição que define o tamanho
 * das fotos. Quanto mais gente, menores as fotos e os textos, mas todos
 * continuam visíveis sem rolagem e sem cortes no overflow-hidden dos cards.
 */
const FAIXAS: FaixaLayout[] = [
  {
    ate: 4,
    colunas: 2,
    foto: 'w-56 h-56',
    nome: 'text-xl',
    setor: 'text-base',
    iniciais: 'text-5xl',
    selo: 'text-[11px]',
  },
  {
    ate: 6,
    colunas: 3,
    foto: 'w-40 h-40',
    nome: 'text-lg',
    setor: 'text-sm',
    iniciais: 'text-4xl',
    selo: 'text-[11px]',
  },
  {
    ate: 12,
    colunas: 4,
    foto: 'w-32 h-32',
    nome: 'text-base',
    setor: 'text-sm',
    iniciais: 'text-3xl',
    selo: 'text-[11px]',
  },
  {
    ate: 24,
    colunas: 6,
    foto: 'w-20 h-20',
    nome: 'text-sm',
    setor: 'text-xs',
    iniciais: 'text-xl',
    selo: 'text-[10px]',
  },
  {
    ate: 32,
    colunas: 8,
    foto: 'w-16 h-16',
    nome: 'text-xs',
    setor: 'text-[11px]',
    iniciais: 'text-lg',
    selo: 'text-[9px]',
  },
  {
    ate: 45,
    colunas: 9,
    foto: 'w-14 h-14',
    nome: 'text-[11px]',
    setor: 'text-[10px]',
    iniciais: 'text-base',
    selo: 'text-[9px]',
  },
  {
    ate: Number.POSITIVE_INFINITY,
    colunas: 10,
    foto: 'w-12 h-12',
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
  const diaHoje = new Date().getDate()

  // Ferramenta de zoom rotativa: um aniversariante por vez em destaque, ciclando
  // pela lista inteira do mês. A grid com todos permanece sempre visível.
  const [indiceZoom, setIndiceZoom] = useState(0)

  useEffect(() => {
    if (total === 0) return

    setIndiceZoom((atual) => (atual >= total ? 0 : atual))

    const timer = window.setInterval(() => {
      setIndiceZoom((atual) => {
        if (total === 0) return 0
        return (atual + 1) % total
      })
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

  return (
    <section
      aria-label={`Aniversariantes do mês de ${mesCapitalizado}`}
      className="col-span-6 h-full rounded-2xl p-5 flex flex-col border-2 border-pink-500/40 shadow-2xl shadow-pink-950/40 backdrop-blur-md relative"
      style={{
        background: 'linear-gradient(160deg, rgba(80, 7, 60, 0.55), rgba(15, 23, 42, 0.95) 60%)',
      }}
    >
      {/* Cabeçalho da Seção Principal */}
      <div className="flex items-center justify-between pb-3 border-b border-white/10 mb-3 shrink-0">
        <div className="flex items-center gap-3">
          <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-pink-500 to-rose-600 flex items-center justify-center text-white shadow-lg shadow-pink-900/50">
            <Cake className="w-7 h-7" aria-hidden="true" />
          </div>
          <div>
            <h2 className="text-2xl font-black text-white uppercase tracking-wide leading-tight">
              Aniversariantes
            </h2>
            <p className="text-sm text-pink-300 font-semibold">
              Mês de {mesCapitalizado} • Nossos homenageados
            </p>
          </div>
        </div>
        <span className="text-sm px-3 py-1.5 rounded-full bg-pink-500/20 border border-pink-500/40 text-pink-200 font-black">
          {total} {total === 1 ? 'aniversariante' : 'aniversariantes'}
        </span>
      </div>

      {/* Mural Completo: todos de uma vez, ordenados pelo dia, sem ano e sem cortes.
          A folga interna acomoda o crescimento do card em zoom sem recortá-lo nas bordas. */}
      <div className="flex-1 min-h-0 p-7">
        {total === 0 ? (
          <div className="h-full flex flex-col items-center justify-center text-slate-300 text-center p-6 border border-dashed border-pink-500/30 rounded-xl gap-3">
            <PartyPopper className="w-16 h-16 text-pink-400/60" aria-hidden="true" />
            <p className="text-lg font-semibold">
              Nenhum aniversariante registrado para o mês de {mesCapitalizado}.
            </p>
            <p className="text-sm text-slate-400">
              Os colegas que autorizarem a divulgação aparecerão aqui automaticamente.
            </p>
          </div>
        ) : (
          <div
            className="h-full grid gap-3"
            style={{
              gridTemplateColumns: `repeat(${colunas}, minmax(0, 1fr))`,
              gridAutoRows: '1fr',
            }}
          >
            {aniversariantes.map((aniv, indice) => {
              // Apenas o DIA do nascimento (nunca o ano, nunca a hora)
              const diaNasc = extrairDia(aniv.nascimento)
              const ehHoje = parseInt(diaNasc, 10) === diaHoje
              const fotoSrc = getPbImageUrl(aniv, aniv.foto, aniv.foto_url)
              const emZoom = aniv.id === idEmZoom

              return (
                <article
                  key={aniv.id}
                  title={`${aniv.nome} • ${aniv.setor || ''}`}
                  className={`min-w-0 rounded-2xl p-2 flex flex-col items-center justify-center text-center gap-2 border shadow-lg relative overflow-hidden transition-all duration-700 ease-in-out ${
                    ehHoje
                      ? 'bg-gradient-to-b from-amber-500/25 to-pink-950/40 border-amber-400'
                      : 'bg-slate-800/70 border-pink-500/20'
                  } ${!emZoom ? 'opacity-80 saturate-[0.85]' : ''} ${
                    emZoom
                      ? ehHoje
                        ? 'z-10 ring-4 ring-amber-300 shadow-2xl shadow-amber-300/50'
                        : 'z-10 ring-4 ring-pink-300 shadow-2xl shadow-pink-300/50'
                      : ehHoje
                        ? 'ring-2 ring-amber-400/70'
                        : ''
                  }`}
                  style={{
                    transform: emZoom ? 'scale(1.15)' : 'scale(1)',
                    willChange: 'transform',
                  }}
                >
                  {/* Selo do dia (ou destaque de HOJE) */}
                  <span
                    className={`max-w-full truncate whitespace-nowrap px-2 py-0.5 rounded-full ${faixa.selo} font-black uppercase tracking-wider leading-none ${
                      ehHoje
                        ? 'bg-amber-400 text-slate-950 animate-pulse motion-reduce:animate-none'
                        : 'bg-pink-500/25 text-pink-200 border border-pink-500/40'
                    }`}
                  >
                    {ehHoje ? `Hoje • dia ${diaNasc}` : `Dia ${diaNasc}`}
                  </span>

                  {/* Foto ou iniciais (sem ano de nascimento em qualquer ponto) */}
                  <div
                    className={`${faixa.foto} rounded-full overflow-hidden bg-slate-700 border-2 border-pink-400/70 shrink-0`}
                  >
                    {fotoSrc ? (
                      <img
                        src={fotoSrc}
                        alt={`Foto de ${aniv.nome}`}
                        width={128}
                        height={128}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div
                        className={`w-full h-full flex items-center justify-center text-slate-200 font-black ${faixa.iniciais} bg-slate-700`}
                      >
                        {aniv.nome.slice(0, 2).toUpperCase()}
                      </div>
                    )}
                  </div>

                  {/* Nome e Setor */}
                  <div className="w-full min-w-0">
                    <h3 className={`${faixa.nome} font-bold text-white truncate leading-snug`}>
                      {aniv.nome}
                    </h3>
                    <p className={`${faixa.setor} text-pink-200/80 truncate leading-tight`}>
                      {aniv.setor}
                    </p>
                  </div>
                </article>
              )
            })}
          </div>
        )}
      </div>

      {/* Mensagem de felicitações */}
      <div className="mt-3 pt-2.5 border-t border-white/10 flex items-center justify-center gap-2 shrink-0">
        <Heart className="w-4 h-4 text-pink-400 shrink-0" aria-hidden="true" />
        <p className="text-xs xl:text-sm text-pink-200 font-medium leading-tight text-center">
          O Grupo Allma Milazzo deseja muitas felicidades a cada um de vocês!
        </p>
      </div>
    </section>
  )
}
