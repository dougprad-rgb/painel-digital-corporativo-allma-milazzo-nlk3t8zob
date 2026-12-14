import {
  useEffect,
  useLayoutEffect,
  useRef,
  useState,
  type CSSProperties,
  type ReactNode,
} from 'react'

/**
 * Ferramentas de rotação automática de texto para a TV (sem mouse, sem teclado):
 * - RolagemVertical: o bloco transborda e sobe até mostrar o fim, pausa e volta ao início.
 * - MarqueeHorizontal: linha única longa desliza na horizontal, pausa e volta.
 * Quando o texto cabe no espaço, ficam estáticos (sem animação, sem "…" permanente).
 */

/** Pausa em cada extremidade do ciclo (ms). */
const PAUSA_MS = 2600

interface CicloProps {
  transborda: boolean
  duracaoMs: number
}

/** Alterna a fase do ciclo (0 = início, 1 = fim) enquanto houver transbordo. */
function useCiclo({ transborda, duracaoMs }: CicloProps) {
  const [fase, setFase] = useState(0)
  useEffect(() => {
    if (!transborda) {
      setFase(0)
      return
    }
    setFase(0)
    const timer = window.setInterval(() => setFase((f) => (f + 1) % 2), duracaoMs)
    return () => window.clearInterval(timer)
  }, [transborda, duracaoMs])
  return fase
}

interface RolagemVerticalProps {
  children: ReactNode
  className?: string
  /** Duração do ciclo completo (ida + pausa) em ms. */
  duracaoMs?: number
  /** Cor do degradê de sinalização na base (padrão: fundo do card, slate-50). */
  estiloDegrade?: CSSProperties
}

/**
 * Bloco de texto (título + descrição, por exemplo) que rola verticalmente quando
 * não cabe inteiro. O conteúdo completo é exibido ao longo do ciclo, sem interação.
 */
export function RolagemVertical({
  children,
  className,
  duracaoMs = 12000,
  estiloDegrade,
}: RolagemVerticalProps) {
  const contRef = useRef<HTMLDivElement>(null)
  const conteudoRef = useRef<HTMLDivElement>(null)
  const [excesso, setExcesso] = useState(0)

  useLayoutEffect(() => {
    const cont = contRef.current
    const conteudo = conteudoRef.current
    if (!cont || !conteudo) return

    const medir = () => {
      const e = conteudo.scrollHeight - cont.clientHeight
      setExcesso(e > 2 ? e : 0)
    }
    medir()
    const observer = new ResizeObserver(medir)
    observer.observe(cont)
    observer.observe(conteudo)
    return () => observer.disconnect()
  }, [children])

  const fase = useCiclo({ transborda: excesso > 0, duracaoMs })

  return (
    <div ref={contRef} className={`relative overflow-hidden ${className ?? ''}`}>
      <div
        ref={conteudoRef}
        className="motion-safe:transition-transform motion-safe:ease-in-out"
        style={{
          transform: excesso > 0 && fase === 1 ? `translateY(-${excesso}px)` : 'translateY(0)',
          transitionDuration: `${Math.max(3000, Math.round(duracaoMs - PAUSA_MS))}ms`,
        }}
      >
        {children}
      </div>
      {excesso > 0 && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-x-0 bottom-0 h-5 bg-gradient-to-t from-slate-50 to-transparent"
          style={estiloDegrade}
        />
      )}
    </div>
  )
}

interface MarqueeHorizontalProps {
  /** Conteúdo da linha (texto simples ou JSX). Para medir, deve ser uma linha só (whitespace-nowrap). */
  children: ReactNode
  /** Texto plano do conteúdo (usado como dependência da medição). */
  texto: string
  className?: string
  /** Duração do ciclo completo (ida + pausa) em ms. */
  duracaoMs?: number
  /** Cor de fundo do degradê da borda direita (só quando o texto desliza). Vazio = sem degradê. */
  corDegrade?: string
}

/**
 * Linha única que desliza na horizontal quando é mais larga que o espaço disponível.
 * Usada no cabeçalho, no rodapé e nos nomes dos cards, onde o texto não pode ser
 * truncado com "…" e ninguém pode passar o mouse para ler o resto.
 */
export function MarqueeHorizontal({
  children,
  texto,
  className,
  duracaoMs = 12000,
  corDegrade,
}: MarqueeHorizontalProps) {
  const contRef = useRef<HTMLDivElement>(null)
  const conteudoRef = useRef<HTMLSpanElement>(null)
  const [excesso, setExcesso] = useState(0)

  useLayoutEffect(() => {
    const cont = contRef.current
    const conteudo = conteudoRef.current
    if (!cont || !conteudo) return

    const medir = () => {
      const e = conteudo.scrollWidth - cont.clientWidth
      setExcesso(e > 2 ? e : 0)
    }
    medir()
    const observer = new ResizeObserver(medir)
    observer.observe(cont)
    observer.observe(conteudo)
    return () => observer.disconnect()
  }, [texto])

  const fase = useCiclo({ transborda: excesso > 0, duracaoMs })

  return (
    <div ref={contRef} className={`relative overflow-hidden min-w-0 ${className ?? ''}`}>
      <span
        ref={conteudoRef}
        className="inline-block whitespace-nowrap motion-safe:transition-transform motion-safe:ease-in-out"
        style={{
          transform: excesso > 0 && fase === 1 ? `translateX(-${excesso}px)` : 'translateX(0)',
          transitionDuration: `${Math.max(3000, Math.round(duracaoMs - PAUSA_MS))}ms`,
        }}
      >
        {children}
      </span>
      {excesso > 0 && corDegrade && (
        <div
          aria-hidden="true"
          className="pointer-events-none absolute inset-y-0 right-0 w-8"
          style={{ backgroundImage: `linear-gradient(to left, ${corDegrade}, transparent)` }}
        />
      )}
    </div>
  )
}
