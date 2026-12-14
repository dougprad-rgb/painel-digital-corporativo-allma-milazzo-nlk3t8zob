import { useEffect, useMemo, useState, type ReactNode } from 'react'
import { AlertTriangle, Award, Info, Megaphone, Newspaper, Shield } from 'lucide-react'
import { getPbImageUrl } from '@/lib/pb-helpers'
import { RolagemVertical } from './texto-rotativo'
import { montarItensMural, type ItemMural } from '@/lib/tv-mural'
import type { Campanha, Comunicado, Noticia } from '@/types'

/** Tempo que cada tópico (comunicado, notícia ou campanha) permanece na tela (ms). */
const INTERVALO_TOPICO_MS = 8000

interface MuralAvisosProps {
  comunicados: Comunicado[]
  campanhas: Campanha[]
  noticias: Noticia[]
}

/**
 * Card "Mural de Avisos": carrossel que passa por cada comunicado ativo, notícia ativa e
 * campanha ativa, um por vez, com transição suave, barra de progresso e contador de posição.
 * Texto longo rola sozinho dentro do card (RolagemVertical): nada fica truncado com "…"
 * e nada depende de mouse, teclado ou rolagem manual — o painel fica 24h em uma TV.
 */
export default function MuralAvisos({ comunicados, campanhas, noticias }: MuralAvisosProps) {
  const itens = useMemo(
    () => montarItensMural(comunicados, campanhas, noticias),
    [comunicados, campanhas, noticias],
  )
  const total = itens.length

  const [indice, setIndice] = useState(0)

  // Avança um tópico a cada intervalo; reinicia só quando a quantidade de tópicos muda
  useEffect(() => {
    if (total <= 1) return
    const timer = window.setInterval(() => {
      setIndice((atual) => (atual + 1) % total)
    }, INTERVALO_TOPICO_MS)
    return () => window.clearInterval(timer)
  }, [total])

  const indiceValido = total === 0 ? 0 : indice % total
  const item: ItemMural | undefined = itens[indiceValido]

  return (
    <section
      aria-label="Mural de Avisos"
      className="flex-[2] min-w-0 h-full rounded-xl p-5 flex flex-col bg-white border border-slate-300 shadow-lg overflow-hidden"
    >
      {/* Cabeçalho da seção */}
      <div className="flex items-center justify-between pb-3 border-b border-slate-200 mb-3 shrink-0">
        <h2 className="flex items-center gap-2.5 text-lg font-bold uppercase tracking-wide text-orange-700 leading-tight">
          <Megaphone className="w-6 h-6 shrink-0" aria-hidden="true" />
          Mural de Avisos
        </h2>
        {total > 0 && (
          <span className="text-sm px-3 py-1.5 rounded-md bg-orange-50 border border-orange-200 text-orange-900 font-bold tabular-nums shrink-0">
            {indiceValido + 1}/{total}
          </span>
        )}
      </div>

      {/* Tópico atual do carrossel */}
      <div className="flex-1 min-h-0 flex flex-col justify-center overflow-hidden">
        {!item ? (
          <div className="flex-1 flex flex-col items-center justify-center text-slate-500 text-center p-6 border border-dashed border-slate-300 rounded-lg gap-2">
            <Info className="w-12 h-12 text-slate-300" aria-hidden="true" />
            <p className="text-lg font-semibold">Nenhum aviso ativo no momento.</p>
            <p className="text-sm text-slate-400">
              Novos comunicados, notícias e campanhas aparecerão automaticamente aqui.
            </p>
          </div>
        ) : (
          <div
            key={item.chave}
            className="animate-fade-in motion-reduce:animate-none min-h-0 flex-1 flex flex-col"
          >
            {item.tipo === 'comunicado' ? (
              <ComunicadoTopico comunicado={item.comunicado} />
            ) : item.tipo === 'noticia' ? (
              <NoticiaTopico noticia={item.noticia} />
            ) : (
              <CampanhaTopico campanha={item.campanha} />
            )}
          </div>
        )}
      </div>

      {/* Barra de progresso do tópico atual (oculta com movimento reduzido; o contador continua) */}
      {total > 0 && (
        <div className="mt-3 pt-2.5 border-t border-slate-200 shrink-0" aria-hidden="true">
          <div className="h-1.5 rounded-full bg-slate-200 overflow-hidden motion-reduce:hidden">
            <div
              key={indiceValido}
              className="h-full w-full bg-orange-500 origin-left animate-barra-progresso"
              style={{ animationDuration: `${INTERVALO_TOPICO_MS}ms` }}
            />
          </div>
        </div>
      )}
    </section>
  )
}

