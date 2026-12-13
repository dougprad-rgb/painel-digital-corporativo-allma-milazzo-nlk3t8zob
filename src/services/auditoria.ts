import pb from '@/lib/pocketbase/client'
import type { AuditoriaLog } from '@/types'

export async function registrarLog(
  acao: string,
  entidade: string,
  registro_id: string | undefined,
  detalhes?: string,
): Promise<void> {
  try {
    const userEmail = pb.authStore.model?.email || 'sistema@dealsys.com.br'
    await pb.collection('auditoria_logs').create<AuditoriaLog>({
      acao,
      entidade,
      registro_id: registro_id || '',
      usuario_email: userEmail,
      detalhes: detalhes || '',
    })
  } catch (err) {
    // Falha silenciosa no log para não bloquear a operação principal
    console.error('Falha ao gravar auditoria_log', err)
  }
}

export async function listarLogs(limit = 50): Promise<AuditoriaLog[]> {
  const records = await pb.collection('auditoria_logs').getList<AuditoriaLog>(1, limit, {
    sort: '-created',
  })
  return records.items
}
