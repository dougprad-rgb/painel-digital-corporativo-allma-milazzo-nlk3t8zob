import type { Campanha, Comunicado, Noticia } from '@/types'

/** Um tópico do carrossel do Mural de Avisos: um comunicado, campanha ou notícia ativa. */
export type ItemMural =
  | { chave: string; tipo: 'comunicado'; comunicado: Comunicado }
  | { chave: string; tipo: 'campanha'; campanha: Campanha }
  | { chave: string; tipo: 'noticia'; noticia: Noticia }

/**
 * Ordem do carrossel: comunicados urgentes primeiro, depois importantes, depois os normais;
 * por fim as notícias e as campanhas ativas. Cada tópico aparece uma vez por ciclo.
 */
export function montarItensMural(
  comunicados: Comunicado[],
  campanhas: Campanha[],
  noticias: Noticia[] = [],
): ItemMural[] {
  const urgentes = comunicados.filter((c) => c.prioridade === 'urgente')
  const importantes = comunicados.filter((c) => c.prioridade === 'importante')
  const normais = comunicados.filter(
    (c) => c.prioridade !== 'urgente' && c.prioridade !== 'importante',
  )

  const itensComunicados: ItemMural[] = [...urgentes, ...importantes, ...normais].map((c) => ({
    chave: `comunicado-${c.id}`,
    tipo: 'comunicado',
    comunicado: c,
  }))
  const itensNoticias: ItemMural[] = noticias.map((n) => ({
    chave: `noticia-${n.id}`,
    tipo: 'noticia',
    noticia: n,
  }))
  const itensCampanhas: ItemMural[] = campanhas.map((c) => ({
    chave: `campanha-${c.id}`,
    tipo: 'campanha',
    campanha: c,
  }))

  return [...itensComunicados, ...itensNoticias, ...itensCampanhas]
}