function ComunicadoTopico({ comunicado }: { comunicado: Comunicado }) {
  const isUrgente = comunicado.prioridade === 'urgente'
  const isImportante = comunicado.prioridade === 'importante'

  return (
    <article
      className={`rounded-lg bg-slate-50 p-5 border border-slate-200 border-l-8 flex-1 min-h-0 flex flex-col ${
        isUrgente ? 'border-l-red-600' : isImportante ? 'border-l-amber-500' : 'border-l-slate-300'
      }`}
    >
      <div className="flex items-center justify-between gap-2 mb-2 shrink-0">
        <span
          className={`px-2.5 py-1 rounded text-sm font-bold uppercase tracking-wider flex items-center gap-1.5 ${
            isUrgente
              ? 'bg-red-600 text-white'
              : isImportante
                ? 'bg-amber-500 text-amber-950'
                : 'bg-slate-200 text-slate-700'
          }`}
        >
          {isUrgente && <AlertTriangle className="w-4 h-4" aria-hidden="true" />}
          {isImportante && <Info className="w-4 h-4" aria-hidden="true" />}
          {comunicado.prioridade}
        </span>
        {comunicado.validade && (
          <span className="text-sm text-slate-500 tabular-nums shrink-0">
            Até {new Date(comunicado.validade).toLocaleDateString('pt-BR')}
          </span>
        )}
      </div>

      {/* Título + mensagem completos: rodam sozinhos quando não cabem — sem "…" permanente */}
      <RolagemVertical className="flex-1 min-h-0 mt-2" duracaoMs={INTERVALO_TOPICO_MS}>
        <h3
          className={`text-2xl xl:text-3xl font-bold leading-snug ${
            isUrgente ? 'text-red-800' : 'text-slate-900'
          }`}
        >
          {comunicado.titulo}
        </h3>
        <p className="text-lg xl:text-xl text-slate-600 mt-2 leading-relaxed">
          {comunicado.mensagem}
        </p>
      </RolagemVertical>
    </article>
  )
}

/**
 * Faixa da imagem 16:9 com altura LIMITADA (40% do tópico): a imagem nunca esmaga o
 * texto. O par título+descrição rola sozinho quando não cabe — completo, sem "…".
 */
function FaixaImagem({
  imagem,
  alt,
  vazio,
  classeIcone,
}: {
  imagem: string | null
  alt: string
  vazio: ReactNode
  classeIcone: string
}) {
  return (
    <div className="w-full shrink-0 rounded-lg overflow-hidden bg-slate-100 border border-slate-200 max-h-[40%]">
      {imagem ? (
        <div className="w-full aspect-[16/9] max-h-full mx-auto">
          <img
            src={imagem}
            alt={alt}
            width={640}
            height={360}
            className="w-full h-full object-cover"
          />
        </div>
      ) : (
        <div
          className={`w-full h-full min-h-[110px] flex flex-col items-center justify-center ${classeIcone}`}
        >
          {vazio}
        </div>
      )}
    </div>
  )
}

function NoticiaTopico({ noticia }: { noticia: Noticia }) {
  const imagem = getPbImageUrl(noticia, noticia.imagem, noticia.imagem_url)

  return (
    <article className="rounded-lg bg-slate-50 p-5 border border-slate-200 border-l-8 border-l-sky-600 flex-1 min-h-0 flex flex-col gap-3">
      <FaixaImagem
        imagem={imagem}
        alt={noticia.titulo || 'Imagem da notícia'}
        classeIcone="text-sky-700/70"
        vazio={
          <>
            <Newspaper className="w-12 h-12 mb-1" aria-hidden="true" />
            <span className="text-xs uppercase font-bold tracking-wider">Informativo interno</span>
          </>
        }
      />

      <RolagemVertical className="flex-1 min-h-0" duracaoMs={INTERVALO_TOPICO_MS}>
        <span className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-widest text-sky-700 mb-1">
          <Newspaper className="w-4 h-4" aria-hidden="true" />
          Notícia {noticia.destaque ? '• Destaque' : ''}
        </span>
        <h3 className="text-2xl xl:text-3xl font-bold text-slate-900 leading-tight">
          {noticia.titulo || 'Nenhuma notícia publicada no momento'}
        </h3>
        <p className="text-lg xl:text-xl text-slate-600 mt-1.5 leading-relaxed">
          {noticia.descricao}
        </p>
      </RolagemVertical>
    </article>
  )
}

function CampanhaTopico({ campanha }: { campanha: Campanha }) {
  const imagem = getPbImageUrl(campanha, campanha.imagem, campanha.imagem_url)

  return (
    <article className="rounded-lg bg-slate-50 p-5 border border-slate-200 border-l-8 border-l-emerald-600 flex-1 min-h-0 flex flex-col gap-3">
      <FaixaImagem
        imagem={imagem}
        alt={campanha.titulo || 'Imagem da campanha'}
        classeIcone="text-emerald-700/70"
        vazio={
          <>
            <Shield className="w-12 h-12 mb-1" aria-hidden="true" />
            <span className="text-xs uppercase font-bold tracking-wider">Campanha</span>
          </>
        }
      />

      <RolagemVertical className="flex-1 min-h-0" duracaoMs={INTERVALO_TOPICO_MS}>
        <span className="flex items-center gap-1.5 text-sm font-bold uppercase tracking-widest text-emerald-700 mb-1">
          <Award className="w-4 h-4" aria-hidden="true" />
          Campanha {campanha.tipo ? `• ${campanha.tipo}` : ''}
        </span>
        <h3 className="text-2xl xl:text-3xl font-bold text-slate-900 leading-tight">
          {campanha.titulo || 'Campanhas Allma Milazzo'}
        </h3>
        <p className="text-lg xl:text-xl text-slate-600 mt-1.5 leading-relaxed">
          {campanha.descricao || 'Cuidar de você é o nosso maior compromisso diário.'}
        </p>
      </RolagemVertical>
    </article>
  )
}
