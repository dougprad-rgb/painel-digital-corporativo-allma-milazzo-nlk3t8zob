import pb from '@/lib/pocketbase/client'
import type { Aniversariante } from '@/types'
import { registrarLog } from './auditoria'

export async function listarAniversariantes(somenteAtivos = false): Promise<Aniversariante[]> {
  const filter = somenteAtivos ? 'status = "ativo"' : ''
  const records = await pb.collection('aniversariantes').getFullList<Aniversariante>({
    filter,
    sort: 'nascimento,nome',
  })
  return records
}

/**
 * Retorna somente os aniversariantes do mês atual (1 a 12),
 * que autorizaram divulgação e estão ativos, ordenados estritamente pelo DIA do mês
 */
export async function listarAniversariantesDoMesAtual(): Promise<Aniversariante[]> {
  const all = await listarAniversariantes(true)
  const currentMonth = new Date().getMonth() + 1 // 1 a 12

  const doMes = all.filter((item) => {
    if (!item.autoriza_divulgacao) return false
    if (!item.nascimento) return false
    // nascimento no formato YYYY-MM-DD
    const parts = item.nascimento.split('T')[0].split('-')
    if (parts.length >= 2) {
      const mesItem = parseInt(parts[1], 10)
      return mesItem === currentMonth
    }
    return false
  })

  // Ordenar pelo dia do nascimento (sem levar em conta o ano)
  doMes.sort((a, b) => {
    const diaA = parseInt(a.nascimento.split('T')[0].split('-')[2] || '0', 10)
    const diaB = parseInt(b.nascimento.split('T')[0].split('-')[2] || '0', 10)
    return diaA - diaB
  })

  return doMes
}

export async function obterAniversariante(id: string): Promise<Aniversariante> {
  return await pb.collection('aniversariantes').getOne<Aniversariante>(id)
}

export async function criarAniversariante(
  data: FormData | Partial<Aniversariante>,
): Promise<Aniversariante> {
  const record = await pb.collection('aniversariantes').create<Aniversariante>(data)
  await registrarLog(
    'CRIAR',
    'aniversariantes',
    record.id,
    `Aniversariante cadastrado: "${record.nome}" (${record.setor})`,
  )
  return record
}

export async function atualizarAniversariante(
  id: string,
  data: FormData | Partial<Aniversariante>,
): Promise<Aniversariante> {
  const record = await pb.collection('aniversariantes').update<Aniversariante>(id, data)
  await registrarLog(
    'ATUALIZAR',
    'aniversariantes',
    record.id,
    `Aniversariante atualizado: "${record.nome}"`,
  )
  return record
}

export async function alternarStatusAniversariante(
  id: string,
  statusAtual: 'ativo' | 'inativo',
): Promise<Aniversariante> {
  const novoStatus = statusAtual === 'ativo' ? 'inativo' : 'ativo'
  const record = await pb
    .collection('aniversariantes')
    .update<Aniversariante>(id, { status: novoStatus })
  await registrarLog(
    'ALTERAR_STATUS',
    'aniversariantes',
    record.id,
    `Status alterado para ${novoStatus}`,
  )
  return record
}

export async function excluirAniversariante(id: string, nome?: string): Promise<boolean> {
  const success = await pb.collection('aniversariantes').delete(id)
  if (success) {
    await registrarLog('EXCLUIR', 'aniversariantes', id, `Aniversariante excluído: "${nome || id}"`)
  }
  return success
}
