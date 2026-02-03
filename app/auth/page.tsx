'use client'
import useFetch from '@/hooks/useFetch'
import { useSiteState } from '@/providers/site-provider'
import { getCookie } from 'cookies-next'
import { useRouter, useSearchParams } from 'next/navigation'
import { useState, useEffect } from 'react'
import { Button } from '@/components/ui/button'
// Spinner removed - using CSS spinner instead
function Auth() {
  const { siteSettings } = useSiteState()
  const router = useRouter()
  const params = useSearchParams()
  const athenaAuth = useFetch<any>(`auth/athena-token`, 'json', false)
  const env = siteSettings?.SERVER_ENV || 'development'

  useEffect(() => {
    localStorage.clear()
  }, [])
  const [externalPopup, setExternalPopup] = useState<Window | null>(null)
  const [externalPopupSF, setExternalPopupSF] = useState<Window | null>(null)
  const [isAuthenticating, setIsAuthenticating] = useState(false)
  const connectClick = async () => {
    const width = 500
    const height = 400
    const left = window.screenX + (window.outerWidth - width) / 2
    const top = window.screenY + (window.outerHeight - height) / 2.5
    const endpoint =
      params.get('provider') == 'sf' ? 'force/authorize' : 'auth/authorize'
    const url = `${window.location.origin}/${endpoint}?${params.toString()}`

    if (params.get('provider') != 'sf') {
      const url = `${
        window.location.origin
      }/force/authorize?fromathena=true&${params.toString()}`
      const popup1 = window.open(
        url,
        '_blank',
        `popup=1,width=${width},height=${height},left=${left},top=${top}`
      )
      setExternalPopupSF(popup1)
    }

    const popup = window.open(
      url,
      '_blank',
      `popup=1,width=${width},height=${height},left=${left},top=${top}`
    )
    if (popup) {
      setExternalPopup(popup)
      setIsAuthenticating(true)
    }
  }

  useEffect(() => {
    if (
      params.get('provider') == 'sf' &&
      getCookie(`sf_access_token:${env}`)?.toString()
    ) {
      window.location.href = `/force/auth?patientId=${params.get('patientId')}`
    } else {
      connectClick()
      // document.getElementById('auth-button')?.click()
    }
  }, [])

  useEffect(() => {
    if (!externalPopup) {
      return
    }

    const timer = setInterval(() => {
      if (!externalPopup) {
        timer && clearInterval(timer)
        return
      }

      try {
        const currentUrl = externalPopup.location.href
        if (!currentUrl) {
          return
        }
        const searchParams = new URL(currentUrl).searchParams
        const code = searchParams.get('code')
        if (code) {
          setExternalPopup(null)
          externalPopup.close()
        }
        // clearInterval(timer)
      } catch (e) {
        console.log(e)
      }
    }, 2000)

    return () => timer && clearInterval(timer)
  }, [externalPopup])

  useEffect(() => {
    if (!externalPopupSF) {
      return
    }

    const timer = setInterval(() => {
      if (!externalPopupSF) {
        timer && clearInterval(timer)
        return
      }

      try {
        const currentUrl = externalPopupSF.location.href
        if (!currentUrl) {
          return
        }
        const searchParams = new URL(currentUrl).searchParams
        const code = searchParams.get('code')
        if (code) {
          setExternalPopupSF(null)
          externalPopupSF.close()
        }
        // clearInterval(timer)
      } catch (e) {
        console.log(e)
      }
    }, 2000)

    return () => timer && clearInterval(timer)
  }, [externalPopupSF])

  useEffect(() => {
    if (isAuthenticating && !externalPopup && !externalPopupSF) {
      if (params.get('provider') != 'sf') {
        // athenaAuth.refresh({ code })
        window.location.href = `/force?fromathena=true`
      } else {
        const view = params.get('view') ? '&view=' + params.get('view') : ''
        const sfVisit = params.get('sfvisit')
          ? '&sfvisit=' + params.get('sfvisit')
          : ''
        window.location.href = `/force/auth?patientId=${params.get(
          'patientId'
        )}${view}${sfVisit}`
      }
      setTimeout(() => {
        setIsAuthenticating(false)
      }, 2000)
    }
  }, [isAuthenticating, externalPopup, externalPopupSF])

  useEffect(() => {
    if (athenaAuth.data && athenaAuth.data.access_token) {
      window.location.href = '/'
    }
  }, [athenaAuth.data])
  return (
    <div className="mx-auto mt-[135px] flex flex-col bg-white rounded-sm p-12 max-w-[450px] justify-center items-center gap-2">
      {/* <div className="w-[200px] h-[200px] relative flex justify-center items-center"> */}
      {/* <NewWindow
        onBlock={() => {
          document.getElementById('auth-button')?.click()
        }}
      /> */}
      <picture className="object-cover w-[200px] h-full rounded-sm">
        <source
          srcSet={`/images/webp/${
            params.get('provider') == 'sf' ? 'salesforce' : 'athena'
          }.webp`}
          type="image/webp"
        />
        <img
          className="w-full h-full object-cover "
          src={`/images/${
            params.get('provider') == 'sf' ? 'salesforce' : 'athena'
          }.png`}
          alt="Article image"
        />
      </picture>
      {/* </div> */}
      <span className="leading-[28.8px]">
        Authentication needed to load the Clinical Dashboard.
      </span>
      <Button
        id="auth-button"
        variant={'secondary'}
        className="max-w-max"
        onClick={connectClick}
        disabled={isAuthenticating}
      >
        {isAuthenticating ? <Spinner className="w-4 h-4" /> : null}
        Authenticate
      </Button>
    </div>
  )
}

export default Auth
