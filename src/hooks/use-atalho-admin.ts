import { useEffect } from 'react'
import { useNavigate } from 'react-router-dom'

/** Tecla que, pressionada seguidamente, abre o login administrativo. */
const TECLA_ATALHO = 'a'
/** Quantidade de pressionamentos seguidos necessários. */
const PRESSIONAMENTOS = 3
/** Intervalo máximo entre pressionamentos (ms). */
const JANELA_MS = 1500

/**
 * Atalho oculto para o login admin: pressionar a tecla "A" três vezes seguidas.
 * Não há nenhum elemento visível na tela, por se tratar de uma TV pública.
 */
export function useAtalhoAdmin() {
  const navigate = useNavigate()

  useEffect(() => {
    let contagem = 0
    let ultimoPressionamento = 0

    function onKeyDown(event: KeyboardEvent) {
      if (event.ctrlKey || event.metaKey || event.altKey) return
      if (event.key === 'Shift') return

      const alvo = event.target as HTMLElement | null
      if (
        alvo &&
        (alvo.isContentEditable || ['INPUT', 'TEXTAREA', 'SELECT'].includes(alvo.tagName))
      ) {
        return
      }

      if (event.key.toLowerCase() !== TECLA_ATALHO) {
        contagem = 0
        return
      }

      const agora = Date.now()
      contagem = agora - ultimoPressionamento <= JANELA_MS ? contagem + 1 : 1
      ultimoPressionamento = agora

      if (contagem >= PRESSIONAMENTOS) {
        contagem = 0
        navigate('/admin/login')
      }
    }

    window.addEventListener('keydown', onKeyDown)
    return () => window.removeEventListener('keydown', onKeyDown)
  }, [navigate])
}
