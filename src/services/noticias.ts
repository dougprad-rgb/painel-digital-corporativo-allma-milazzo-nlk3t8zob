import pb from '@/lib/pocketbase/client'
import type { Noticia } from '@/types'
import { registrarLog } from './auditoria'

export async function listarNoticias(somenteAtivas = false): Promise<Noticia[]> {
  const filter = somenteAtivas ? 'status = "ativo"' : ''
  const records = await pb.collection('noticias').getFullList<Noticia>({
    filter,
    sort: '-destaque,-data_publicacao,-created',
  })
  return records
}

export async function obterNoticia(id: string): Promise<Noticia> {
  return await pb.collection('noticias').getOne<Noticia>(id)
}

export async function criarNoticia(data: FormData | Partial<Noticia>): Promise<Noticia> {
  const record = await pb.collection('noticias').create<Noticia>(data)
  await registrarLog('CRIAR', 'noticias', record.id, `Notícia criada: "${record.titulo}"`)
  return record
}

export async function atualizarNoticia(
  id: string,
  data: FormData | Partial<Noticia>,
): Promise<Noticia> {
  const record = await pb.collection('noticias').update<Noticia>(id, data)
  await registrarLog('ATUALIZAR', 'noticias', record.id, `Notícia atualizada: "${record.titulo}"`)
  return record
}

export async function alternarStatusNoticia(
  id: string,
  statusAtual: 'ativo' | 'inativo',
): Promise<Noticia> {
  const novoStatus = statusAtual === 'ativo' ? 'inativo' : 'ativo'
  const record = await pb.collection('noticias').update<Noticia>(id, { status: novoStatus })
  await registrarLog('ALTERAR_STATUS', 'noticias', record.id, `Status alterado para ${novoStatus}`)
  return record
}

export async function excluirNoticia(id: string, titulo?: string): Promise<boolean> {
  const success = await pb.collection('noticias').delete(id)
  if (success) {
    await registrarLog('EXCLUIR', 'noticias', id, `Notícia excluída: "${titulo || id}"`)
  }
  return success
}
