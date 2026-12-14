import { useEffect, useMemo, useState } from 'react'
import { Cake, Heart, PartyPopper } from 'lucide-react'
import { getPbImageUrl } from '@/lib/pb-helpers'
import { MarqueeHorizontal } from './texto-rotativo'
import type { Aniversariante } from '@/types'
import {
  GAP_PX,
  MOLDURA_PX,
  calcularArranjo,
  tipografiaPorCelula,
  useTamanhoMedido,
} from './grade-aniversariantes'

interface AniversariantesDestaqueProps {
  aniversariantes: Aniversariante[]
  mesCapitalizado: string
}

/**
 * Os cards são a própria foto, de borda a borda, com selo, nome e setor sobrepostos
 * em faixas de gradiente escuro. O arranjo de colunas × linhas é calculado a partir
 * da quantidade de aniversariantes e da área medida do mural (ver grade-aniversariantes.ts).
 * A grade é um flex com quebra de linha e justify-content: center, então a última linha
 * incompleta fica centralizada sem quebrar as linhas completas.
 */

/**
 * Extrai apenas o DIA (dois dígitos) de uma data de nascimento.
 * O PocketBase devolve campos "date" como "2025-03-12 00:00:00.000Z"
 * (com espaço, não "T"), então a hora nunca pode entrar no selo da TV.
 */
function extrairDia(nascimento: string | undefined): string {
  const match = nascimento?.match(/^\d{4}-(\d{2})-(\d{2})/)
  return match ? match[2] : '--'
}

/** Intervalo do ciclo de zoom (ms): cada aniversariante fica em destaque este tempo. */
const INTERVALO_ZOOM_MS = 6000

export default function AniversariantesDestaque({
  aniversariantes,
  mesCapitalizado,
}: AniversariantesDestaqueProps) {
  const total = aniversariantes.length
  const diaHoje = new Date().getDate()

  // Área do mural medida (o wrapper inclui a moldura inset-7 que a grade não usa)
  const medida = useTamanhoMedido<HTMLDivElement>()
  const arranjo = useMemo(
    () =>
      calcularArranjo(
        Math.max(1, total),
        Math.max(0, medida.largura - MOLDURA_PX),
        Math.max(0, medida.altura - MOLDURA_PX),
      ),
    [total, medida.largura, medida.altura],
  )
  const tipo = tipografiaPorCelula(arranjo.celulaLargura)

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

  // Largura de cada card em porcentagem: c colunas com o gap entre elas ocupam a caixa.
  // O 1px a menos por card evita que arredondamento de subpixel quebre uma linha extra.
  const larguraCard = `calc((100% - ${(arranjo.colunas - 1) * GAP_PX}px) / ${arranjo.colunas} - 1px)`

  const estiloGrade = {
    width: `${arranjo.caixaLargura}px`,
    height: `${arranjo.caixaAltura}px`,
    gap: `${GAP_PX}px`,
  }

  return (
    <section
      aria-label={`Aniversariantes do mês de ${mesCapitalizado}`}
      className="flex-[3] min-w-0 h-full rounded-xl p-5 flex flex-col bg-white border border-slate-300 shadow-lg relative overflow-hidden"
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
      <div ref={medida.ref} className="flex-1 min-h-0 relative">
        {total === 0 ? (
          <div className="absolute inset-7 flex flex-col items-center justify-center text-slate-500 text-center p-6 border border-dashed border-slate-300 rounded-lg gap-3">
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
            className="absolute inset-7 flex flex-wrap content-center justify-center"
            style={estiloGrade}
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
                  className={`relative shrink-0 overflow-hidden rounded-lg bg-slate-700 transition-all duration-700 ease-in-out ${
                    ehHoje ? 'ring-2 ring-amber-500' : ''
                  } ${
                    emZoom
                      ? `z-10 shadow-xl ${ehHoje ? 'ring-amber-400' : 'ring-2 ring-sky-400'}`
                      : ''
                  }`}
                  style={{
                    width: larguraCard,
                    height: `${arranjo.celulaAltura}px`,
                    transform: emZoom ? 'scale(1.15)' : 'scale(1)',
                    willChange: 'transform',
                  }}
                >
                  {/* Foto de borda a borda: object-cover (sem distorção, sem barras) */}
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
                      className={`absolute inset-0 flex items-center justify-center text-white font-bold ${tipo.iniciais} bg-slate-400`}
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
                    className={`absolute top-1.5 left-1.5 max-w-[calc(100%-0.75rem)] whitespace-nowrap px-1.5 py-0.5 rounded-full ${tipo.selo} font-bold uppercase tracking-wide leading-none shadow-sm ${
                      ehHoje ? 'bg-amber-500 text-white' : 'bg-white/90 text-slate-800'
                    }`}
                  >
                    {ehHoje ? `Hoje • dia ${diaNasc}` : `Dia ${diaNasc}`}
                  </span>

                  {/* Nome e Setor sobrepostos na base — sem corte permanente: nomes/setores
                      longos deslizam sozinhos (não há mouse nem teclado na TV) */}
                  <div className="absolute inset-x-0 bottom-0 px-1.5 pb-1.5 pt-4 min-w-0 text-left">
                    <MarqueeHorizontal
                      texto={aniv.nome}
                      duracaoMs={INTERVALO_ZOOM_MS}
                      className="text-white"
                    >
                      <h3 className={`${tipo.nome} font-semibold leading-snug drop-shadow`}>
                        {aniv.nome}
                      </h3>
                    </MarqueeHorizontal>
                    <MarqueeHorizontal
                      texto={aniv.setor || ''}
                      duracaoMs={INTERVALO_ZOOM_MS}
                      className="text-slate-200"
                    >
                      <p className={`${tipo.setor} leading-tight drop-shadow`}>{aniv.setor}</p>
                    </MarqueeHorizontal>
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
