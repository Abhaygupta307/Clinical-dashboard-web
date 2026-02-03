'use client'

import useFetch from '@/hooks/useFetch'
import { cn, toPascalCase } from '@/libs/utils'
import { PatientContext } from '@/providers/patient-provider'
// import {
//   faCircleExclamation,
//   faDownload,
//   faEllipsis,
//   faFax,
//   // faFilter,
//   faPhoneVolume,
// } from '@fortawesome/pro-regular-svg-icons'
// import { faLocationArrow } from '@fortawesome/pro-solid-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
import { Button } from '@/components/ui/button'
// import { Badge } from '@/components/ui/badge'
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from '@/components/ui/dropdown-menu'
// Spinner removed - using CSS spinner instead
import { useVirtualizer } from '@tanstack/react-virtual'
import {
  forwardRef,
  lazy,
  useContext,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
} from 'react'
// @monogram/ui import removed
import { Textarea } from '@/components/ui/textarea' // Or a custom input
import ReactMarkdown from 'react-markdown'
import { DrawerContent, DrawerHeader, DrawerTitle } from '../ui/drawer'

type Message = {
  role: 'user' | 'bot'
  content: string
}
// const RATING_FILTER_OPTIONS = [
//   { id: '', name: 'All' },
//   { id: '4', name: '4 stars or above' },
//   { id: '3', name: '3 stars or above' },
// ]

// const DrawerContent = lazy(() =>
//   import('@monogram/ui').then((module) => ({ default: module.DrawerContent }))
// )
// const DrawerHeader = lazy(() =>
//   import('@monogram/ui').then((module) => ({ default: module.DrawerHeader }))
// )
// const DrawerTitle = lazy(() =>
//   import('@monogram/ui').then((module) => ({ default: module.DrawerTitle }))
// )
// const FilterPillAsync = lazy(() =>
//   import('@monogram/ui').then((module) => ({ default: module.FilterPillAsync }))
// )

