import { faInfoCircle } from '@fortawesome/pro-regular-svg-icons'
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome'
// @monogram/ui import removed

export const PageHeaderInfo = ({ children }: { children: React.ReactNode }) => {
  return (
    <Popover>
      <PopoverTrigger asChild>
        <Button variant="tertiary" className="w-[32px]">
          <FontAwesomeIcon icon={faInfoCircle} className="w-3 h-3" />
        </Button>
      </PopoverTrigger>
      <PopoverContent
        className="min-w-[325px] w-fit z-[999] py-3 px-4 flex flex-col gap-2"
        side="bottom"
        arrowClassName="[&_rect]:z-10 [&_path]:z-10"
        align="end"
        alignOffset={-4}
      >
        {children}
      </PopoverContent>
    </Popover>
  )
}

