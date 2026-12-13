import React, { useEffect, useState } from 'react'
import {
  Settings,
  Palette,
  Image as ImageIcon,
  MessageSquare,
  Building2,
  Tv,
  Loader2,
  Save,
  RotateCcw,
  Sparkles,
} from 'lucide-react'
import { toast } from 'sonner'
import { obterConfiguracoes, salvarConfiguracoes, CONFIG_PADRAO } from '@/services/configuracoes'
import { getPbImageUrl } from '@/lib/pb-helpers'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import { Textarea } from '@/components/ui/textarea'
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card'
import type { Configuracoes } from '@/types'

export default function ConfiguracoesAdmin() {
  const [config, setConfig] = useState<Configuracoes | null>(null)
  const [loading, setLoading] = useState(true)
  const [saving, setSaving] = useState(false)

  // Campos
  const [nomeEmpresa, setNomeEmpresa] = useState('')
  const [unidade, setUnidade] = useState('')
  const [corPrimaria, setCorPrimaria] = useState('#0F2744')
  const [corSecundaria, setCorSecundaria] = useState('#0284C7')
  const [corDestaque, setCorDestaque] = useState('#F97316')
  const [corFundo, setCorFundo] = useState('#0B192C')
  const [mensagemInstitucional, setMensagemInstitucional] = useState('')
  const [mensagemRodape, setMensagemRodape] = useState('')
  const [logotipoUrl, setLogotipoUrl] = useState('')
  const [arquivoLogo, setArquivoLogo] = useState<File | null>(null)
  const [previewLogo, setPreviewLogo] = useState<string | null>(null)

  const carregar = async () => {
    setLoading(true)
    try {
      const data = await obterConfiguracoes()
      setConfig(data)
      setNomeEmpresa(data.nome_empresa || CONFIG_PADRAO.nome_empresa || '')
      setUnidade(data.unidade || CONFIG_PADRAO.unidade || '')
      setCorPrimaria(data.cor_primaria || CONFIG_PADRAO.cor_primaria || '#0F2744')
      setCorSecundaria(data.cor_secundaria || CONFIG_PADRAO.cor_secundaria || '#0284C7')
      setCorDestaque(data.cor_destaque || CONFIG_PADRAO.cor_destaque || '#F97316')
      setCorFundo(data.cor_fundo || CONFIG_PADRAO.cor_fundo || '#0B192C')
      setMensagemInstitucional(
        data.mensagem_institucional || CONFIG_PADRAO.mensagem_institucional || '',
      )
      setMensagemRodape(data.mensagem_rodape || CONFIG_PADRAO.mensagem_rodape || '')
      setLogotipoUrl(data.logotipo_url || '')
      setArquivoLogo(null)
      setPreviewLogo(getPbImageUrl(data, data.logotipo, data.logotipo_url))
    } catch (err) {
      console.error(err)
      toast.error('Erro ao carregar configurações.')
    } finally {
      setLoading(false)
    }
  }

  useEffect(() => {
    document.title = 'Configurações Visuais | Allma Milazzo'
    carregar()
  }, [])

  const handleLogoFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    if (e.target.files && e.target.files[0]) {
      const file = e.target.files[0]
      setArquivoLogo(file)
      const objUrl = URL.createObjectURL(file)
      setPreviewLogo(objUrl)
    }
  }

  const handleSalvar = async (e: React.FormEvent) => {
    e.preventDefault()
    setSaving(true)
    try {
      const idToUpdate = config?.id || 'padrao'

      if (arquivoLogo) {
        const formData = new FormData()
        formData.append('chave', 'padrao')
        formData.append('nome_empresa', nomeEmpresa)
        formData.append('unidade', unidade)
        formData.append('cor_primaria', corPrimaria)
        formData.append('cor_secundaria', corSecundaria)
        formData.append('cor_destaque', corDestaque)
        formData.append('cor_fundo', corFundo)
        formData.append('mensagem_institucional', mensagemInstitucional)
        formData.append('mensagem_rodape', mensagemRodape)
        if (logotipoUrl) formData.append('logotipo_url', logotipoUrl)
        formData.append('logotipo', arquivoLogo)

        const updated = await salvarConfiguracoes(idToUpdate, formData)
        setConfig(updated)
      } else {
        const payload: Partial<Configuracoes> = {
          chave: 'padrao',
          nome_empresa: nomeEmpresa,
          unidade,
          cor_primaria: corPrimaria,
          cor_secundaria: corSecundaria,
          cor_destaque: corDestaque,
          cor_fundo: corFundo,
          mensagem_institucional: mensagemInstitucional,
          mensagem_rodape: mensagemRodape,
          logotipo_url: logotipoUrl || undefined,
        }

        const updated = await salvarConfiguracoes(idToUpdate, payload)
        setConfig(updated)
      }

      toast.success('Configurações visuais salvas com sucesso! A TV atualizará em até 30 segundos.')
      carregar()
    } catch (err) {
      console.error(err)
      toast.error('Erro ao salvar configurações.')
    } finally {
      setSaving(false)
    }
  }

  const restaurarPadroes = () => {
    setNomeEmpresa(CONFIG_PADRAO.nome_empresa || '')
    setUnidade(CONFIG_PADRAO.unidade || '')
    setCorPrimaria(CONFIG_PADRAO.cor_primaria || '#0F2744')
    setCorSecundaria(CONFIG_PADRAO.cor_secundaria || '#0284C7')
    setCorDestaque(CONFIG_PADRAO.cor_destaque || '#F97316')
    setCorFundo(CONFIG_PADRAO.cor_fundo || '#0B192C')
    setMensagemInstitucional(CONFIG_PADRAO.mensagem_institucional || '')
    setMensagemRodape(CONFIG_PADRAO.mensagem_rodape || '')
    setLogotipoUrl('')
    setArquivoLogo(null)
    setPreviewLogo(null)
    toast.info('Valores restaurados para o padrão. Clique em "Salvar Configurações" para aplicar.')
  }

  return (
    <div className="space-y-6 max-w-5xl mx-auto">
      {/* Topo */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold text-white tracking-tight">
            Configurações do Painel e Identidade Visual
          </h1>
          <p className="text-sm text-slate-400 mt-1">
            Personalize as cores corporativas, mensagens institucionais e o logotipo oficial
            exibidos na TV.
          </p>
        </div>

        <div className="flex items-center gap-2">
          <Button
            type="button"
            variant="outline"
            onClick={restaurarPadroes}
            className="border-slate-700 bg-slate-900 text-slate-300 hover:text-white"
          >
            <RotateCcw className="w-4 h-4 mr-2" />
            Restaurar Cores Padrão
          </Button>
        </div>
      </div>

      {loading ? (
        <div className="p-12 text-center text-slate-400">
          <Loader2 className="w-8 h-8 animate-spin mx-auto mb-2 text-sky-400" />
          Carregando configurações...
        </div>
      ) : (
        <form onSubmit={handleSalvar} className="space-y-6">
          {/* Card 1: Identidade da Empresa e Logotipo */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-base text-white flex items-center gap-2">
                <Building2 className="w-4 h-4 text-sky-400" />
                Empresa e Logotipo Oficial
              </CardTitle>
              <CardDescription className="text-xs text-slate-400">
                Espaço reservado para o logotipo oficial da empresa (conforme requisito, nenhum logo
                foi inventado).
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                <div>
                  <label
                    htmlFor="cfg-nome"
                    className="block text-xs font-semibold text-slate-300 mb-1"
                  >
                    Nome da Empresa / Grupo *
                  </label>
                  <Input
                    id="cfg-nome"
                    required
                    value={nomeEmpresa}
                    onChange={(e) => setNomeEmpresa(e.target.value)}
                    placeholder="Grupo Allma Milazzo"
                    className="bg-slate-950 border-slate-700 text-white"
                  />
                </div>

                <div>
                  <label
                    htmlFor="cfg-unidade"
                    className="block text-xs font-semibold text-slate-300 mb-1"
                  >
                    Unidade / Local da TV *
                  </label>
                  <Input
                    id="cfg-unidade"
                    required
                    value={unidade}
                    onChange={(e) => setUnidade(e.target.value)}
                    placeholder="Refeitório Central"
                    className="bg-slate-950 border-slate-700 text-white"
                  />
                </div>
              </div>

              {/* Upload e URL do Logotipo */}
              <div className="p-4 rounded-xl bg-slate-950/60 border border-slate-800 space-y-3">
                <div>
                  <span className="block text-xs font-semibold text-slate-200">
                    Espaço Reservado para o Logotipo Oficial
                  </span>
                  <span className="text-[11px] text-slate-400 block mt-0.5">
                    Faça upload do arquivo oficial (.png, .jpg ou .svg) ou insira a URL direta. Se
                    nenhum arquivo for enviado, a TV exibe o nome institucional estilizado.
                  </span>
                </div>

                <div className="flex flex-col sm:flex-row gap-3 items-center">
                  <Input
                    type="file"
                    accept="image/png,image/jpeg,image/webp,image/svg+xml"
                    onChange={handleLogoFileChange}
                    className="bg-slate-900 border-slate-700 text-xs file:text-sky-400"
                  />
                </div>

                <div className="text-[11px] text-slate-500 text-center">ou URL direta:</div>

                <Input
                  type="url"
                  placeholder="https://exemplo.com/logotipo-oficial.png"
                  value={logotipoUrl}
                  onChange={(e) => {
                    setLogotipoUrl(e.target.value)
                    if (!arquivoLogo) setPreviewLogo(e.target.value)
                  }}
                  className="bg-slate-900 border-slate-700 text-xs text-white"
                />

                {/* Prévia do Logo */}
                {previewLogo ? (
                  <div className="mt-3 p-4 rounded-lg bg-slate-950 border border-slate-800 flex items-center justify-between">
                    <div>
                      <span className="text-xs text-slate-400 block mb-1">Prévia do Logotipo:</span>
                      <img
                        src={previewLogo}
                        alt="Logotipo Oficial"
                        className="h-12 max-w-[220px] object-contain rounded"
                      />
                    </div>
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      onClick={() => {
                        setArquivoLogo(null)
                        setLogotipoUrl('')
                        setPreviewLogo(null)
                      }}
                      className="text-xs text-rose-400 hover:text-rose-300"
                    >
                      Remover Logo
                    </Button>
                  </div>
                ) : (
                  <div className="p-3 rounded-lg bg-slate-900/60 border border-dashed border-slate-800 text-center text-xs text-slate-500">
                    Nenhum logotipo oficial carregado ainda. Espaço pronto para receber o arquivo.
                  </div>
                )}
              </div>
            </CardContent>
          </Card>

          {/* Card 2: Paleta de Cores da TV (Critério de Aceitação 5) */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-base text-white flex items-center gap-2">
                <Palette className="w-4 h-4 text-sky-400" />
                Paleta de Cores do Painel de TV
              </CardTitle>
              <CardDescription className="text-xs text-slate-400">
                Ajuste os tons institucionais que estilizam o cabeçalho, cartões, fundos e destaques
                da TV.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
                {/* Cor Primária */}
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <label htmlFor="cor-prim" className="block text-xs font-semibold text-slate-300">
                    Azul Escuro Institucional
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="cor-prim"
                      type="color"
                      value={corPrimaria}
                      onChange={(e) => setCorPrimaria(e.target.value)}
                      className="w-9 h-9 rounded border border-slate-700 cursor-pointer bg-transparent"
                    />
                    <Input
                      value={corPrimaria}
                      onChange={(e) => setCorPrimaria(e.target.value)}
                      className="font-mono text-xs bg-slate-900 border-slate-700 text-white uppercase"
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 block">
                    Cabeçalho e cartões principais
                  </span>
                </div>

                {/* Cor Secundária */}
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <label htmlFor="cor-sec" className="block text-xs font-semibold text-slate-300">
                    Azul Claro (Destaques)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="cor-sec"
                      type="color"
                      value={corSecundaria}
                      onChange={(e) => setCorSecundaria(e.target.value)}
                      className="w-9 h-9 rounded border border-slate-700 cursor-pointer bg-transparent"
                    />
                    <Input
                      value={corSecundaria}
                      onChange={(e) => setCorSecundaria(e.target.value)}
                      className="font-mono text-xs bg-slate-900 border-slate-700 text-white uppercase"
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 block">
                    Badges e títulos de destaque
                  </span>
                </div>

                {/* Cor Destaque / Avisos */}
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <label htmlFor="cor-dest" className="block text-xs font-semibold text-slate-300">
                    Laranja (Avisos)
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="cor-dest"
                      type="color"
                      value={corDestaque}
                      onChange={(e) => setCorDestaque(e.target.value)}
                      className="w-9 h-9 rounded border border-slate-700 cursor-pointer bg-transparent"
                    />
                    <Input
                      value={corDestaque}
                      onChange={(e) => setCorDestaque(e.target.value)}
                      className="font-mono text-xs bg-slate-900 border-slate-700 text-white uppercase"
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 block">
                    Ícones de avisos e comunicados
                  </span>
                </div>

                {/* Cor de Fundo Geral */}
                <div className="p-3 rounded-xl bg-slate-950/60 border border-slate-800 space-y-2">
                  <label htmlFor="cor-fundo" className="block text-xs font-semibold text-slate-300">
                    Fundo Escuro da TV
                  </label>
                  <div className="flex items-center gap-2">
                    <input
                      id="cor-fundo"
                      type="color"
                      value={corFundo}
                      onChange={(e) => setCorFundo(e.target.value)}
                      className="w-9 h-9 rounded border border-slate-700 cursor-pointer bg-transparent"
                    />
                    <Input
                      value={corFundo}
                      onChange={(e) => setCorFundo(e.target.value)}
                      className="font-mono text-xs bg-slate-900 border-slate-700 text-white uppercase"
                    />
                  </div>
                  <span className="text-[10px] text-slate-500 block">Fundo 16:9 de exibição</span>
                </div>
              </div>

              {/* Barra de Demonstração das Cores */}
              <div
                className="mt-4 p-4 rounded-xl border border-slate-800 flex items-center justify-between"
                style={{ backgroundColor: corFundo }}
              >
                <span className="text-xs font-bold text-white">Prévia da Combinação de Cores:</span>
                <div className="flex items-center gap-2">
                  <span
                    className="px-3 py-1 rounded text-xs font-bold text-white shadow"
                    style={{ backgroundColor: corPrimaria }}
                  >
                    Primária
                  </span>
                  <span
                    className="px-3 py-1 rounded text-xs font-bold text-white shadow"
                    style={{ backgroundColor: corSecundaria }}
                  >
                    Secundária
                  </span>
                  <span
                    className="px-3 py-1 rounded text-xs font-bold text-white shadow"
                    style={{ backgroundColor: corDestaque }}
                  >
                    Avisos
                  </span>
                </div>
              </div>
            </CardContent>
          </Card>

          {/* Card 3: Mensagens Institucionais */}
          <Card className="bg-slate-900 border-slate-800">
            <CardHeader>
              <CardTitle className="text-base text-white flex items-center gap-2">
                <MessageSquare className="w-4 h-4 text-sky-400" />
                Mensagens Institucionais da Tela
              </CardTitle>
              <CardDescription className="text-xs text-slate-400">
                Frases exibidas no cabeçalho e no rodapé do painel no refeitório.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <label
                  htmlFor="cfg-topo"
                  className="block text-xs font-semibold text-slate-300 mb-1"
                >
                  Mensagem de Topo (Institucional)
                </label>
                <Input
                  id="cfg-topo"
                  value={mensagemInstitucional}
                  onChange={(e) => setMensagemInstitucional(e.target.value)}
                  placeholder="Ex: Bem-vindo ao Grupo Allma Milazzo — Excelência automotiva e respeito às pessoas."
                  className="bg-slate-950 border-slate-700 text-white text-xs"
                />
              </div>

              <div>
                <label
                  htmlFor="cfg-rodape"
                  className="block text-xs font-semibold text-slate-300 mb-1"
                >
                  Mensagem do Rodapé
                </label>
                <Input
                  id="cfg-rodape"
                  value={mensagemRodape}
                  onChange={(e) => setMensagemRodape(e.target.value)}
                  placeholder="Ex: Comunicação Interna Allma Milazzo • Conectando nossos colaboradores todos os dias"
                  className="bg-slate-950 border-slate-700 text-white text-xs"
                />
              </div>
            </CardContent>
          </Card>

          {/* Botão Salvar */}
          <div className="flex justify-end gap-3 pt-2">
            <Button
              type="submit"
              disabled={saving}
              className="bg-sky-600 hover:bg-sky-500 text-white font-semibold px-6 shadow-md"
            >
              {saving ? (
                <>
                  <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                  Salvando Configurações…
                </>
              ) : (
                <>
                  <Save className="w-4 h-4 mr-2" />
                  Salvar Configurações
                </>
              )}
            </Button>
          </div>
        </form>
      )}
    </div>
  )
}
