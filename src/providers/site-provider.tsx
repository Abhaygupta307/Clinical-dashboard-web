'use client'

import { useSiteSettingsQueries } from '@/services/site-settings/get-site-settings-query'
import { useSessionProfileQuery } from '@/services/session/get-session-query'
import { setUser } from '@/redux/actions/user'
import { createContext, PropsWithChildren, useContext, useEffect } from 'react'
import { useDispatch } from 'react-redux'
import { AppDispatch } from '@/redux/store'
import Script from 'next/script'

interface SiteState {
  siteSettings?: { [key: string]: string }
  featureFlags?: { [key: string]: boolean }
}
interface SiteAction {
  // handleCookiesSettingsChange: (settings: { [key: string]: boolean }) => void
}

const StateContext = createContext<SiteState | undefined>(undefined)
const ActionContext = createContext<SiteAction | undefined>(undefined)

export const useSiteState = (): SiteState => {
  const context = useContext(StateContext)
  if (context === undefined) {
    throw new Error('useStateContext must be used within a StateProvider')
  }
  return context
}

export const useSiteAction = (): SiteAction => {
  const context = useContext(ActionContext)
  if (context === undefined) {
    throw new Error('useActionContext must be used within an ActionProvider')
  }
  return context
}

export const SiteProvider: React.FC<PropsWithChildren> = ({ children }) => {
  const dispatch = useDispatch<AppDispatch>()
  const { appSetting, featureFlags } = useSiteSettingsQueries()
  const { data: profile } = useSessionProfileQuery()

  // Dispatch profile to Redux when it's loaded
  useEffect(() => {
    if (profile) {
      dispatch(setUser(profile))
    }
  }, [profile, dispatch])

  // Value to be provided by the context
  const values = {
    siteSettings: appSetting,
    featureFlags,
  }

  // Check if Clarity should be loaded based on APP_URL from site settings
  const shouldLoadClarity =
    appSetting?.APP_URL &&
    [
      'https://athena-embedded.azurewebsites.net',
      'https://athena-embedded-prod.azurewebsites.net',
      'https://p360.monogramhealth.com',
    ].includes(appSetting.APP_URL)

  const actions = {} // useMemo(() => ({/* function */}), [/* dependencies */])
  return (
    <ActionContext.Provider value={actions}>
      <StateContext.Provider value={values}>
        {shouldLoadClarity && (
          <Script src="/clarity.js" strategy="lazyOnload" />
        )}
        {children}
      </StateContext.Provider>
    </ActionContext.Provider>
  )
}
