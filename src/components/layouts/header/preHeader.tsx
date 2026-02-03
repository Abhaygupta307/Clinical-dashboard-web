import { useTheme } from '@/hooks/useTheme'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// import { faPhoneVolume } from '@fortawesome/pro-light-svg-icons'

export const PreHeader = () => {
  const { adjustFontSize, toggleDarkMode, mode } = useTheme()

  const toggleMode = () => {
    if (mode === 'dark') {
      toggleDarkMode('light')
    } else {
      toggleDarkMode('dark')
    }
  }
  return (
    <div className="flex w-auto gap-8 justify-end items-center text-[dark]">
      <a
        href={'tel:+18552122273'}
        className={`flex gap-2 items-center lg:order-1 order-2 text-base big:lg:text-[20.8px]`}
      >
        <div className="flex gap-2 items-center">
          <FontAwesomeIcon
            icon={faPhoneVolume}
            className="text-black w-4 h-4 big:lg:w-6 big:lg:h-6"
          />
          <span className="mt-1">855-212-2273(Toll-free)</span>
        </div>
      </a>

      <div className="flex gap-4 items-end items-center lg:order-2 order-1">
        <button
          className="text-base leading-4 font-normal cursor-pointer hover:opacity-80"
          onClick={() => adjustFontSize('normal')}
        >
          A
        </button>
        <button
          className="text-lg leading-6 font-normal cursor-pointer hover:opacity-80"
          onClick={() => adjustFontSize('big')}
        >
          A
        </button>
      </div>
    </div>
  )
}

