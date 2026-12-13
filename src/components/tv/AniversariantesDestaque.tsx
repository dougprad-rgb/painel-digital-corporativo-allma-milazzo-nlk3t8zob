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
  /** Altura MÁXIMA da foto: dentro da linha ela encolhe sozinha se faltar espaço */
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
 * A foto é sempre um quadrado (ver aspectRatio inline no card): a flexibilidade
 * para absorver falta de altura está na área ao redor, nunca no formato dela.
 */
const FAIXAS: FaixaLayout[] = [
  {
    ate: 4,
    colunas: 2,
    foto: 'max-h-56',
    nome: 'text-xl',
    setor: 'text-base',
    iniciais: 'text-5xl',
    selo: 'text-[11px]',
  },
  {
    ate: 6,
    colunas: 3,
    foto: 'max-h-40',
    nome: 'text-lg',
    setor: 'text-sm',
    iniciais: 'text-4xl',
    selo: 'text-[11px]',
  },
  {
    ate: 12,
    colunas: 4,
    foto: 'max-h-32',
    nome: 'text-base',
    setor: 'text-sm',
    iniciais: 'text-3xl',
    selo: 'text-[11px]',
  },
  {
    ate: 24,
    colunas: 6,
    foto: 'max-h-20',
    nome: 'text-sm',
    setor: 'text-xs',
    iniciais: 'text-xl',
    selo: 'text-[10px]',
  },
  {
    ate: 32,
    colunas: 10,
    foto: 'max-h-20',
    nome: 'text-xs',
    setor: 'text-[11px]',
    iniciais: 'text-lg',
    selo: 'text-[9px]',
  },
  {
    ate: 45,
    colunas: 9,
    foto: 'max-h-14',
    nome: 'text-[11px]',
    setor: 'text-[10px]',
    iniciais: 'text-base',
    selo: 'text-[9px]',
  },
  {
    ate: Number.POSITIVE_INFINITY,
    colunas: 10,
    foto: 'max-h-12',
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
          <div
            className="h-full grid gap-3"
            style={{
              gridTemplateColumns: `repeat(${colunas}, minmax(0, 1fr))`,
              gridAutoRows: '1fr',
            }}
          >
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
                  className={`min-w-0 rounded-lg p-2 flex flex-col items-center justify-center text-center gap-2 border shadow-sm relative overflow-hidden transition-all duration-700 ease-in-out ${
                    ehHoje ? 'bg-amber-50 border-amber-300' : 'bg-white border-slate-200'
                  } ${!emZoom ? 'opacity-80' : ''} ${
                    emZoom
                      ? ehHoje
                        ? 'z-10 ring-2 ring-amber-400 shadow-lg'
                        : 'z-10 ring-2 ring-sky-400 shadow-lg'
                      : ''
                  }`}
                  style={{
                    transform: emZoom ? 'scale(1.15)' : 'scale(1)',
                    willChange: 'transform',
                  }}
                >
                  {/* Selo do dia (ou destaque de HOJE) — nunca cortado: fica fora da
                      parte flexível do card, o que encolhe é só a foto */}
                  <span
                    className={`shrink-0 max-w-full truncate whitespace-nowrap px-2 py-0.5 rounded-full ${faixa.selo} font-bold uppercase tracking-wider leading-none ${
                      ehHoje
                        ? 'bg-amber-500 text-white motion-reduce:animate-none'
                        : 'bg-slate-100 text-slate-600 border border-slate-200'
                    }`}
                  >
                    {ehHoje ? `Hoje • dia ${diaNasc}` : `Dia ${diaNasc}`}
                  </span>

                  {/* Foto ou iniciais: altura flexível — ocupa o que sobrar da linha
                      (até o teto da faixa) em vez de ter px fixos, então selo, nome
                      e setor nunca são recortados pelo overflow-hidden do card.
                      O formato é SEMPRE quadrado (aspectRatio inline, imune a
                      conflito de classes) e a imagem usa object-cover com recorte
                      centralizado: preenche o quadro inteiro, sem barras laterais
                      e sem achatar. Cantos arredondados no padrão corporativo. */}
                  <div className="flex-1 min-h-0 w-full flex items-center justify-center">
                    <div
                      className={`h-full ${faixa.foto} max-w-full rounded-lg overflow-hidden bg-slate-200 border border-slate-300`}
                      style={{ aspectRatio: '1 / 1' }}
                    >
                      {fotoSrc ? (
                        <img
                          src={fotoSrc}
                          alt={`Foto de ${aniv.nome}`}
                          width={128}
                          height={128}
                          className="w-full h-full object-cover object-center"
                        />
                      ) : (
                        <div
                          className={`w-full h-full flex items-center justify-center text-white font-bold ${faixa.iniciais} bg-slate-400`}
                        >
                          {aniv.nome.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>
                  </div>

                  {/* Nome e Setor */}
                  <div className="w-full min-w-0 shrink-0">
                    <h3
                      className={`${faixa.nome} font-semibold text-slate-900 truncate leading-snug`}
                    >
                      {aniv.nome}
                    </h3>
                    <p className={`${faixa.setor} text-slate-500 truncate leading-tight`}>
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
      <div className="mt-3 pt-2.5 border-t border-slate-200 flex items-center justify-center gap-2 shrink-0">
        <Heart className="w-4 h-4 text-orange-500 shrink-0" aria-hidden="true" />
        <p className="text-xs xl:text-sm text-slate-600 font-medium leading-tight text-center">
          O Grupo Allma Milazzo deseja muitas felicidades a cada um de vocês!
        </p>
      </div>
    </section>
  )
}
