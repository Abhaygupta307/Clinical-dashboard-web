'use client'
import { useCallback, useEffect, useRef, useState } from 'react'
import * as signalR from '@microsoft/signalr'
// useToast removed - using native browser notifications
import { useSiteState } from '@/providers/site-provider'

export interface UseSignalRProps {
  onConnectionStarted?: () => void
  onMessage?: (message: any) => void
  onConnectionStopped?: () => void
}

export const useSignalR = ({
  onConnectionStarted,
  onMessage,
  onConnectionStopped,
}: UseSignalRProps = {}) => {
  const { siteSettings } = useSiteState()
  const connection = useRef<signalR.HubConnection | null>(null)
  const { toast } = useToast()
  function onMessageReceived(message: any, callback?: (data: any) => void) {
    const data = JSON.parse(message)
    if (callback) {
      callback(data)
    } else {
      onMessage?.(data)
    }
  }

  const start = useCallback(
    async (onMessageCallback?: (message: any) => void) => {
      if (!connection.current) {
        connection.current = new signalR.HubConnectionBuilder()
          .withUrl(siteSettings?.SIGNALR_HUB_URL || '')
          .configureLogging(signalR.LogLevel.Information)
          .build()
      }

      try {
        if (
          connection.current.state !== signalR.HubConnectionState.Disconnected
        ) {
          return
        }
        await connection.current.start()
        if (onConnectionStarted) {
          onConnectionStarted()
        } else {
          toast({
            description: 'Connected to real-time updates',
            variant: 'success',
            className: 'flex justify-start items-start p-4 space-x-2',
            duration: 3000,
          })
        }
        connection.current.on('ReceiveMessage', (message) => {
          onMessageReceived(message, onMessageCallback)
        })
        return true
      } catch (err) {
        console.warn('Error starting SignalR connection:', err)
        setTimeout(() => start(), 5000)
      }
    },
    [onConnectionStarted, connection.current, onMessage]
  )

  const stop = async () => {
    if (connection.current) {
      try {
        await connection.current.stop()
        connection.current = null
        if (onConnectionStopped) {
          onConnectionStopped()
        } else {
          toast({
            description: 'Real-time updates connection stopped',
            variant: 'destructive',
            className: 'flex justify-start items-start p-4 space-x-2',
            duration: 3000,
          })
        }
      } catch (err) {
        console.error('Error stopping SignalR connection:', err)
      }
    } else {
      console.error('SignalR connection is not initialized')
    }
  }

  return {
    start,
    stop,
    connection: connection.current,
  }
}
