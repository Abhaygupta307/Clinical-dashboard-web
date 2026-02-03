import React, {
  createContext,
  ReactNode,
  useContext,
  useEffect,
  useState,
} from 'react'

type NavigationContextType = {
  currentRoute: string
  navigate: (route: string) => void
}

const NavigationContext = createContext<NavigationContextType | undefined>(
  undefined
)

export const useNavigation = () => {
  const context = useContext(NavigationContext)
  if (!context) {
    throw new Error('useNavigation must be used within a NavigationProvider')
  }
  return context
}

type NavigationProviderProps = {
  children: ReactNode
  initialRoute?: string
}

export const NavigationProvider: React.FC<NavigationProviderProps> = ({
  children,
  initialRoute = '/',
}) => {
  const [currentRoute, setCurrentRoute] = useState(initialRoute)

  // navigation start event handler
  const handleNavigationStart = (event: CustomEvent) => {
    const { detail } = event
    if (detail && typeof detail === 'string') {
      setCurrentRoute(detail)
      // Optionally, you can handle additional logic here, like logging or analytics
    }
  }

  // Listen for custom navigation events
  useEffect(() => {
    window.addEventListener(
      'navigationStart',
      handleNavigationStart as EventListener
    )
    return () => {
      window.removeEventListener(
        'navigationStart',
        handleNavigationStart as EventListener
      )
    }
  }, [])

  // navigation finish event handler
  const handleNavigationFinish = (event: CustomEvent) => {
    const { detail } = event
    if (detail && typeof detail === 'string') {
      setCurrentRoute(detail)
      // Optionally, you can handle additional logic here, like logging or analytics
    }
  }
  // Listen for custom navigation finish events
  useEffect(() => {
    window.addEventListener(
      'navigationFinish',
      handleNavigationFinish as EventListener
    )
    return () => {
      window.removeEventListener(
        'navigationFinish',
        handleNavigationFinish as EventListener
      )
    }
  }, [])

  const navigate = (route: string) => {
    setCurrentRoute(route)
    // Optionally, integrate with react-router or window.history here
  }

  return (
    <NavigationContext.Provider value={{ currentRoute, navigate }}>
      {children}
    </NavigationContext.Provider>
  )
}
