interface PageHeaderProps {
  title: string
  leftComponent?: React.ReactNode
  rightComponent?: React.ReactNode
}
export function PageHeader({
  title,
  leftComponent,
  rightComponent,
}: PageHeaderProps) {
  return (
    <div className="z-[100] w-full group-data-[parent-scroll=true]:shadow-md flex sticky top-0 pb-4 items-center bg-site-background shadow-none transition-shadow duration-300 gap-3">
      <h1 className="text-heading-lg text-neutral-dark font-semibold whitespace-nowrap">
        {title}
      </h1>
      <div className="flex gap-2 items-center w-full">
        <div className="flex-1 flex items-center gap-2">{leftComponent}</div>

        <div className="flex items-center gap-2 ml-auto">{rightComponent}</div>
      </div>
    </div>
  )
}

