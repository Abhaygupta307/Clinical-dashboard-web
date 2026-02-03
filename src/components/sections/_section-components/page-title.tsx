import { useEffect } from 'react'

interface PageTitleProps {
  title: string
  actionComponent?: React.ReactNode
}
function PageTitle({ title, actionComponent }: PageTitleProps) {
  useEffect(() => {
    const handleScroll = () => {}
    window.addEventListener('scroll', handleScroll)
    return () => {
      window.removeEventListener('scroll', handleScroll)
    }
  }, [])

  return (
    <div className="z-[100] w-full group-data-[parent-scroll=true]:shadow-md flex sticky justify-between top-0 pb-4 items-center bg-site-background shadow-none transition-shadow duration-300">
      <h1 className="text-heading-lg text-neutral-dark font-semibold">{title}</h1>
      {actionComponent}
    </div>
  )
}

export default PageTitle

