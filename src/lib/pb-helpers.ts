import pb from '@/lib/pocketbase/client'

/**
 * Retorna a URL segura para exibição de arquivo salvo no PocketBase ou fallback para imagem_url/placeholder
 */
export function getPbImageUrl(
  record: { id: string; collectionName?: string; collectionId?: string } | null | undefined,
  fileName?: string | null,
  fallbackUrl?: string | null,
): string | null {
  if (record && fileName && typeof fileName === 'string' && fileName.trim() !== '') {
    return pb.files.getURL(record as unknown as import('pocketbase').RecordModel, fileName)
  }
  if (fallbackUrl && typeof fallbackUrl === 'string' && fallbackUrl.trim() !== '') {
    return fallbackUrl
  }
  return null
}
