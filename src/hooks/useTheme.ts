'use client'
import { getCookie, setCookie } from 'cookies-next'
import { useRouter } from 'next/navigation'
import { useState } from 'react'
export interface AppTheme {
  fontSize: 'normal' | 'big'
  mode: 'dark' | 'light'
  toggleDarkMode(_mode: 'dark' | 'light'): void
  adjustFontSize(_size: 'normal' | 'big'): void
}

export const useTheme = () => {
  const [mode, setMode] = useState(getCookie('mode')?.toString())
  const [fontSize, setFontSize] = useState(getCookie('font-size')?.toString())
  const router = useRouter()
  const savedTheme = {
    mode: getCookie('mode')?.toString(),
    fontSize: getCookie('font-size')?.toString(),
    systemMode: getCookie('system-mode')?.toString(),
  }

  const adjustFontSize = (fontSize: 'normal' | 'big') => {
    setCookie('font-size', fontSize, { sameSite: true, path: '/' })
    document.body.classList.remove('big', 'normal')
    document.body.classList.add(fontSize)
    setFontSize(fontSize)
  }

  const toggleDarkMode = (mode: 'light' | 'dark') => {
    setCookie('mode', mode, { sameSite: true, path: '/' })
    document.body.classList.remove('dark', 'light')
    document.body.classList.add(mode)
    setMode(mode)
  }

  const toggleSystemDarkMode = (mode: 'light' | 'dark') => {
    setCookie('system-mode', mode, { sameSite: true, path: '/' })
    router.refresh()
  }

  // useEffect(() => {
  //   if (
  //     savedTheme.systemMode === 'dark' ||
  //     (!savedTheme.systemMode &&
  //       window.matchMedia('(prefers-color-scheme: dark)').matches)
  //   ) {
  //     toggleSystemDarkMode('dark')
  //   } else {
  //     toggleSystemDarkMode('light')
  //   }
  // }, [])

  return {
    toggleDarkMode,
    adjustFontSize,
    ...savedTheme,
    mode,
    fontSize,
  }
}
