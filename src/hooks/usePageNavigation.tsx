import { usePathname, useRouter, useSearchParams } from 'next/navigation'
import { useRef } from 'react'
export const usePageNavigation = () => {
  const params = useSearchParams()
  const path = usePathname()
  const pageParams = useRef<Record<string, string>>({})
  const router = useRouter()

  pageParams.current = Object.fromEntries(
    Array.from(params.entries()).map(([key, value]) => [key, value])
  )

  const page = path.split('/').pop() || ''
  const navigateTo = (path: string) => {
    const href = `${path}?${params}`
    router.push(href)
  }

  const navigateBack = () => {
    router.back()
  }

  return { page, params: pageParams.current, navigateTo, navigateBack }
}
