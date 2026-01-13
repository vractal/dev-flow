/**
 * Composable for building image URLs from bucket storage
 * Centralizes the logic for resolving image paths to full URLs
 */
export function useImageUrl() {
  const config = useRuntimeConfig()

  const bucketUrl = computed(() => config.public?.storageBucketUrl || '')

  /**
   * Get full URL for an image/file path
   * - If url starts with 'http', returns as-is (already complete URL)
   * - Otherwise, prepends bucket URL (removing leading slash if present)
   */
  function getFullUrl(url: string | null | undefined): string {
    if (!url) return ''
    if (url.startsWith('http')) return url
    // Path relativo - remover / inicial se houver e concatenar com bucket
    const cleanUrl = url.startsWith('/') ? url.slice(1) : url
    return bucketUrl.value + cleanUrl
  }

  return {
    bucketUrl,
    getFullUrl,
  }
}
