import { UIEventHandler, useEffect, useRef, useState } from 'react'

export const useContainer = () => {
  const [scrollTop, setScrollTop] = useState(0)
  const [isScrolled, setIsScrolled] = useState(false)
  const containerRef = useRef<HTMLDivElement | null>(null)
  const handleScroll: UIEventHandler = (e) => {
    const scrollTop = e.currentTarget.scrollTop || 0
    setScrollTop(scrollTop)
    setIsScrolled(scrollTop >= 16)
  }

  useEffect(() => {
    const container = document.getElementById('page-container')
    if (container) {
      containerRef.current = container as HTMLDivElement
    }
  }, [])

  return {
    scrollTop,
    handleScroll,
    container: containerRef.current,
    isScrolled,
  }
}
