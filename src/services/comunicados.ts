import pb from '@/lib/pocketbase/client'
import type { Comunicado } from '@/types'
import { registrarLog } from './auditoria'

export async function listarComunicados(somenteAtivos = false): Promise<Comunicado[]> {
  const filter = somenteAtivos ? 'status = "ativo"' : ''
  const records = await pb.collection('comunicados').getFullList<Comunicado>({
    filter,
    sort: '-created',
  })

  // Priorização: urgente primeiro, depois importante, depois normal
  const prioridadePeso: Record<string, number> = {
    urgente: 3,
    importante: 2,
    normal: 1,
  }

  return records.sort((a, b) => {
    const pesoA = prioridadePeso[a.prioridade] || 1
    const pesoB = prioridadePeso[b.prioridade] || 1
    if (pesoB !== pesoA) return pesoB - pesoA
    return new Date(b.created).getTime() - new Date(a.created).getTime()
  })
}

export async function obterComunicado(id: string): Promise<Comunicado> {
  return await pb.collection('comunicados').getOne<Comunicado>(id)
}

export async function criarComunicado(data: Partial<Comunicado>): Promise<Comunicado> {
  const record = await pb.collection('comunicados').create<Comunicado>(data)
  await registrarLog(
    'CRIAR',
    'comunicados',
    record.id,
    `Comunicado criado: "${record.titulo}" [${record.prioridade}]`,
  )
  return record
}

export async function atualizarComunicado(
  id: string,
  data: Partial<Comunicado>,
): Promise<Comunicado> {
  const record = await pb.collection('comunicados').update<Comunicado>(id, data)
  await registrarLog(
    'ATUALIZAR',
    'comunicados',
    record.id,
    `Comunicado atualizado: "${record.titulo}"`,
  )
  return record
}

export async function alternarStatusComunicado(
  id: string,
  statusAtual: 'ativo' | 'inativo',
): Promise<Comunicado> {
  const novoStatus = statusAtual === 'ativo' ? 'inativo' : 'ativo'
  const record = await pb.collection('comunicados').update<Comunicado>(id, { status: novoStatus })
  await registrarLog(
    'ALTERAR_STATUS',
    'comunicados',
    record.id,
    `Status alterado para ${novoStatus}`,
  )
  return record
}

export async function excluirComunicado(id: string, titulo?: string): Promise<boolean> {
  const success = await pb.collection('comunicados').delete(id)
  if (success) {
    await registrarLog('EXCLUIR', 'comunicados', id, `Comunicado excluído: "${titulo || id}"`)
  }
  return success
}
