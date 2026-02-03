// @monogram/ui import removed

export const SkeletonCard = () => {
  return (
    <Card className="bg-white w-full border-0 shadow-none text-dark-green max-w-[451px] skeleton rounded-lg max-h-max">
      <CardContent className="flex flex-col gap-1 p-0">
        <div className="p-6 w-full pb-0">
          <p className="skeleton__text mb-4">Title</p>

          <p className="mb-3 text-base skeleton__text w-1/2">Description</p>
        </div>
        <div className="flex gap-4 items-center px-6 py-4 border-t border-solid border-border-secondary">
          <div className="skeleton__button h-8 w-24">Button</div>
          <div className="skeleton__button h-8 w-8">Button</div>
        </div>
      </CardContent>
    </Card>
  )
}

