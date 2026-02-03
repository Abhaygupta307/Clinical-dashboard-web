import { useEffect, useRef, useState } from 'react'

export default function useFetch<T>(
  url: string,
  responseType: 'json' | 'text' = 'json',
  autoFetch: boolean = true,
  payload?: { [key: string]: string },
  method: 'GET' | 'POST' = 'GET'
) {
  const [isLoading, setIsLoading] = useState(autoFetch)
  const [error, setError] = useState<any>(null)
  const [data, setData] = useState<T | null>(null)
  const abortController = useRef<AbortController>()

  const getData = async (payload?: { [key: string]: string }) => {
    abortController.current = new AbortController()
    const axios = await import('axios')
    try {
      let res
      if (method == 'POST') {
        res = await axios.default.post(url, {
          data: payload,
          signal: abortController.current.signal,
        })
      } else {
        res = await axios.default(url, {
          params: payload,
          signal: abortController.current.signal,
        })
      }
      let data
      // if (responseType == 'text') data = await res
      data = res.data
      if (res.status != 200) throw new Error(data.error)

      return data
    } catch (e: unknown) {
      if (e instanceof axios.AxiosError) {
        if (e.code === 'ERR_CANCELED') {
          return Promise.reject('Request was cancelled')
        }
        return Promise.reject({ code: e.response?.status, message: e.message })
      } else return Promise.reject('Unknown Error')
    }
  }

  useEffect(() => {
    if (autoFetch) {
      setIsLoading(true)
      getData(payload)
        .then((data) => {
          setData(data)
          setIsLoading(false)
        })
        .catch((error) => {
          setIsLoading(false)
          if (error !== 'Request was cancelled') {
            setData(null)
            setError({ error })
          } else {
            setError(null)
          }
        })
    }

    return () => {
      abortController.current?.abort()
      setError(null)
      setIsLoading(false)
      setData(null)
    }
  }, [])

  const refresh = (newPayload?: { [key: string]: any }) => {
    abortController.current?.abort()
    setError(null)
    setIsLoading(true)
    getData(newPayload)
      .then((data) => {
        setData(data)
        setIsLoading(false)
      })
      .catch((error) => {
        setIsLoading(false)
        if (error !== 'Request was cancelled') {
          setData(null)
          setError({ error })
        } else {
          setError(null)
        }
      })
  }

  const refreshAsync = async (newPayload?: { [key: string]: any }) => {
    abortController.current?.abort()
    try {
      const data = await getData(newPayload)
      return { data, error: null, setData, setError }
    } catch (error) {
      return { data: null, error, setData, setError }
    }
  }

  return {
    data,
    error,
    isLoading,
    refresh,
    refreshAsync,
    // cancel: () => abortController.abort(),
  }
}