export const CopilotTool = forwardRef((props, ref) => {
  const [messages, setMessages] = useState<Message[]>([])
  const [input, setInput] = useState<string>('')
  const [isTyping, setIsTyping] = useState(false)
  const chatRef = useRef<HTMLDivElement>(null)

  const resetChat = () => {
    setMessages([])
    setInput('')
  }

  // Auto-scroll to bottom on new message
  useEffect(() => {
    if (chatRef.current) {
      chatRef.current.scrollTop = chatRef.current.scrollHeight
    }
  }, [messages])

  const handleSend = async () => {
    if (!input.trim()) return

    // User message
    const userMessage: Message = { role: 'user', content: input }
    setMessages((prev) => [...prev, userMessage])
    setInput('') // Clear the input field

    // Track event (optional)
    await fetch('/api/track', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        userId: 'user-123',
        event: 'Chat Message Sent',
        properties: { message: input, source: 'Copilot Drawer' },
      }),
    })

    // Send to API (update this with your actual backend API)
    const apiPayload = {
      messages: [{ role: 'user', content: input }],
    }

    setIsTyping(true) // Show typing indicator before bot responds

    try {
      // Make API request to Azure OpenAI or your backend
      const response = await fetch('/api/track', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(apiPayload),
      })

      if (response.ok) {
        const data = await response.json()

        // Extract the bot's message content from the response
        const botMessage: Message = {
          role: 'bot',
          content:
            data.choices[0].message.content || '🤖 Here’s a simulated response',
        }

        // Add bot's message to the chat
        setMessages((prev) => [...prev, botMessage])
        setIsTyping(false) // Hide typing indicator after bot responds
      } else {
        console.error('Error with API response')
        setIsTyping(false)
      }
    } catch (error) {
      console.error('Error communicating with API:', error)
      setIsTyping(false)
    }
  }

  const handleKeyDown = (e: React.KeyboardEvent) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault()
      handleSend()
    }
  }

  return (
    <DrawerContent className="max-h-full overflow-hidden">
      <DrawerHeader className="flex items-center justify-between w-full">
        <DrawerTitle>Copilot Assistant</DrawerTitle>
        <div className="ml-auto flex items-center space-x-2">
          <Button
            variant={'default'}
            onClick={resetChat}
            className="text-[13px] font-normal text-[#003220] min-w-max max-h-max py-0"
            size={'sm'}
          >
            Reset Chat
          </Button>
        </div>
      </DrawerHeader>

      <div className="flex flex-col gap-[8px] h-[calc(100vh-41px)]">
        {/* Chat area */}
        <div
          ref={chatRef}
          className="flex-1 overflow-y-auto px-4 py-6 space-y-4"
        >
          {messages.map((msg, idx) => {
            const isUser = msg.role === 'user'
            const time = new Date().toLocaleTimeString([], {
              hour: '2-digit',
              minute: '2-digit',
            })

            return (
              <div
                key={idx}
                className={cn(
                  'group flex items-end gap-3 w-full',
                  isUser ? 'justify-start' : 'justify-end'
                )}
              >
                {/* Avatar */}
                <div
                  className="flex items-center justify-center text-xs font-bold text-dark-green"
                  style={{
                    width: '32px',
                    height: '32px',
                    borderRadius: '24px',
                    padding: '8px',
                    backgroundColor: '#D9F6ED',
                    gap: '10px',
                  }}
                >
                  {isUser ? 'U' : 'AI'}
                </div>

                {/* Message bubble container */}
                <div
                  className={cn(
                    'relative max-w-[75%] flex flex-col',
                    isUser ? 'items-start' : 'items-end'
                  )}
                >
                  {/* Copy button (AI only) */}
                  {!isUser && (
                    <button
                      onClick={() => navigator.clipboard.writeText(msg.content)}
                      className="absolute top-2 right-2 text-gray-400 hover:text-gray-600 opacity-0 group-hover:opacity-100 transition-opacity text-xs"
                      title="Copy"
                    >
                      📋
                    </button>
                  )}

                  {/* Message bubble */}
                  <div
                    className={cn(
                      'rounded-lg px-4 py-3 text-sm whitespace-pre-wrap shadow-sm',
                      isUser
                        ? 'bg-gray-100 text-gray-800 rounded-br-none'
                        : 'bg-white text-gray-900 border border-gray-300 rounded-bl-none'
                    )}
                  >
                    <div className="text-[13px] font-normal whitespace-pre-wrap text-left dark:text-white text-black">
                      <ReactMarkdown>{msg.content}</ReactMarkdown>
                    </div>
                  </div>

                  {/* Timestamp */}
                  <span className="text-[10px] text-gray-500 dark:text-gray-400 mt-1">
                    {time}
                  </span>
                </div>
              </div>
            )
          })}

          {/* Typing Indicator */}
          {isTyping && (
            <div className="flex items-center gap-3 text-sm text-gray-500 px-2">
              <div className="w-8 h-8 rounded-full bg-gray-300 flex items-center justify-center text-sm font-semibold text-white">
                AI
              </div>
              <div className="flex gap-1">
                <span className="animate-bounce [animation-delay:-0.3s]">
                  .
                </span>
                <span className="animate-bounce [animation-delay:-0.15s]">
                  .
                </span>
                <span className="animate-bounce">.</span>
              </div>
            </div>
          )}
        </div>

        {/* Input Bar */}
        <div className="border-t bg-white p-4">
          <form
            onSubmit={(e) => {
              e.preventDefault()
              handleSend()
            }}
            className="flex gap-2 items-end"
          >
            <Textarea
              value={input}
              onChange={(e) => setInput(e.target.value)}
              onKeyDown={handleKeyDown}
              placeholder="Ask something..."
              rows={1}
              className="flex text-md text-dark-green px-3 w-full rounded-[8px] border border-input bg-form-input ring-offset-background placeholder:text-light-warm-grey focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-blue-700 focus-visible:ring-offset-1 disabled:cursor-not-allowed disabled:opacity-50 active:border-slate hover:border-slate disabled:bg-site-background disabled:border-none read-only:bg-black read-only:bg-opacity-[0.08] read-only:border-none disabled:text-warm-grey read-only:text-warm-grey py-[5px]"
              style={{
                paddingLeft: 'calc(0px + 1.25rem)',
                paddingRight: 'calc(74px + 1.25rem)',
              }}
            />
            <Button
              type="submit"
              disabled={!input.trim()}
              className="inline-flex gap-2 px-[12px] py-[6px] h-[32px] font-medium leading-[20px] justify-center items-center max-w-max rounded-[8px] border border-dark-green bg-dark-green text-white text-sm ring-offset-background transition-all duration-300 ease-in focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-offset-2 focus-visible:ring-blue-700 disabled:pointer-events-none hover:bg-button-hover-green hover:border-button-hover-green active:opacity-90 disabled:hover:bg-dark-green disabled:opacity-80"
            >
              Send
            </Button>
          </form>
        </div>
      </div>
    </DrawerContent>
  )
})

