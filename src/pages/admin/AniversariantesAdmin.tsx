import React, { useEffect, useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  Cake,
  ShieldCheck,
  ShieldAlert,
  Loader2,
  Search,
  Eye,
  EyeOff,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  listarAniversariantes,
  criarAniversariante,
  atualizarAniversariante,
  alternarStatusAniversariante,
  excluirAniversariante,
} from '@/services/aniversariantes'
import { getPbImageUrl } from '@/lib/pb-helpers'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Switch } from '@/components/ui/switch'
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
import type { Aniversariante } from '@/types'

export default function AniversariantesAdmin() {
  const [aniversariantes, setAniversariantes] = useState<Aniversariante[]>([])
  const [loading, setLoading] = useState(true)
  const [busca, setBusca] = useState('')

  // Modal formulário
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Aniversariante | null>(null)
  const [saving, setSaving] = useState(false)

  // Campos do formulário
  const [nome, setNome] = useState('')
  const [setor, setSetor] = useState('')
  const [nascimento, setNascimento] = useState('')
  const [autorizaDivulgacao, setAutorizaDivulgacao] = useState(true)
  const [status, setStatus] = useState<'ativo' | 'inativo'>('ativo')
  const [fotoUrl, setFotoUrl] = useState('')
  const [arquivoFoto, setArquivoFoto] = useState<File | null>(null)
  const [previewLocal, setPreviewLocal] = useState<string | null>(null)

  // Modal confirmação de exclusão
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [itemToDelete, setItemToDelete] = useState<Aniversariante | null>(null)

  const carregarDados = async () => {
    setLoading(true)
    try {
      const data = await listarAniversariantes(false)
      setAniversariantes(data)
    } catch (err) {
      console.error(err)
      toast.error('Erro ao carregar lista de aniversariantes.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    document.title = 'Aniversariantes | Allma Milazzo'
    carregarDados()
  }, [])

  const abrirModalCriacao = () => {
    setEditingItem(null)
    setNome('')
    setSetor('')
    setNascimento('')
    setAutorizaDivulgacao(true)
    setStatus('ativo')
    setFotoUrl('')
    setArquivoFoto(null)
    setPreviewLocal(null)
    setDialogOpen(true)
  }

  const abrirModalEdicao = (item: Aniversariante) => {
    setEditingItem(item)
    setNome(item.nome)
    setSetor(item.setor)
    setNascimento(item.nascimento ? item.nascimento.split('T')[0] : '')
    setAutorizaDivulgacao(Boolean(item.autoriza_divulgacao))
    setStatus(item.status)
    setFotoUrl(item.foto_url || '')
    setArquivoFoto(null)
    setPreviewLocal(getPbImageUrl(item, item.foto, item.foto_url))
    setDialogOpen(true)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setArquivoFoto(file)
      const objUrl = URL.createObjectURL(file)
      setPreviewLocal(objUrl)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!nome.trim() || !setor.trim() || !nascimento) {
      toast.error('Informe o nome, setor e data de nascimento.')
      return
    }

    setSaving(true)
    try {
      if (arquivoFoto) {
        const formData = new FormData()
        formData.append('nome', nome)
        formData.append('setor', setor)
        formData.append('nascimento', nascimento)
        formData.append('autoriza_divulgacao', String(autorizaDivulgacao))
        formData.append('status', status)
        if (fotoUrl) formData.append('foto_url', fotoUrl)
        formData.append('foto', arquivoFoto)

        if (editingItem) {
          await atualizarAniversariante(editingItem.id, formData)
          toast.success('Aniversariante atualizado com sucesso!')
        } else {
          await criarAniversariante(formData)
          toast.success('Aniversariante cadastrado!')
        }
      } else {
        const payload: Partial<Aniversariante> = {
          nome,
          setor,
          nascimento,
          autoriza_divulgacao: autorizaDivulgacao,
          status,
          foto_url: fotoUrl || undefined,
        }

        if (editingItem) {
          await atualizarAniversariante(editingItem.id, payload)
          toast.success('Aniversariante atualizado!')
        } else {
          await criarAniversariante(payload)
          toast.success('Aniversariante cadastrado com sucesso!')
        }
      }

      setDialogOpen(false)
      carregarDados()
    } catch (err) {
      console.error(err)
      toast.error('Erro ao salvar aniversariante.')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleStatus = async (item: Aniversariante) => {
    try {
      await alternarStatusAniversariante(item.id, item.status)
      toast.success('Status alterado com sucesso!')
      carregarDados()
    } catch {
      toast.error('Erro ao alternar status.')
    }
  }

  const handleDelete = async () => {
    if (!itemToDelete) return
    try {
      await excluirAniversariante(itemToDelete.id, itemToDelete.nome)
      toast.success('Aniversariante excluído com sucesso.')
      setDeleteConfirmOpen(false)
      setItemToDelete(null)
      carregarDados()
    } catch {
      toast.error('Erro ao excluir aniversariante.')
    }
  }

  const aniversariantesFiltrados = aniversariantes.filter(
    (a) =>
      a.nome.toLowerCase().includes(busca.toLowerCase()) ||
      a.setor.toLowerCase().includes(busca.toLowerCase()),
  )

  const mesAtual = new Date().getMonth() + 1

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Cadastro de Aniversariantes
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Cadastre os colaboradores com data de nascimento, foto e autorização de divulgação.
          </p>
        </div>

        <Button
          onClick={abrirModalCriacao}
          className="bg-pink-600 hover:bg-pink-500 text-white shadow-md"
        >
          <Plus className="w-4 h-4 mr-2" />
          Novo Aniversariante
        </Button>
      </div>

      {/* Regra de Ouro da TV: Explicação do Critério de Aceitação 3 */}
      <div className="p-4 rounded-xl bg-pink-950/30 border border-pink-500/30 text-xs text-pink-200 flex items-start gap-3">
        <Cake className="w-5 h-5 text-pink-400 shrink-0 mt-0.5" />
        <div>
          <p className="font-semibold text-white">Regra de Privacidade na TV do Refeitório:</p>
          <p className="mt-0.5 text-slate-300">
            Apenas colaboradores com <strong>"Autoriza divulgação: SIM"</strong> e com status{' '}
            <strong>"ativo"</strong> aparecem na tela de TV durante o mês do seu aniversário. Na TV,
            eles são ordenados automaticamente pelo dia e o ano de nascimento{' '}
            <strong>nunca é exibido</strong>.
          </p>
        </div>
      </div>

      {/* Busca */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Buscar por nome ou setor..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9 bg-slate-900 border-slate-800 text-white placeholder:text-slate-500"
          />
        </div>
        <span className="text-xs text-slate-400">
          Total: {aniversariantesFiltrados.length} cadastrados
        </span>
      </div>

      {/* Grid de Aniversariantes */}
      {loading ? (
        <div className="p-12 text-center text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-pink-400" />
          Carregando aniversariantes...
        </div>
      ) : aniversariantesFiltrados.length === 0 ? (
        <Card className="bg-slate-900 border-slate-800 text-center py-12">
          <CardContent>
            <p className="text-slate-400 text-sm">Nenhum aniversariante cadastrado.</p>
            <Button
              onClick={abrirModalCriacao}
              variant="outline"
              size="sm"
              className="mt-4 border-slate-700 text-slate-300"
            >
              Cadastrar primeiro
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
          {aniversariantesFiltrados.map((item) => {
            const fotoSrc = getPbImageUrl(item, item.foto, item.foto_url)
            const isAtivo = item.status === 'ativo'
            const parts = item.nascimento ? item.nascimento.split('T')[0].split('-') : []
            const dia = parts[2] || '--'
            const mes = parts[1] || '--'
            const ano = parts[0] || '----'
            const isMesAtual = parseInt(mes, 10) === mesAtual

            return (
              <Card
                key={item.id}
                className={`bg-slate-900 border transition-all p-4 flex flex-col justify-between ${
                  isAtivo
                    ? 'border-slate-800 hover:border-slate-700'
                    : 'border-rose-950/40 opacity-60'
                }`}
              >
                <div>
                  <div className="flex items-start gap-3">
                    {/* Foto */}
                    <div className="w-14 h-14 rounded-full overflow-hidden bg-slate-800 border-2 border-pink-500/40 shrink-0">
                      {fotoSrc ? (
                        <img src={fotoSrc} alt={item.nome} className="w-full h-full object-cover" />
                      ) : (
                        <div className="w-full h-full flex items-center justify-center text-pink-300 font-bold text-base bg-pink-950/40">
                          {item.nome.slice(0, 2).toUpperCase()}
                        </div>
                      )}
                    </div>

                    {/* Dados */}
                    <div className="flex-1 min-w-0">
                      <div className="flex items-center justify-between gap-1">
                        <h3 className="font-bold text-white text-sm truncate">{item.nome}</h3>
                        {isMesAtual && (
                          <span className="px-1.5 py-0.5 rounded text-[10px] font-bold bg-pink-500/20 text-pink-300 border border-pink-500/30">
                            Mês Atual
                          </span>
                        )}
                      </div>
                      <p className="text-xs text-slate-400 truncate">{item.setor}</p>
                      <p className="text-xs text-sky-400 font-mono mt-1">
                        Nascimento: {dia}/{mes}/{ano}
                      </p>
                    </div>
                  </div>

                  {/* Badges de Autorização e Status */}
                  <div className="mt-3 pt-2.5 border-t border-slate-800 flex flex-wrap gap-2 text-[11px]">
                    {item.autoriza_divulgacao ? (
                      <span className="px-2 py-0.5 rounded bg-emerald-950/60 text-emerald-300 border border-emerald-800/60 flex items-center gap-1">
                        <ShieldCheck className="w-3 h-3" /> Divulgação Autorizada
                      </span>
                    ) : (
                      <span className="px-2 py-0.5 rounded bg-rose-950/60 text-rose-300 border border-rose-800/60 flex items-center gap-1">
                        <ShieldAlert className="w-3 h-3" /> Não Divulgar na TV
                      </span>
                    )}

                    <span
                      className={`px-2 py-0.5 rounded ${
                        isAtivo ? 'bg-slate-800 text-slate-200' : 'bg-slate-800/60 text-slate-500'
                      }`}
                    >
                      {item.status}
                    </span>
                  </div>
                </div>

                {/* Rodapé de ações */}
                <div className="mt-4 pt-3 border-t border-slate-800 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-400">Ativo:</span>
                    <Switch
                      checked={isAtivo}
                      onCheckedChange={() => handleToggleStatus(item)}
                      aria-label="Ativar ou desativar aniversariante"
                    />
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => abrirModalEdicao(item)}
                      className="text-slate-400 hover:text-white"
                      title="Editar aniversariante"
                      aria-label={`Editar ${item.nome}`}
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
                      title="Excluir aniversariante"
                      aria-label={`Excluir ${item.nome}`}
                    >
                      <Trash2 className="w-4 h-4" />
                    </Button>
                  </div>
                </div>
              </Card>
            )
          })}
        </div>
      )}

      {/* Modal Cadastro/Edição */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {editingItem ? 'Editar Aniversariante' : 'Novo Aniversariante'}
            </DialogTitle>
            <DialogDescription className="text-slate-400 text-xs">
              Cadastre as informações do colaborador para exibição comemorativa no refeitório.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            <div>
              <label htmlFor="a-nome" className="block text-xs font-semibold text-slate-300 mb-1">
                Nome Completo *
              </label>
              <Input
                id="a-nome"
                required
                value={nome}
                onChange={(e) => setNome(e.target.value)}
                placeholder="Ex: Carlos Eduardo Santos"
                className="bg-slate-950 border-slate-700 text-white"
              />
            </div>

            <div>
              <label htmlFor="a-setor" className="block text-xs font-semibold text-slate-300 mb-1">
                Setor / Concessionária *
              </label>
              <Input
                id="a-setor"
                required
                value={setor}
                onChange={(e) => setSetor(e.target.value)}
                placeholder="Ex: Oficina Mecânica ou Vendas Seminovos"
                className="bg-slate-950 border-slate-700 text-white"
              />
            </div>

            <div>
              <label htmlFor="a-nasc" className="block text-xs font-semibold text-slate-300 mb-1">
                Data de Nascimento * (Na TV só o dia será exibido)
              </label>
              <Input
                id="a-nasc"
                type="date"
                required
                value={nascimento}
                onChange={(e) => setNascimento(e.target.value)}
                className="bg-slate-950 border-slate-700 text-white text-xs"
              />
            </div>

            {/* Foto: Upload ou URL */}
            <div className="space-y-2 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <label
                htmlFor="aniv-foto-upload"
                className="block text-xs font-semibold text-slate-300"
              >
                Foto do Colaborador (Upload ou URL de Imagem)
              </label>
              <Input
                id="aniv-foto-upload"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="bg-slate-900 border-slate-700 text-xs file:text-pink-400"
              />
              <label
                htmlFor="aniv-foto-url"
                className="text-[11px] text-slate-500 text-center block"
              >
                ou URL direta:
              </label>
              <Input
                id="aniv-foto-url"
                type="url"
                placeholder="https://exemplo.com/foto.jpg"
                value={fotoUrl}
                onChange={(e) => {
                  setFotoUrl(e.target.value)
                  if (!arquivoFoto) setPreviewLocal(e.target.value)
                }}
                className="bg-slate-900 border-slate-700 text-xs text-white"
              />
              {previewLocal && (
                <div className="mt-2 flex items-center gap-3">
                  <div className="w-12 h-12 rounded-full overflow-hidden border-2 border-pink-400 bg-black shrink-0">
                    <img src={previewLocal} alt="Prévia" className="w-full h-full object-cover" />
                  </div>
                  <span className="text-xs text-slate-400">Prévia da foto selecionada</span>
                </div>
              )}
            </div>

            {/* Chave de Ouro: Autorização de Divulgação */}
            <div className="p-3.5 rounded-xl bg-pink-950/20 border border-pink-500/30 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-pink-300 block">
                  Autorização de Divulgação na TV *
                </span>
                <span className="text-[11px] text-slate-400">
                  Se desativado, o colaborador <strong>não</strong> aparecerá no mural da TV.
                </span>
              </div>
              <Switch
                checked={autorizaDivulgacao}
                onCheckedChange={setAutorizaDivulgacao}
                aria-label="Autorizar divulgação na TV"
              />
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-white block">Status no Sistema</span>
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
                className="bg-pink-600 hover:bg-pink-500 text-white"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Salvando…
                  </>
                ) : editingItem ? (
                  'Salvar Alterações'
                ) : (
                  'Cadastrar'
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
            <AlertDialogTitle className="text-lg font-bold">
              Excluir Aniversariante?
            </AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-sm">
              Esta ação removerá o colaborador "{itemToDelete?.nome}" do cadastro de
              aniversariantes.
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
