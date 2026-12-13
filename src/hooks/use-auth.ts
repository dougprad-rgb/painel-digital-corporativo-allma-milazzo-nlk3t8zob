import { useState, useEffect } from 'react'
import pb from '@/lib/pocketbase/client'
import type { Usuario } from '@/types'

export function useAuth() {
  const [user, setUser] = useState<Usuario | null>(() => {
    return (pb.authStore.model as unknown as Usuario) || null
  })
  const [isValid, setIsValid] = useState<boolean>(pb.authStore.isValid)

  useEffect(() => {
    // Sincroniza estado de auth quando muda
    const unsubscribe = pb.authStore.onChange((_token, model) => {
      setUser((model as unknown as Usuario) || null)
      setIsValid(pb.authStore.isValid)
    })

    return () => {
      unsubscribe()
    }
  }, [])

  const logout = () => {
    pb.authStore.clear()
    setUser(null)
    setIsValid(false)
  }

  return {
    user,
    isValid,
    logout,
  }
}
