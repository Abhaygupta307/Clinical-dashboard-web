'use client'
import { Button } from "@/components/ui/button"
import Image from 'next/image'
import { useRouter } from 'next/navigation'

function NotFound() {
  const router = useRouter()
  return (
    <main className="flex flex-1 flex-col items-center py-4 max-w-[1148px] w-full mx-auto">
      <div className="flex justify-center items-center lg:items-start flex-col lg:flex-row flex-1 h-full py-10">
        <Image
          className="ml-[25px] mr-[25px] lg:mr-[166px] flex-1"
          src={'/plug-circle-exclamation-duotone.svg'}
          width={200}
          height={177.78}
          alt="page warning image"
        />
        <div className="flex flex-col gap-2 px-6 py-8">
          <h1 className="font-bold text-dark-green">404</h1>
          <h2 className="font-bold text-dark-green">
            You weren&lsquo;t meant to see this...
          </h2>
          <p className="text-dark-green">
            Either the the internet has broken or we couldn&lsquo;t find the
            page you are looking for.
          </p>
          <Button
            variant={'secondary'}
            className="max-w-max mt-6"
            onClick={() => {
              router.replace('/contact-us')
            }}
          >
            Contact us
          </Button>
        </div>
      </div>
    </main>
  )
}

export default NotFound
