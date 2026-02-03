'use client'
import { useAppConfigListQuery } from '@/services/app-config/get-app-config-query'
import { useState } from 'react'

interface Props {
  key: string
  type?: 'string' | 'json'
}

const useAppConfig = () => {
  const [key, setKey] = useState<string>()
  const [type, setType] = useState<'string' | 'json'>()
  const { refetch } = useAppConfigListQuery({ key, type }, { enabled: false })

  const getSetting = async ({ key, type = 'string' }: Props) => {
    setKey(key)
    setType(type)
    const setting = await refetch()
    if (setting.isError) {
      throw new Error(setting.error?.message)
    }
    return setting.data
  }

  return { getSetting }
}

export default useAppConfig
