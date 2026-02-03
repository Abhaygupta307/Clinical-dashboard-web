// @monogram/ui import removed;

interface CardContainerProps {
  title: string
  children: any
  className?: string
}

const CardContainer: React.FC<CardContainerProps> = ({
  title,
  children,
  className = '',
}) => {
  return (
    <Card className={`bg-white py-4 w-full shadow-none px-6  pb-4 border-none ${className}`}>
      <CardContent className="p-0 mb-2 text-base font-semibold text-dark-green flex gap-[8px] leading-4">
        <span>{title}</span>
      </CardContent>
      {children}
    </Card>
  )
}

export default CardContainer