const List = ({ filteredData, isLoading, error }: any) => {
  const parentRef = useRef<HTMLDivElement | null>(null)
  const virtualizer = useVirtualizer({
    count: filteredData.length,
    getScrollElement: () => parentRef.current,
    overscan: 5,
    estimateSize: (index) => 130,
  })

  return (
    <div
      ref={parentRef}
      className="h-[calc(100vh-113px)] overflow-y-auto overflow-x-hidden px-4 mb-4 mac-scroll"
    >
      {!JSON.stringify(filteredData).includes('Tier 1 Provider') &&
        JSON.stringify(filteredData).includes('Tier 2 Provider') && (
          <CardBanner
            variant="info"
            dismissable
            title="Tier 1 Providers"
            description="No Tier 1 Providers available for this patient in selected specialty."
          />
        )}
      {!JSON.stringify(filteredData).includes('Tier 1 Provider') &&
        !JSON.stringify(filteredData).includes('Tier 2 Provider') && (
          <CardBanner
            variant="info"
            dismissable
            title="Tier 1 or 2 Providers"
            description="No Tier 1 or Tier 2 Providers available for this patient in selected specialty."
          />
        )}
      <ul
        className="flex flex-1 flex-col list-none"
        style={{
          height: `${virtualizer.getTotalSize()}px`,
          position: 'relative',
        }}
      >
        {virtualizer.getVirtualItems().map((virtualColumn) => (
          <li
            key={virtualColumn.index}
            data-index={virtualColumn.index}
            ref={virtualizer.measureElement}
            className="flex justify-between border-t first:border-t-0 last:border-b items-start py-4 px-2"
            style={{
              position: 'absolute',
              top: 0,
              left: 0,
              width: '100%',
              height: `${filteredData[virtualColumn.index]}px`,
              transform: `translateY(${virtualColumn.start}px)`,
              backgroundColor: `${
                filteredData[virtualColumn.index].locationName == 'Monogram'
                  ? '#D9F6ED'
                  : ''
              }`,
            }}
          >
            <div className="flex gap-2 justify-start">
              <div className="flex flex-col gap-1 justify-start">
                <span className="text-base font-bold items-center text-neutral-dark flex gap-1">
                  {toPascalCase(filteredData[virtualColumn.index].name)}
                  {filteredData[virtualColumn.index].locationName !=
                    'Monogram' && (
                    <Chip variant="default">
                      {filteredData[virtualColumn.index].client} - In Network
                    </Chip>
                  )}
                  {filteredData[virtualColumn.index].provider_tier != null && (
                    <Chip variant="default">
                      {filteredData[virtualColumn.index].provider_tier}
                    </Chip>
                  )}
                </span>
                <span className="text base items-center text-neutral-dark flex gap-1">
                  {toPascalCase(filteredData[virtualColumn.index].locationName)}
                </span>
                <span className="text-[13px] font-normal text-neutral-dark">
                  {filteredData[virtualColumn.index].specialty}
                </span>
                {/* <Rating
                  rating={filteredData[virtualColumn.index].rating}
                  className="text-rating-yellow self-start"
                /> */}
                {filteredData[virtualColumn.index].locationName !=
                  'Monogram' && (
                  <div>
                    <address className="mt-4 text-[13px] font-normal not-italic">
                      {toPascalCase(filteredData[virtualColumn.index].adddress)}
                    </address>
                    <address className="text-[13px] font-normal not-italic">
                      {toPascalCase(
                        `${filteredData[virtualColumn.index].city}, ${
                          filteredData[virtualColumn.index].state
                        }, ${filteredData[virtualColumn.index].zip}`
                      )}
                    </address>
                    <address className="mt-2 flex gap-4 not-italic items-center">
                      {filteredData[virtualColumn.index].phone && (
                        <a
                          className="flex gap-2 items-center"
                          href={`tel:${
                            filteredData[virtualColumn.index].phone
                          }`}
                        >
                          <FontAwesomeIcon
                            icon={faPhoneVolume}
                            className="w-3 h-3"
                          />
                          {filteredData[virtualColumn.index].phone}
                        </a>
                      )}
                      {filteredData[virtualColumn.index].fax && (
                        <a
                          className="flex gap-2 items-center"
                          href={`tel:${filteredData[virtualColumn.index].fax}`}
                        >
                          <FontAwesomeIcon icon={faFax} className="w-3 h-3" />
                          {filteredData[virtualColumn.index].fax}
                        </a>
                      )}
                    </address>
                  </div>
                )}
              </div>
            </div>
            <div className="flex flex-col gap-2 justify-center w-[98px] h-[72px] items-center bg-site-neutral rounded-[4px]">
              <FontAwesomeIcon
                icon={faLocationArrow}
                className="w-6 h-6 text-dark-green"
              />
              <span className="text-dark-green font-semibold text-[14px] leading-[16px]">
                {filteredData[virtualColumn.index].distance.toFixed(1)} miles
              </span>
            </div>
          </li>
        ))}
      </ul>
    </div>
  )
}

CopilotTool.displayName = 'CopilotTool'

