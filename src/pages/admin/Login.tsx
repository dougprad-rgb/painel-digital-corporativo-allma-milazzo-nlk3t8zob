import React, { useState } from 'react'
import { useNavigate, useLocation } from 'react-router-dom'
import { zodResolver } from '@hookform/resolvers/zod'
import { useForm } from 'react-hook-form'
import { z } from 'zod'
import { Loader2, Lock, Mail, Eye, EyeOff, Tv, ShieldCheck } from 'lucide-react'
import { toast } from 'sonner'
import pb from '@/lib/pocketbase/client'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import {
  Form,
  FormControl,
  FormField,
  FormItem,
  FormLabel,
  FormMessage,
} from '@/components/ui/form'

const loginSchema = z.object({
  email: z.string().email('Informe um e-mail válido no formato nome@empresa.com'),
  password: z.string().min(6, 'A senha deve ter pelo menos 6 caracteres'),
})

type LoginValues = z.infer<typeof loginSchema>

export default function Login() {
  const navigate = useNavigate()
  const location = useLocation()
  const [showPassword, setShowPassword] = useState(false)

  const form = useForm<LoginValues>({
    resolver: zodResolver(loginSchema),
    mode: 'onTouched',
    defaultValues: {
      email: 'contato@dealsys.com.br',
      password: '',
    },
  })

  const { isSubmitting } = form.formState

  async function onSubmit(values: LoginValues) {
    try {
      await pb.collection('users').authWithPassword(values.email, values.password)
      toast.success('Login realizado com sucesso! Bem-vindo(a).')
      const from = (location.state as { from?: { pathname: string } })?.from?.pathname || '/admin'
      navigate(from, { replace: true })
    } catch (err) {
      console.error('Falha no login:', err)
      toast.error('E-mail ou senha incorretos. Verifique suas credenciais.')
    }
  }

  const preencherCredenciaisExemplo = () => {
    form.setValue('email', 'contato@dealsys.com.br')
    form.setValue('password', 'Skip@Pass')
  }

  return (
    <div className="min-h-dvh flex flex-col justify-center items-center bg-slate-950 px-4 py-8 relative overflow-hidden">
      {/* Background Decorativo Institucional */}
      <div className="absolute inset-0 bg-[radial-gradient(#1e293b_1px,transparent_1px)] [background-size:16px_16px] opacity-25" />
      <div className="absolute top-1/4 left-1/2 -translate-x-1/2 -translate-y-1/2 w-[500px] h-[300px] bg-sky-600/10 rounded-full blur-3xl pointer-events-none" />

      <div className="w-full max-w-md relative z-10">
        {/* Card do Formulário */}
        <div className="bg-slate-900 border border-slate-800 rounded-2xl shadow-2xl p-6 sm:p-8 backdrop-blur-sm">
          {/* Cabeçalho */}
          <div className="text-center mb-6">
            <div className="w-12 h-12 rounded-xl bg-sky-600/20 border border-sky-500/30 text-sky-400 flex items-center justify-center mx-auto mb-3 shadow-inner">
              <Lock className="w-6 h-6" aria-hidden="true" />
            </div>
            <h1 className="text-2xl font-bold text-white tracking-tight">Acesso Administrativo</h1>
            <p className="text-sm text-slate-400 mt-1">
              Painel Digital Corporativo • Grupo Allma Milazzo
            </p>
          </div>

          <Form {...form}>
            <form
              noValidate
              onSubmit={(e) => (isSubmitting ? e.preventDefault() : form.handleSubmit(onSubmit)(e))}
              className="space-y-4"
            >
              <FormField
                control={form.control}
                name="email"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-200">E-mail Corporativo</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Mail
                          className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <Input
                          type="email"
                          autoComplete="username"
                          spellCheck={false}
                          placeholder="seu.email@allmamilazzo.com.br"
                          className="pl-9 bg-slate-950 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-sky-500"
                          {...field}
                        />
                      </div>
                    </FormControl>
                    <FormMessage className="text-rose-400 text-xs" />
                  </FormItem>
                )}
              />

              <FormField
                control={form.control}
                name="password"
                render={({ field }) => (
                  <FormItem>
                    <FormLabel className="text-slate-200">Senha de Acesso</FormLabel>
                    <FormControl>
                      <div className="relative">
                        <Lock
                          className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2"
                          aria-hidden="true"
                        />
                        <Input
                          type={showPassword ? 'text' : 'password'}
                          autoComplete="current-password"
                          placeholder="••••••••"
                          className="pl-9 pr-10 bg-slate-950 border-slate-700 text-white placeholder:text-slate-500 focus-visible:ring-sky-500"
                          {...field}
                        />
                        <button
                          type="button"
                          className="absolute right-3 top-1/2 -translate-y-1/2 text-slate-400 hover:text-white transition-colors"
                          onClick={() => setShowPassword((prev) => !prev)}
                          aria-label={showPassword ? 'Ocultar senha' : 'Exibir senha'}
                          aria-pressed={showPassword}
                        >
                          {showPassword ? (
                            <EyeOff className="w-4 h-4" />
                          ) : (
                            <Eye className="w-4 h-4" />
                          )}
                        </button>
                      </div>
                    </FormControl>
                    <FormMessage className="text-rose-400 text-xs" />
                  </FormItem>
                )}
              />

              <Button
                type="submit"
                aria-disabled={isSubmitting}
                className="w-full bg-sky-600 hover:bg-sky-500 text-white font-semibold py-2.5 transition-all shadow-md shadow-sky-900/30"
              >
                {isSubmitting ? (
                  <>
                    <Loader2 className="w-4 h-4 animate-spin mr-2" aria-hidden="true" />
                    Autenticando…
                  </>
                ) : (
                  'Entrar no Painel'
                )}
              </Button>
            </form>
          </Form>

          {/* Dica de Acesso Rápido com Dados de Exemplo */}
          <div className="mt-6 p-3.5 rounded-xl bg-slate-950/70 border border-slate-800 text-xs text-slate-400 space-y-2">
            <div className="flex items-center gap-1.5 font-semibold text-slate-300">
              <ShieldCheck className="w-4 h-4 text-emerald-400 shrink-0" aria-hidden="true" />
              <span>Acesso Inicial de Demonstração</span>
            </div>
            <p className="leading-relaxed">
              E-mail:{' '}
              <code className="text-sky-300 bg-sky-950/50 px-1 py-0.5 rounded">
                contato@dealsys.com.br
              </code>
              <br />
              Senha:{' '}
              <code className="text-sky-300 bg-sky-950/50 px-1 py-0.5 rounded">Skip@Pass</code>
            </p>
            <Button
              type="button"
              variant="outline"
              size="sm"
              onClick={preencherCredenciaisExemplo}
              className="w-full text-xs h-7 border-slate-700 bg-slate-900 hover:bg-slate-800 text-slate-300"
            >
              Preencher dados de exemplo
            </Button>
          </div>

          <div className="mt-6 pt-4 border-t border-slate-800 text-center">
            <Button
              variant="link"
              onClick={() => navigate('/')}
              className="text-xs text-sky-400 hover:text-sky-300 inline-flex items-center gap-1.5"
            >
              <Tv className="w-3.5 h-3.5" aria-hidden="true" />
              Ver Painel de TV (Modo Exibição)
            </Button>
          </div>
        </div>
      </div>
    </div>
  )
}
