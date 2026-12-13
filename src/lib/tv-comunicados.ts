import type { Comunicado } from '@/types'

/** Quantidade de comunicados exibidos ao mesmo tempo no mural da TV. */
export const TAMANHO_PAGINA_COMUNICADOS = 3

function dividirEmPaginas<T>(itens: T[], tamanho: number): T[][] {
  const paginas: T[][] = []
  for (let i = 0; i < itens.length; i += tamanho) {
    paginas.push(itens.slice(i, i + tamanho))
  }
  return paginas
}

/**
 * Monta as "janelas" do mural de comunicados. Urgentes e importantes entram em
 * TODAS as janelas quando cabem (até 3); os normais giram nas vagas restantes,
 * para que cada comunicado ativo apareça em algum momento.
 * Quando há 3 ou mais urgentes/importantes (preenchem a janela), eles giram em
 * páginas próprias, e os normais em seguida.
 */
export function montarPaginasComunicados(comunicados: Comunicado[]): Comunicado[][] {
  const urgentes = comunicados.filter((c) => c.prioridade === 'urgente')
  const importantes = comunicados.filter((c) => c.prioridade === 'importante')
  const prioritarios = [...urgentes, ...importantes]
  const normais = comunicados.filter(
    (c) => c.prioridade !== 'urgente' && c.prioridade !== 'importante',
  )

  if (prioritarios.length === 0) return dividirEmPaginas(normais, TAMANHO_PAGINA_COMUNICADOS)
  if (prioritarios.length >= TAMANHO_PAGINA_COMUNICADOS) {
    return [
      ...dividirEmPaginas(prioritarios, TAMANHO_PAGINA_COMUNICADOS),
      ...dividirEmPaginas(normais, TAMANHO_PAGINA_COMUNICADOS),
    ]
  }

  // Menos de 3 prioritários: eles ficam em TODAS as janelas e os normais giram nas vagas
  if (normais.length === 0) return [prioritarios]
  const vagas = TAMANHO_PAGINA_COMUNICADOS - prioritarios.length
  return dividirEmPaginas(normais, vagas).map((pagina) => [...prioritarios, ...pagina])
}
