import React, { useEffect, useState } from 'react'
import {
  Plus,
  Pencil,
  Trash2,
  CheckCircle,
  XCircle,
  Image as ImageIcon,
  Sparkles,
  Loader2,
  Search,
} from 'lucide-react'
import { toast } from 'sonner'
import {
  listarNoticias,
  criarNoticia,
  atualizarNoticia,
  alternarStatusNoticia,
  excluirNoticia,
} from '@/services/noticias'
import { getPbImageUrl } from '@/lib/pb-helpers'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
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
import type { Noticia } from '@/types'

export default function NoticiasAdmin() {
  const [noticias, setNoticias] = useState<Noticia[]>([])
  const [loading, setLoading] = useState(true)
  const [busca, setBusca] = useState('')

  // Modal formulário
  const [dialogOpen, setDialogOpen] = useState(false)
  const [editingItem, setEditingItem] = useState<Noticia | null>(null)
  const [saving, setSaving] = useState(false)

  // Campos do formulário
  const [titulo, setTitulo] = useState('')
  const [descricao, setDescricao] = useState('')
  const [dataPublicacao, setDataPublicacao] = useState('')
  const [validade, setValidade] = useState('')
  const [status, setStatus] = useState<'ativo' | 'inativo'>('ativo')
  const [destaque, setDestaque] = useState(false)
  const [imagemUrl, setImagemUrl] = useState('')
  const [arquivoImagem, setArquivoImagem] = useState<File | null>(null)
  const [previewLocal, setPreviewLocal] = useState<string | null>(null)

  // Modal confirmação de exclusão
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false)
  const [itemToDelete, setItemToDelete] = useState<Noticia | null>(null)

  const carregarDados = async () => {
    setLoading(true)
    try {
      const data = await listarNoticias(false)
      setNoticias(data)
    } catch (err) {
      console.error(err)
      toast.error('Erro ao carregar notícias.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    document.title = 'Gerenciar Notícias | Allma Milazzo'
    carregarDados()
  }, [])

  const abrirModalCriacao = () => {
    setEditingItem(null)
    setTitulo('')
    setDescricao('')
    setDataPublicacao(new Date().toISOString().split('T')[0])
    setValidade('')
    setStatus('ativo')
    setDestaque(false)
    setImagemUrl('')
    setArquivoImagem(null)
    setPreviewLocal(null)
    setDialogOpen(true)
  }

  const abrirModalEdicao = (item: Noticia) => {
    setEditingItem(item)
    setTitulo(item.titulo)
    setDescricao(item.descricao)
    setDataPublicacao(item.data_publicacao ? item.data_publicacao.split('T')[0] : '')
    setValidade(item.validade ? item.validade.split('T')[0] : '')
    setStatus(item.status)
    setDestaque(Boolean(item.destaque))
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
      toast.error('Preencha o título e a descrição da notícia.')
      return
    }

    setSaving(true)
    try {
      // Se tiver arquivo novo, usa FormData para upload do PocketBase
      if (arquivoImagem) {
        const formData = new FormData()
        formData.append('titulo', titulo)
        formData.append('descricao', descricao)
        formData.append('status', status)
        formData.append('destaque', String(destaque))
        if (dataPublicacao) formData.append('data_publicacao', dataPublicacao)
        if (validade) formData.append('validade', validade)
        if (imagemUrl) formData.append('imagem_url', imagemUrl)
        formData.append('imagem', arquivoImagem)

        if (editingItem) {
          await atualizarNoticia(editingItem.id, formData)
          toast.success('Notícia atualizada com nova imagem!')
        } else {
          await criarNoticia(formData)
          toast.success('Notícia cadastrada com sucesso!')
        }
      } else {
        const payload: Partial<Noticia> = {
          titulo,
          descricao,
          status,
          destaque,
          data_publicacao: dataPublicacao || undefined,
          validade: validade || undefined,
          imagem_url: imagemUrl || undefined,
        }

        if (editingItem) {
          await atualizarNoticia(editingItem.id, payload)
          toast.success('Notícia atualizada com sucesso!')
        } else {
          await criarNoticia(payload)
          toast.success('Notícia cadastrada com sucesso!')
        }
      }

      setDialogOpen(false)
      carregarDados()
    } catch (err) {
      console.error(err)
      toast.error('Erro ao salvar notícia.')
    } finally {
      setSaving(false)
    }
  }

  const handleToggleStatus = async (item: Noticia) => {
    try {
      await alternarStatusNoticia(item.id, item.status)
      toast.success(`Notícia ${item.status === 'ativo' ? 'desativada' : 'ativada'} com sucesso!`)
      carregarDados()
    } catch {
      toast.error('Erro ao alterar status da notícia.')
    }
  }

  const handleDelete = async () => {
    if (!itemToDelete) return
    try {
      await excluirNoticia(itemToDelete.id, itemToDelete.titulo)
      toast.success('Notícia excluída com sucesso.')
      setDeleteConfirmOpen(false)
      setItemToDelete(null)
      carregarDados()
    } catch {
      toast.error('Erro ao excluir notícia.')
    }
  }

  const noticiasFiltradas = noticias.filter(
    (n) =>
      n.titulo.toLowerCase().includes(busca.toLowerCase()) ||
      n.descricao.toLowerCase().includes(busca.toLowerCase()),
  )

  return (
    <div className="space-y-6 max-w-7xl mx-auto">
      {/* Cabeçalho */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Gerenciamento de Notícias
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Cadastre notícias, fotos e destaques que aparecem no painel de TV do refeitório.
          </p>
        </div>

        <Button
          onClick={abrirModalCriacao}
          className="bg-sky-600 hover:bg-sky-500 text-white shadow-md"
        >
          <Plus className="w-4 h-4 mr-2" />
          Nova Notícia
        </Button>
      </div>

      {/* Barra de Busca */}
      <div className="flex items-center gap-3">
        <div className="relative flex-1 max-w-md">
          <Search className="w-4 h-4 text-slate-500 absolute left-3 top-1/2 -translate-y-1/2" />
          <Input
            placeholder="Buscar por título ou descrição..."
            value={busca}
            onChange={(e) => setBusca(e.target.value)}
            className="pl-9 bg-slate-900 border-slate-800 text-white placeholder:text-slate-500"
          />
        </div>
        <span className="text-xs text-slate-400">
          Total: {noticiasFiltradas.length}{' '}
          {noticiasFiltradas.length === 1 ? 'notícia' : 'notícias'}
        </span>
      </div>

      {/* Grid de Notícias */}
      {loading ? (
        <div className="p-12 text-center text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-sky-400" />
          Carregando notícias...
        </div>
      ) : noticiasFiltradas.length === 0 ? (
        <Card className="bg-slate-900 border-slate-800 text-center py-12">
          <CardContent>
            <p className="text-slate-400 text-sm">Nenhuma notícia encontrada.</p>
            <Button
              onClick={abrirModalCriacao}
              variant="outline"
              size="sm"
              className="mt-4 border-slate-700 text-slate-300"
            >
              Cadastrar primeira notícia
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5">
          {noticiasFiltradas.map((item) => {
            const imgSrc = getPbImageUrl(item, item.imagem, item.imagem_url)
            const isAtivo = item.status === 'ativo'

            return (
              <Card
                key={item.id}
                className={`bg-slate-900 border transition-all shadow-md overflow-hidden flex flex-col justify-between ${
                  isAtivo
                    ? 'border-slate-800 hover:border-slate-700'
                    : 'border-rose-950/40 opacity-70'
                }`}
              >
                <div>
                  {/* Imagem de Prévia */}
                  <div className="relative h-44 w-full bg-slate-950 overflow-hidden">
                    {imgSrc ? (
                      <img src={imgSrc} alt={item.titulo} className="w-full h-full object-cover" />
                    ) : (
                      <div className="w-full h-full flex flex-col items-center justify-center text-slate-600 gap-1">
                        <ImageIcon className="w-8 h-8" />
                        <span className="text-[11px]">Sem imagem cadastrada</span>
                      </div>
                    )}

                    {/* Badges de Destaque e Status */}
                    <div className="absolute top-2.5 left-2.5 flex items-center gap-1.5">
                      {item.destaque && (
                        <span className="px-2 py-0.5 rounded-full text-[10px] font-bold bg-amber-500 text-slate-950 uppercase tracking-wider shadow">
                          ★ Destaque TV
                        </span>
                      )}
                      <span
                        className={`px-2 py-0.5 rounded-full text-[10px] font-bold uppercase tracking-wider shadow ${
                          isAtivo ? 'bg-emerald-600 text-white' : 'bg-slate-700 text-slate-300'
                        }`}
                      >
                        {item.status}
                      </span>
                    </div>
                  </div>

                  {/* Conteúdo textual */}
                  <CardContent className="p-4 space-y-2">
                    <h3 className="font-bold text-white text-base leading-snug line-clamp-2">
                      {item.titulo}
                    </h3>
                    <p className="text-xs text-slate-400 line-clamp-3 leading-relaxed">
                      {item.descricao}
                    </p>
                    <div className="pt-2 text-[11px] text-slate-500 flex justify-between">
                      <span>
                        Publ:{' '}
                        {item.data_publicacao
                          ? new Date(item.data_publicacao).toLocaleDateString('pt-BR')
                          : 'Hoje'}
                      </span>
                      {item.validade && (
                        <span>Até: {new Date(item.validade).toLocaleDateString('pt-BR')}</span>
                      )}
                    </div>
                  </CardContent>
                </div>

                {/* Ações da Notícia */}
                <div className="p-4 pt-0 border-t border-slate-800/80 flex items-center justify-between">
                  <div className="flex items-center gap-1.5">
                    <span className="text-xs text-slate-400">Ativa:</span>
                    <Switch
                      checked={isAtivo}
                      onCheckedChange={() => handleToggleStatus(item)}
                      aria-label="Ativar ou desativar notícia"
                    />
                  </div>

                  <div className="flex items-center gap-1">
                    <Button
                      variant="ghost"
                      size="icon"
                      onClick={() => abrirModalEdicao(item)}
                      className="text-slate-400 hover:text-white"
                      title="Editar notícia"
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
                      title="Excluir notícia"
                      aria-label={`Excluir ${item.titulo}`}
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

      {/* Modal de Cadastro / Edição com Upload e Prévia */}
      <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
        <DialogContent className="bg-slate-900 border-slate-800 text-white max-w-xl max-h-[90vh] overflow-y-auto">
          <DialogHeader>
            <DialogTitle className="text-xl font-bold">
              {editingItem ? 'Editar Notícia' : 'Nova Notícia'}
            </DialogTitle>
            <DialogDescription className="text-slate-400 text-xs">
              Preencha os campos para exibir no carrossel de notícias da TV do refeitório.
            </DialogDescription>
          </DialogHeader>

          <form onSubmit={handleSubmit} className="space-y-4 py-2">
            <div>
              <label htmlFor="n-titulo" className="block text-xs font-semibold text-slate-300 mb-1">
                Título da Notícia *
              </label>
              <Input
                id="n-titulo"
                required
                value={titulo}
                onChange={(e) => setTitulo(e.target.value)}
                placeholder="Ex: Recorde de Entregas no Grupo Allma Milazzo"
                className="bg-slate-950 border-slate-700 text-white"
              />
            </div>

            <div>
              <label htmlFor="n-desc" className="block text-xs font-semibold text-slate-300 mb-1">
                Descrição Completa *
              </label>
              <Textarea
                id="n-desc"
                required
                rows={4}
                value={descricao}
                onChange={(e) => setDescricao(e.target.value)}
                placeholder="Texto explicativo da notícia que será lido na TV..."
                className="bg-slate-950 border-slate-700 text-white"
              />
            </div>

            {/* Imagem: Upload de Arquivo OU URL Externa */}
            <div className="space-y-2 p-3.5 rounded-xl bg-slate-950/60 border border-slate-800">
              <label
                htmlFor="noticia-file-upload"
                className="block text-xs font-semibold text-slate-300"
              >
                Imagem da Notícia (Upload ou URL de Imagem)
              </label>

              <div className="flex flex-col sm:flex-row gap-3 items-center">
                <Input
                  id="noticia-file-upload"
                  type="file"
                  accept="image/png,image/jpeg,image/webp"
                  onChange={handleFileChange}
                  className="bg-slate-900 border-slate-700 text-xs file:text-sky-400"
                />
              </div>

              <label
                htmlFor="noticia-url-upload"
                className="text-[11px] text-slate-500 text-center block"
              >
                ou forneça uma URL de imagem direta:
              </label>

              <Input
                id="noticia-url-upload"
                type="url"
                placeholder="https://exemplo.com/foto.jpg"
                value={imagemUrl}
                onChange={(e) => {
                  setImagemUrl(e.target.value)
                  if (!arquivoImagem) setPreviewLocal(e.target.value)
                }}
                className="bg-slate-900 border-slate-700 text-xs text-white"
              />

              {/* Prévia da imagem */}
              {previewLocal && (
                <div className="mt-2">
                  <span className="text-[11px] text-slate-400 block mb-1">Prévia da imagem:</span>
                  <div className="w-full h-36 rounded-lg overflow-hidden border border-slate-700 bg-black">
                    <img
                      src={previewLocal}
                      alt="Prévia da notícia"
                      className="w-full h-full object-cover"
                    />
                  </div>
                </div>
              )}
            </div>

            {/* Datas e Destaque */}
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
              <div>
                <label htmlFor="n-publ" className="block text-xs font-semibold text-slate-300 mb-1">
                  Data de Publicação
                </label>
                <Input
                  id="n-publ"
                  type="date"
                  value={dataPublicacao}
                  onChange={(e) => setDataPublicacao(e.target.value)}
                  className="bg-slate-950 border-slate-700 text-white text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="n-valid"
                  className="block text-xs font-semibold text-slate-300 mb-1"
                >
                  Validade da Exibição
                </label>
                <Input
                  id="n-valid"
                  type="date"
                  value={validade}
                  onChange={(e) => setValidade(e.target.value)}
                  className="bg-slate-950 border-slate-700 text-white text-xs"
                />
              </div>
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950/60 border border-slate-800">
              <div>
                <span className="text-xs font-semibold text-white block">
                  Marcar como Destaque na TV
                </span>
                <span className="text-[11px] text-slate-400">
                  Notícias de destaque ganham prioridade no carrossel.
                </span>
              </div>
              <Switch checked={destaque} onCheckedChange={setDestaque} />
            </div>

            <div className="flex items-center justify-between p-3 rounded-lg bg-slate-950/60 border border-slate-800">
              <div>
                <span className="text-xs font-semibold text-white block">Status da Notícia</span>
                <span className="text-[11px] text-slate-400">
                  Ativa (aparece na TV) ou Inativa (oculta).
                </span>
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
                className="bg-sky-600 hover:bg-sky-500 text-white"
              >
                {saving ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Salvando…
                  </>
                ) : editingItem ? (
                  'Salvar Alterações'
                ) : (
                  'Cadastrar Notícia'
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
            <AlertDialogTitle className="text-lg font-bold">Excluir Notícia?</AlertDialogTitle>
            <AlertDialogDescription className="text-slate-400 text-sm">
              Esta ação removerá a notícia "{itemToDelete?.titulo}" definitivamente do sistema e da
              tela da TV.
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
              Excluir Notícia
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  )
}
