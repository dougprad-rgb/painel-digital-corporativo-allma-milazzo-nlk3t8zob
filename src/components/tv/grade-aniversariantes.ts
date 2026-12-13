import { useLayoutEffect, useRef, useState } from 'react'

/** Espaço entre os cards da grade (px). */
export const GAP_PX = 12

/** Recuo do mural em relação à área medida (inset-7 = 28px em cada lado). */
export const MOLDURA_PX = 56

/** Lado máximo de um card (px): evita fotos gigantes quando há poucas pessoas. */
const LADO_MAXIMO_CARD = 300

/** Lado mínimo de um card (px): evita colunas estreitas demais. */
const LADO_MINIMO_CARD = 90

/** Limite de colunas para manter a leitura à distância. */
const COLUNAS_MAXIMAS = 12

/** Tamanho de referência do mural em 1920×1080 (usado antes da primeira medição). */
const LARGURA_REFERENCIA = 1130
const ALTURA_REFERENCIA = 680

export interface ArranjoGrade {
  colunas: number
  linhas: number
  /** Largura e altura da caixa ocupada pela grade (px) */
  caixaLargura: number
  caixaAltura: number
  /** Tamanho aproximado de cada célula (px), usado para escolher a tipografia */
  celulaLargura: number
  celulaAltura: number
}

/**
 * Calcula o melhor arranjo de colunas × linhas para `total` cards dentro da área
 * `largura × altura`. Testa cada quantidade de colunas e pontua:
 * - proporção da célula próxima de quadrada (rostos ficam bem enquadrados);
 * - poucas vagas vazias na última linha.
 * Os cards preenchem a área inteira; o teto por lado só encolhe a caixa quando há poucas pessoas.
 */
export function calcularArranjo(total: number, largura: number, altura: number): ArranjoGrade {
  const W = largura > 0 ? largura : LARGURA_REFERENCIA
  const H = altura > 0 ? altura : ALTURA_REFERENCIA
  const g = GAP_PX
  const maxColunas = Math.max(1, Math.min(total, COLUNAS_MAXIMAS))

  let melhor: ArranjoGrade | null = null
  let melhorPontuacao = Number.POSITIVE_INFINITY

  for (let c = 1; c <= maxColunas; c++) {
    const r = Math.ceil(total / c)
    const caixaLargura = Math.min(W, c * (LADO_MAXIMO_CARD + g) - g)
    const caixaAltura = Math.min(H, r * (LADO_MAXIMO_CARD + g) - g)
    const celulaLargura = (caixaLargura - (c - 1) * g) / c
    const celulaAltura = (caixaAltura - (r - 1) * g) / r

    if (celulaLargura < LADO_MINIMO_CARD || celulaAltura < LADO_MINIMO_CARD) continue

    const vazias = r * c - total
    const pontuacao = Math.abs(Math.log(celulaLargura / celulaAltura)) + (1.5 * vazias) / total

    // Em empate, prefere mais colunas (linhas mais baixas, leitura lateral)
    if (pontuacao <= melhorPontuacao) {
      melhorPontuacao = pontuacao
      melhor = {
        colunas: c,
        linhas: r,
        caixaLargura,
        caixaAltura,
        celulaLargura,
        celulaAltura,
      }
    }
  }

  if (melhor) return melhor

  // Área muito pequena para qualquer arranjo ideal: usa o máximo de colunas.
  const c = maxColunas
  const r = Math.ceil(total / c)
  const caixaLargura = Math.min(W, c * (LADO_MAXIMO_CARD + g) - g)
  const caixaAltura = Math.min(H, r * (LADO_MAXIMO_CARD + g) - g)
  return {
    colunas: c,
    linhas: r,
    caixaLargura,
    caixaAltura,
    celulaLargura: (caixaLargura - (c - 1) * g) / c,
    celulaAltura: (caixaAltura - (r - 1) * g) / r,
  }
}

export interface Tipografia {
  nome: string
  setor: string
  iniciais: string
  selo: string
}

/** Escolhe o tamanho dos textos conforme a largura real da célula. */
export function tipografiaPorCelula(larguraCelula: number): Tipografia {
  if (larguraCelula >= 240) {
    return { nome: 'text-xl', setor: 'text-base', iniciais: 'text-5xl', selo: 'text-[11px]' }
  }
  if (larguraCelula >= 180) {
    return { nome: 'text-lg', setor: 'text-sm', iniciais: 'text-4xl', selo: 'text-[11px]' }
  }
  if (larguraCelula >= 135) {
    return { nome: 'text-base', setor: 'text-sm', iniciais: 'text-3xl', selo: 'text-[11px]' }
  }
  if (larguraCelula >= 115) {
    return { nome: 'text-sm', setor: 'text-xs', iniciais: 'text-2xl', selo: 'text-[10px]' }
  }
  if (larguraCelula >= 95) {
    return { nome: 'text-[11px]', setor: 'text-[10px]', iniciais: 'text-xl', selo: 'text-[10px]' }
  }
  return { nome: 'text-[11px]', setor: 'text-[10px]', iniciais: 'text-sm', selo: 'text-[9px]' }
}

/** Mede um elemento e atualiza quando o contêiner muda de tamanho. */
export function useTamanhoMedido<T extends HTMLElement>() {
  const ref = useRef<T>(null)
  const [tamanho, setTamanho] = useState({ largura: 0, altura: 0 })

  useLayoutEffect(() => {
    const el = ref.current
    if (!el) return
    const atualizar = () => {
      const rect = el.getBoundingClientRect()
      setTamanho({ largura: rect.width, altura: rect.height })
    }
    atualizar()
    const observer = new ResizeObserver(atualizar)
    observer.observe(el)
    return () => observer.disconnect()
  }, [])

  return { ref, ...tamanho }
}
