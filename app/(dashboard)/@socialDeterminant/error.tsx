'use client'

import ComponentError from '@/components/error/component-error'

function Error({
  reset,
}: {
  error: Error & { digest?: string }
  reset: () => void
}) {
  return <ComponentError onRefresh={reset} title="Social Determinants" />
}

export default Error
