import React, { useEffect, useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  ShieldAlert,
  Heart,
  Calendar,
  Sparkles,
  Loader2,
  Search,
  Image as ImageIcon,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  listarCampanhas,
  criarCampanha,
  atualizarCampanha,
  alternarStatusCampanha,
  excluirCampanha,
} from '@/services/campanhas'
import { getPbImageUrl } from '@/lib/pb-helpers'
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
import type { Campanha } from '@/types'

export default function CampanhasAdmin() {
  const [campanhas, setCampanhas] = useState<Campanha[]>([])
  const [loading, setLoading] = useState(true)
  const [busca, setBusca] = useState('')

  // Modal formulário
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Campanha | null>(null)
  const [saving, setSaving] = useState(false)

  // Campos
  const [tipo, setTipo] = useState<'segurança' | 'saúde' | 'comemorativa' | 'motivacional'>(
    'segurança',
  )
  const [titulo, setTitulo] = useState('')
  const [descricao, setDescricao] = useState('')
  const [dataInicio, setDataInicio] = useState('')
  const [dataFim, setDataFim] = useState('')
  const [status, setStatus] = useState<'ativo' | 'inativo'>('ativo')
  const [imagemUrl, setImagemUrl] = useState('')
  const [arquivoImagem, setArquivoImagem] = useState<File | null>(null)
  const [previewLocal, setPreviewLocal] = useState<string | null>(null)

  // Modal exclusão
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [itemToDelete, setItemToDelete] = useState<Campanha | null>(null)

  const carregarDados = async () => {
    setLoading(true)
    try {
      const data = await listarCampanhas(false)
      setCampanhas(data)
    } catch (err) {
      console.error(err)
      toast.error('Erro ao carregar campanhas.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    document.title = 'Campanhas | Allma Milazzo'
    carregarDados()
  }, [])

  const abrirModalCriacao = () => {
    setEditingItem(null)
    setTipo('segurança')
    setTitulo('')
    setDescricao('')
    setDataInicio(new Date().toISOString().split('T')[0])
    setDataFim('')
    setStatus('ativo')
    setImagemUrl('')
    setArquivoImagem(null)
    setPreviewLocal(null)
    setDialogOpen(true)
  }

  const abrirModalEdicao = (item: Campanha) => {
    setEditingItem(item)
    setTipo(item.tipo)
    setTitulo(item.titulo)
    setDescricao(item.descricao)
    setDataInicio(item.data_inicio ? item.data_inicio.split('T')[0] : '')
    setDataFim(item.data_fim ? item.data_fim.split('T')[0] : '')
    setStatus(item.status)
    setImagemUrl(item.imagem_url || '')
    setArquivoImagem(null)
    setPreviewLocal(getPbImageUrl(item, item.imagem, item.imagem_url))
    setDialogOpen(true)
  }

  const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setArquivoImagem(file)
      const objUrl = URL.createObjectURL(file)
      setPreviewLocal(objUrl)
    }
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    if (!titulo.trim() || !descricao.trim()) {
      toast.error('Informe o título e a descrição da campanha.')
      return
    }

    setSaving(true)
    try {
      if (arquivoImagem) {
        const formData = new FormData()
        formData.append('tipo', tipo)
        formData.append('titulo', titulo)
        formData.append('descricao', descricao)
        formData.append('status', status)
        if (dataInicio) formData.append('data_inicio', dataInicio)
        if (dataFim) formData.append('data_fim', dataFim)
        if (imagemUrl) formData.append('imagem_url', imagemUrl)
        formData.append('imagem', arquivoImagem)

        if (editingItem) {
          await atualizarCampanha(editingItem.id, formData)
          toast.success('Campanha atualizada com sucesso!')
        } else {
          await criarCampanha(formData)
          toast.success('Campanha cadastrada!')
        }
      } else {
        const payload: Partial<Campanha> = {
          tipo,
          titulo,
          descricao,
          status,
          data_inicio: dataInicio || undefined,
          data_fim: dataFim || undefined,
          imagem_url: imagemUrl || undefined,
        }

        if (editingItem) {
          await atualizarCampanha(editingItem.id, payload)
          toast.success('Campanha atualizada!')
        } else {
          await criarCampanha(payload)
          toast.success('Campanha criada com sucesso!')
        }
      }

      setDialogOpen(false)
      carregarDados()
    } catch (err) {
      console.error(err)
      toast.error('Erro ao salvar campanha.')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleStatus = async (item: Campanha) => {
    try {
      await alternarStatusCampanha(item.id, item.status)
      toast.success('Status alterado com sucesso!')
      carregarDados()
    } catch {
      toast.error('Erro ao alternar status.')
    }
  }

  const handleDelete = async () => {
    if (!itemToDelete) return
    try {
      await excluirCampanha(itemToDelete.id, itemToDelete.titulo)
      toast.success('Campanha excluída.')
      setDeleteConfirmOpen(false)
      setItemToDelete(null)
      carregarDados()
    } catch {
      toast.error('Erro ao excluir campanha.')
    }
  }

  const campanhasFiltradas = campanhas.filter(
    (cp) =>
      cp.titulo.toLowerCase().includes(busca.toLowerCase()) ||
      cp.tipo.toLowerCase().includes(busca.toLowerCase()) ||
      cp.descricao.toLowerCase().includes(busca.toLowerCase()),
  )

  const getTipoBadge = (t: string) => {
    switch (t) {
      case 'segurança':
        return 'bg-emerald-950/70 text-emerald-300 border-emerald-800'
      case 'saúde':
        return 'bg-sky-950/70 text-sky-300 border-sky-800'
      case 'comemorativa':
        return 'bg-pink-950/70 text-pink-300 border-pink-800'
      case 'motivacional':
        return 'bg-amber-950/70 text-amber-300 border-amber-800'
      default:
        return 'bg-slate-800 text-slate-300 border-slate-700'
    }
  }

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Topo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Gerenciamento de Campanhas
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Cadastre campanhas de segurança no trabalho, saúde, datas comemorativas e temas
            motivacionais.
          </p>
        </div>

        <Button
          onClick={abrirModalCriacao}
          className="bg-emerald-600 hover:bg-emerald-500 text-white shadow-md"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nova Campanha
        </Button>
      </div>

      {/* Busca */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Buscar por título ou tipo de campanha..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9 bg-slate-900 border-slate-800 text-white placeholder:text-slate-500"
          />
        </div>
        <span className="text-xs text-slate-400">Total: {campanhasFiltradas.length} campanhas</span>
      </div>

      {/* Grid de Campanhas */}
      {loading ? (
        <div className="p-12 text-center text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-emerald-400" />
          Carregando campanhas...
        </div>
      ) : campanhasFiltradas.length === 0 ? (
        <Card className="bg-slate-900 border-slate-800 text-center py-12">
          <CardContent>
            <p className="text-slate-400 text-sm">Nenhuma campanha cadastrada.</p>
            <Button
              onClick={abrirModalCriacao}
              variant="outline"
              size="sm"
              className="mt-4 border-slate-700 text-slate-300"
            >
              Criar primeira campanha
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {campanhasFiltradas.map((item) => {
            const imgSrc = getPbImageUrl(item, item.imagem, item.imagem_url)
            const isAtivo = item.status === 'ativo'

            return (
              <Card
                key={item.id}
                className={`bg-slate-900 border transition-all p-5 flex flex-col justify-between ${
                  isAtivo
                    ? 'border-slate-800 hover:border-slate-700'
                    : 'border-rose-950/40 opacity-60'
                }`}
              >
                <div>
                  {/* Foto de prévia */}
                  <div className="relative h-40 w-full rounded-xl bg-slate-950 overflow-hidden mb-3">
                    {imgSrc ? (
                      <img src={imgSrc} alt={item.titulo} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 gap-1">
                        <ImageIcon className="w-8 h-8" />
                        <span className="text-[11px]">Sem imagem cadastrada</span>
                      </div>
                    )}
                    <span
                      className={`absolute top-2.5 left-2.5 px-2.5 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider border ${getTipoBadge(
                        item.tipo,
                      )}`}
                    >
                      {item.tipo}
                    </span>
                  </div>

                  <h3 className="font-bold text-white text-base leading-snug mb-2">
                    {item.titulo}
                  </h3>

                  <p className="text-xs text-slate-400 leading-relaxed line-clamp-3">
                    {item.descricao}
                  </p>
                </div>

                <div className="mt-4 pt-3 border-t border-slate-800">
                  <div className="text-[11px] text-slate-500 mb-3 flex justify-between">
                    <span>
                      Início:{' '}
                      {item.data_inicio
                        ? new Date(item.data_inicio).toLocaleDateString('pt-BR')
                        : 'Imediato'}
                    </span>
                    {item.data_fim && (
                      <span>Término: {new Date(item.data_fim).toLocaleDateString('pt-BR')}</span>
                    )}
                  </div>

                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-1.5">
                      <span className="text-xs text-slate-400">Ativa:</span>
                      <Switch
                        checked={isAtivo}
                        onCheckedChange={() => handleToggleStatus(item)}
                        aria-label="Ativar ou desativar campanha"
                      />
                    </div>

                    <div className="flex items-center gap-1">
                      <Button
                        variant="ghost"
                        size="icon"
                        onClick={() => abrirModalEdicao(item)}
                        className="text-slate-400 hover:text-white"
                        title="Editar campanha"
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
                        title="Excluir campanha"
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
        <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-lg max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {editingItem ? 'Editar Campanha' : 'Nova Campanha'}
            </DialogTitle>
            <DialogDescription className="text-slate-400 text-xs">
              Campanhas ativas aparecem em destaque na TV do refeitório com rotação automática.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            <div>
              <label htmlFor="cp-tipo" className="block text-xs font-semibold text-slate-300 mb-1">
                Tipo da Campanha *
              </label>
              <Select
                value={tipo}
                onValueChange={(val) =>
                  setTipo(val as 'segurança' | 'saúde' | 'comemorativa' | 'motivacional')
                }
              >
                <SelectTrigger id="cp-tipo" className="bg-slate-950 border-slate-700 text-white">
                  <SelectValue placeholder="Selecione o tipo" />
                </SelectTrigger>
                <SelectContent className="bg-slate-900 border-slate-800 text-white">
                  <SelectItem value="segurança">
                    Segurança (EPIs, prevenção de acidentes)
                  </SelectItem>
                  <SelectItem value="saúde">Saúde (vacinação, ergonomia, hidratação)</SelectItem>
                  <SelectItem value="comemorativa">
                    Comemorativa (aniversário da empresa, datas festivas)
                  </SelectItem>
                  <SelectItem value="motivacional">
                    Motivacional (valores do grupo, trabalho em equipe)
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>

            <div>
              <label
                htmlFor="cp-titulo"
                className="block text-xs font-semibold text-slate-300 mb-1"
              >
                Título da Campanha *
              </label>
              <Input
                id="cp-titulo"
                required
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex: Campanha de Conscientização de EPIs na Oficina"
                className="bg-slate-950 border-slate-700 text-white"
              />
            </div>

            <div>
              <label htmlFor="cp-desc" className="block text-xs font-semibold text-slate-300 mb-1">
                Descrição da Campanha *
              </label>
              <Textarea
                id="cp-desc"
                required
                rows={4}
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Mensagem motivacional ou instrutiva para a equipe..."
                className="bg-slate-950 border-slate-700 text-white"
              />
            </div>

            {/* Imagem */}
            <div className="space-y-2 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <label
                htmlFor="camp-imagem-upload"
                className="block text-xs font-semibold text-slate-300"
              >
                Imagem da Campanha (Upload ou URL)
              </label>
              <Input
                id="camp-imagem-upload"
                type="file"
                accept="image/png,image/jpeg,image/webp"
                onChange={handleFileChange}
                className="bg-slate-900 border-slate-700 text-xs file:text-emerald-400"
              />
              <label
                htmlFor="camp-imagem-url"
                className="text-[11px] text-slate-500 text-center block"
              >
                ou forneça a URL:
              </label>
              <Input
                id="camp-imagem-url"
                type="url"
                placeholder="https://exemplo.com/campanha.jpg"
                value={imagemUrl}
                onChange={(e) => {
                  setImagemUrl(e.target.value)
                  if (!arquivoImagem) setPreviewLocal(e.target.value)
                }}
                className="bg-slate-900 border-slate-700 text-xs text-white"
              />
              {previewLocal && (
                <div className="mt-2">
                  <span className="text-[11px] text-slate-400 block mb-1">Prévia:</span>
                  <div className="w-full h-32 rounded-lg overflow-hidden border border-slate-700 bg-black">
                    <img src={previewLocal} alt="Prévia" className="w-full h-full object-cover" />
                  </div>
                </div>
              )}
            </div>

            {/* Período */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label
                  htmlFor="cp-inicio"
                  className="block text-xs font-semibold text-slate-300 mb-1"
                >
                  Data de Início
                </label>
                <Input
                  id="cp-inicio"
                  type="date"
                  value={dataInicio}
                  onChange={(e) => setDataInicio(e.target.value)}
                  className="bg-slate-950 border-slate-700 text-white text-xs"
                />
              </div>

              <div>
                <label htmlFor="cp-fim" className="block text-xs font-semibold text-slate-300 mb-1">
                  Data de Término
                </label>
                <Input
                  id="cp-fim"
                  type="date"
                  value={dataFim}
                  onChange={(e) => setDataFim(e.target.value)}
                  className="bg-slate-950 border-slate-700 text-white text-xs"
                />
              </div>
            </div>

            <div className="p-3.5 rounded-xl bg-slate-950/60 border border-slate-800 flex items-center justify-between">
              <div>
                <span className="text-xs font-semibold text-white block">Status da Campanha</span>
                <span className="text-[11px] text-slate-400">Ativa ou Inativa</span>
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
                className="bg-emerald-600 hover:bg-emerald-500 text-white"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Salvando…
                  </>
                ) : editingItem ? (
                  'Salvar Alterações'
                ) : (
                  'Cadastrar Campanha'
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
            <AlertDialogTitle className="text-lg font-bold">Excluir Campanha?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-sm">
              Esta ação removerá a campanha "{itemToDelete?.titulo}" do mural.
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
