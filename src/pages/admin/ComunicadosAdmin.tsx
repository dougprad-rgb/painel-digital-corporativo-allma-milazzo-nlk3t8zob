import React, { useEffect, useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  Megaphone,
  AlertTriangle,
  Info,
  Loader2,
  Search,
  Flame,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  listarComunicados,
  criarComunicado,
  atualizarComunicado,
  alternarStatusComunicado,
  excluirComunicado,
} from '@/services/comunicados'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Switch } from '@/components/ui/switch'
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select'
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogFooter,
  DialogDescription,
} from '@/components/ui/dialog'
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from '@/components/ui/alert-dialog'
import { Card, CardContent } from '@/components/ui/card'
import type { Comunicado } from '@/types'

export default function ComunicadosAdmin() {
  const [comunicados, setComunicados] = useState<Comunicado[]>([])
  const [loading, setLoading] = useState(true)
  const [busca, setBusca] = useState('')

  // Modal formulário
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Comunicado | null>(null)
  const [saving, setSaving] = useState(false)

  // Campos do formulário
  const [titulo, setTitulo] = useState('')
  const [mensagem, setMensagem] = useState('')
  const [prioridade, setPrioridade] = useState<'normal' | 'importante' | 'urgente'>('normal')
  const [publicacao, setPublicacao] = useState('')
  const [validade, setValidade] = useState('')
  const [status, setStatus] = useState<'ativo' | 'inativo'>('ativo')

  // Modal confirmação de exclusão
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [itemToDelete, setItemToDelete] = useState<Comunicado | null>(null)

  const carregarDados = async () => {
    setLoading(true)
    try {
      const data = await listarComunicados(false)
      setComunicados(data)
    } catch (err) {
      console.error(err)
      toast.error('Erro ao carregar comunicados.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    document.title = 'Comunicados | Allma Milazzo'
    carregarDados()
  }, [])

  const abrirModalCriacao = () => {
    setEditingItem(null)
    setTitulo('')
    setMensagem('')
    setPrioridade('normal')
    setPublicacao(new Date().toISOString().split('T')[0])
    setValidade('')
    setStatus('ativo')
    setDialogOpen(true)
  }

  const abrirModalEdicao = (item: Comunicado) => {
    setEditingItem(item)
    setTitulo(item.titulo)
    setMensagem(item.mensagem)
    setPrioridade(item.prioridade)
    setPublicacao(item.publicacao ? item.publicacao.split('T')[0] : '')
    setValidade(item.validade ? item.validade.split('T')[0] : '')
    setStatus(item.status)
    setDialogOpen(true)
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!titulo.trim() || !mensagem.trim()) {
      toast.error('Preencha o título e a mensagem do comunicado.')
      return
    }

    setSaving(true)
    try {
      const payload: Partial<Comunicado> = {
        titulo,
        mensagem,
        prioridade,
        publicacao: publicacao || undefined,
        validade: validade || undefined,
        status,
      }

      if (editingItem) {
        await atualizarComunicado(editingItem.id, payload)
        toast.success('Comunicado atualizado com sucesso!')
      } else {
        await criarComunicado(payload)
        toast.success('Comunicado publicado com sucesso!')
      }

      setDialogOpen(false)
      carregarDados()
    } catch (err) {
      console.error(err)
      toast.error('Erro ao salvar comunicado.')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleStatus = async (item: Comunicado) => {
    try {
      await alternarStatusComunicado(item.id, item.status)
      toast.success('Status alterado com sucesso!')
      carregarDados()
    } catch {
      toast.error('Erro ao alternar status.')
    }
  }

  const handleDelete = async () => {
    if (!itemToDelete) return
    try {
      await excluirComunicado(itemToDelete.id, itemToDelete.titulo)
      toast.success('Comunicado excluído.')
      setDeleteConfirmOpen(false)
      setItemToDelete(null)
      carregarDados()
    } catch {
      toast.error('Erro ao excluir comunicado.')
    }
  }

  const comunicadosFiltrados = comunicados.filter(
    (c) =>
      c.titulo.toLowerCase().includes(busca.toLowerCase()) ||
      c.mensagem.toLowerCase().includes(busca.toLowerCase()),
  )

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Topo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Gerenciamento de Comunicados
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Cadastre avisos institucionais com prioridades (Normal, Importante, Urgente) para
            destaque visual na TV.
          </p>
        </div>

        <Button
          onClick={abrirModalCriacao}
          className="bg-amber-600 hover:bg-amber-500 text-white shadow-md"
        >
          <Plus className="w-4 h-4 mr-2" />
          Novo Comunicado
        </Button>
      </div>

      {/* Busca */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Buscar avisos..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9 bg-slate-900 border-slate-800 text-white placeholder:text-slate-500"
          />
        </div>
        <span className="text-xs text-slate-400">Total: {comunicadosFiltrados.length} avisos</span>
      </div>

      {/* Grid de Comunicados */}
      {loading ? (
        <div className="p-12 text-center text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-amber-400" />
          Carregando comunicados...
        </div>
      ) : comunicadosFiltrados.length === 0 ? (
        <Card className="bg-slate-900 border-slate-800 text-center py-12">
          <CardContent>
            <p className="text-slate-400 text-sm">Nenhum comunicado cadastrado.</p>
            <Button
              onClick={abrirModalCriacao}
              variant="outline"
              size="sm"
              className="mt-4 border-slate-700 text-slate-300"
            >
              Criar primeiro comunicado
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {comunicadosFiltrados.map((item) => {
            const isUrgente = item.prioridade === 'urgente'
            const isImportante = item.prioridade === 'importante'
            const isAtivo = item.status === 'ativo'

            return (
              <Card
                key={item.id}
                className={`bg-slate-900 border transition-all p-5 flex flex-col justify-between ${
                  isUrgente
                    ? 'border-rose-500/80 bg-rose-950/20'
                    : isImportante
                      ? 'border-amber-500/70 bg-amber-950/20'
                      : 'border-slate-800'
                } ${!isAtivo && 'opacity-60'}`}
              >
                <div>
                  <div className="flex items-center justify-between mb-3">
                    <span
                      className={`px-2.5 py-0.5 rounded text-[11px] font-black uppercase tracking-wider flex items-center gap-1.5 ${
                        isUrgente
                          ? 'bg-rose-600 text-white shadow-rose-950 shadow'
                          : isImportante
                            ? 'bg-amber-500 text-slate-950'
                            : 'bg-slate-800 text-slate-300 border border-slate-700'
                      }`}
                    >
                      {isUrgente && <AlertTriangle className="w-3.5 h-3.5" />}
                      {isImportante && <Info className="w-3.5 h-3.5" />}
                      {item.prioridade}
                    </span>

                    <span
                      className={`px-2 py-0.5 rounded text-[10px] font-bold uppercase ${
                        isAtivo
                          ? 'bg-emerald-950 text-emerald-300 border border-emerald-800/60'
                          : 'bg-slate-800 text-slate-400'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>

                  <h3 className="font-bold text-white text-base leading-snug mb-2">
                    {item.titulo}
                  </h3>

                  <p className="text-xs text-slate-300 leading-relaxed line-clamp-4">
                    {item.mensagem}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800/80">
                  <div className="text-[11px] text-slate-400 mb-3 flex justify-between">
                    <span>
                      Pub:{' '}
                      {item.publicacao
                        ? new Date(item.publicacao).toLocaleDateString('pt-BR')
                        : 'Hoje'}
                    </span>
                    {item.validade && (
                      <span>Val: {new Date(item.validade).toLocaleDateString('pt-BR')}</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-slate-400">Ativo:</span>
                      <Switch
                        checked={isAtivo}
                        onCheckedChange={() => handleToggleStatus(item)}
                        aria-label="Ativar ou desativar comunicado"
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => abrirModalEdicao(item)}
                        className="text-slate-400 hover:text-white"
                        title="Editar comunicado"
                        aria-label={`Editar ${item.titulo}`}
                      >
                        <Pencil className="w-4 h-4" />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => {
                          setItemToDelete(item)
                          setDeleteConfirmOpen(true)
                        }}
                        className="text-slate-400 hover:text-rose-400"
                        title="Excluir comunicado"
                        aria-label={`Excluir ${item.titulo}`}
                      >
                        <Trash2 className="w-4 h-4" />
                      </Button>
                    </div>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Modal Formulário */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-lg">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {editingItem ? 'Editar Comunicado' : 'Novo Comunicado'}
            </DialogTitle>
            <DialogDescription className="text-slate-400 text-xs">
              Comunicados urgentes e importantes ganham destaque visual com cores diferenciadas na
              TV.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            <div>
              <label htmlFor="c-titulo" className="block text-xs font-semibold text-slate-300 mb-1">
                Título do Comunicado *
              </label>
              <Input
                id="c-titulo"
                required
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex: Manutenção Elétrica Preventiva"
                className="bg-slate-950 border-slate-700 text-white"
              />
            </div>

            <div>
              <label
                htmlFor="c-prioridade"
                className="block text-xs font-semibold text-slate-300 mb-1"
              >
                Prioridade do Comunicado *
              </label>
              <Select
                value={prioridade}
                onValueChange={(val) => setPrioridade(val as 'normal' | 'importante' | 'urgente')}
              >
                <SelectTrigger
                  id="c-prioridade"
                  className="bg-slate-950 border-slate-700 text-white"
                >
                  <SelectValue placeholder="Selecione a prioridade" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-800 text-white">
                  <SelectItem value="normal">Normal (Informativo padrão)</SelectItem>
                  <SelectItem value="importante">Importante (Destaque Amarelo)</SelectItem>
                  <SelectItem value="urgente">Urgente (Destaque Vermelho com Alerta)</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label htmlFor="c-msg" className="block text-xs font-semibold text-slate-300 mb-1">
                Mensagem do Comunicado *
              </label>
              <Textarea
                id="c-msg"
                required
                rows={4}
                value={mensagem}
                onChange={(e) => setMensagem(e.target.value)}
                placeholder="Texto explicativo para ser lido com clareza na tela..."
                className="bg-slate-950 border-slate-700 text-white"
              />
            </div>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="c-publ" className="block text-xs font-semibold text-slate-300 mb-1">
                  Data de Publicação
                </label>
                <Input
                  id="c-publ"
                  type="date"
                  value={publicacao}
                  onChange={(e) => setPublicacao(e.target.value)}
                  className="bg-slate-950 border-slate-700 text-white text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="c-valid"
                  className="block text-xs font-semibold text-slate-300 mb-1"
                >
                  Validade do Aviso
                </label>
                <Input
                  id="c-valid"
                  type="date"
                  value={validade}
                  onChange={(e) => setValidade(e.target.value)}
                  className="bg-slate-950 border-slate-700 text-white text-xs"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-white block">Status de Exibição</span>
                <span className="text-[11px] text-slate-400">Ativo ou Inativo</span>
              </div>
              <Switch
                checked={status === 'ativo'}
                onCheckedChange={(checked) => setStatus(checked ? 'ativo' : 'inativo')}
              />
            </div>

            <DialogFooter className="pt-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => setDialogOpen(false)}
                className="border-slate-700 text-slate-300"
              >
                Cancelar
              </Button>
              <Button
                type="submit"
                disabled={saving}
                className="bg-amber-600 hover:bg-amber-500 text-white"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Salvando…
                  </>
                ) : editingItem ? (
                  'Salvar Alterações'
                ) : (
                  'Publicar Comunicado'
                )}
              </Button>
            </DialogFooter>
          </form>
        </DialogContent>
      </Dialog>

      {/* Confirmação de Exclusão */}
      <AlertDialog open={deleteConfirmOpen} onOpenChange={setDeleteConfirmOpen}>
        <AlertDialogContent className="bg-slate-900 border-slate-800 text-white">
          <AlertDialogHeader>
            <AlertDialogTitle className="text-lg font-bold">Excluir Comunicado?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-sm">
              Esta ação removerá o comunicado "{itemToDelete?.titulo}" da exibição.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel className="border-slate-700 bg-slate-800 text-slate-300">
              Cancelar
            </AlertDialogCancel>
            <AlertDialogAction
              onClick={handleDelete}
              className="bg-rose-600 hover:bg-rose-500 text-white"
            >
              Excluir
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
