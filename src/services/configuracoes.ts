import pb from '@/lib/pocketbase/client'
import type { Configuracoes } from '@/types'
import { registrarLog } from './auditoria'

export const CONFIG_PADRAO: Omit<Configuracoes, 'id' | 'created' | 'updated'> = {
  chave: 'padrao',
  nome_empresa: 'Grupo Allma Milazzo',
  unidade: 'Refeitório Central',
  cor_primaria: '#0F2744',
  cor_secundaria: '#0284C7',
  cor_destaque: '#F97316',
  cor_fundo: '#0B192C',
  mensagem_institucional:
    'Bem-vindo ao Grupo Allma Milazzo — Excelência automotiva e respeito às pessoas.',
  mensagem_rodape:
    'Comunicação Interna Allma Milazzo • Conectando nossos colaboradores todos os dias',
  logotipo: '',
  logotipo_url: '',
}

export async function obterConfiguracoes(): Promise<Configuracoes> {
  try {
    const record = await pb
      .collection('configuracoes')
      .getFirstListItem<Configuracoes>('chave = "padrao"')
    return record
  } catch (_) {
    // Se não existir, tenta criar
    try {
      const created = await pb.collection('configuracoes').create<Configuracoes>(CONFIG_PADRAO)
      return created
    } catch {
      return {
        id: 'fallback',
        ...CONFIG_PADRAO,
        created: new Date().toISOString(),
        updated: new Date().toISOString(),
      }
    }
  }
}

export async function salvarConfiguracoes(
  id: string,
  data: FormData | Partial<Configuracoes>,
): Promise<Configuracoes> {
  let record: Configuracoes
  if (id && id !== 'fallback') {
    record = await pb.collection('configuracoes').update<Configuracoes>(id, data)
  } else {
    record = await pb.collection('configuracoes').create<Configuracoes>(data)
  }
  await registrarLog(
    'ATUALIZAR',
    'configuracoes',
    record.id,
    'Configurações visuais e institucionais atualizadas.',
  )
  return record
}
