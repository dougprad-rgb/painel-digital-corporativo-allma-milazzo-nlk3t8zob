export interface Usuario {
  id: string
  email: string
  name: string
  avatar?: string
  created: string
  updated: string
}

export interface Noticia {
  id: string
  titulo: string
  descricao: string
  imagem?: string
  imagem_url?: string
  data_publicacao?: string
  validade?: string
  status: 'ativo' | 'inativo'
  destaque?: boolean
  created: string
  updated: string
}

export interface Aniversariante {
  id: string
  nome: string
  setor: string
  nascimento: string // YYYY-MM-DD
  foto?: string
  foto_url?: string
  autoriza_divulgacao: boolean
  status: 'ativo' | 'inativo'
  created: string
  updated: string
}

export interface Comunicado {
  id: string
  titulo: string
  mensagem: string
  prioridade: 'normal' | 'importante' | 'urgente'
  publicacao?: string
  validade?: string
  status: 'ativo' | 'inativo'
  created: string
  updated: string
}

export interface Campanha {
  id: string
  tipo: 'segurança' | 'saúde' | 'comemorativa' | 'motivacional'
  titulo: string
  descricao: string
  imagem?: string
  imagem_url?: string
  data_inicio?: string
  data_fim?: string
  status: 'ativo' | 'inativo'
  created: string
  updated: string
}

export interface Configuracoes {
  id: string
  chave: string
  cor_primaria?: string
  cor_secundaria?: string
  cor_destaque?: string
  cor_fundo?: string
  mensagem_institucional?: string
  mensagem_rodape?: string
  logotipo?: string
  logotipo_url?: string
  nome_empresa?: string
  unidade?: string
  created: string
  updated: string
}

export interface AuditoriaLog {
  id: string
  acao: string
  entidade: string
  registro_id?: string
  usuario_email: string
  detalhes?: string
  created: string
  updated: string
}
