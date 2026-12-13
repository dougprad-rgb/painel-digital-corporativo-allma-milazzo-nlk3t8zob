import pb from '@/lib/pocketbase/client'
import type { Campanha } from '@/types'
import { registrarLog } from './auditoria'

export async function listarCampanhas(somenteAtivas = false): Promise<Campanha[]> {
  const filter = somenteAtivas ? 'status = "ativo"' : ''
  const records = await pb.collection('campanhas').getFullList<Campanha>({
    filter,
    sort: '-created',
  })
  return records
}

export async function obterCampanha(id: string): Promise<Campanha> {
  return await pb.collection('campanhas').getOne<Campanha>(id)
}

export async function criarCampanha(data: FormData | Partial<Campanha>): Promise<Campanha> {
  const record = await pb.collection('campanhas').create<Campanha>(data)
  await registrarLog(
    'CRIAR',
    'campanhas',
    record.id,
    `Campanha criada: "${record.titulo}" [${record.tipo}]`,
  )
  return record
}

export async function atualizarCampanha(
  id: string,
  data: FormData | Partial<Campanha>,
): Promise<Campanha> {
  const record = await pb.collection('campanhas').update<Campanha>(id, data)
  await registrarLog('ATUALIZAR', 'campanhas', record.id, `Campanha atualizada: "${record.titulo}"`)
  return record
}

export async function alternarStatusCampanha(
  id: string,
  statusAtual: 'ativo' | 'inativo',
): Promise<Campanha> {
  const novoStatus = statusAtual === 'ativo' ? 'inativo' : 'ativo'
  const record = await pb.collection('campanhas').update<Campanha>(id, { status: novoStatus })
  await registrarLog('ALTERAR_STATUS', 'campanhas', record.id, `Status alterado para ${novoStatus}`)
  return record
}

export async function excluirCampanha(id: string, titulo?: string): Promise<boolean> {
  const success = await pb.collection('campanhas').delete(id)
  if (success) {
    await registrarLog('EXCLUIR', 'campanhas', id, `Campanha excluída: "${titulo || id}"`)
  }
  return success
}
