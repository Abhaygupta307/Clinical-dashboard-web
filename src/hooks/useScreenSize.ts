import { useEffect, useState } from 'react'

function useScreenSize() {
  const [width, setWidth] = useState<number>()
  const [height, setHeight] = useState<number>()

  useEffect(() => {
    const onResize = () => {
      setWidth(window.innerWidth)
      setHeight(window.innerHeight)
    }

    if (typeof window != 'undefined') {
      window.addEventListener('resize', onResize)
      onResize()
    }

    return () => {
      window.removeEventListener('resize', onResize)
    }
  }, [])

  return [width, height]
}

export default useScreenSize
