'use client'
import { Button } from '@/components/ui/button'
import Image from 'next/image'
import { useRouter } from 'next/navigation'

function NotFound() {
  const router = useRouter()
  return (
    <>
      <div className="mt-[64px] flex flex-wrap gap-4 p-6 mx-auto w-full">
        <main className="flex flex-1 flex-col items-center py-4 max-w-[1148px] w-full mx-auto">
          <div className="flex justify-center items-center lg:items-start flex-col lg:flex-row flex-1 h-full py-10">
            <Image
              className="ml-[25px] mr-[25px] lg:mr-[166px] flex-1"
              src={'/images/plug-circle-exclamation-duotone.svg'}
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
                variant={'primary'}
                className="max-w-max mt-6 text-surface-border px-[12px] py-[6px]"
                onClick={() => {
                  router.replace('/')
                }}
              >
                Take me back
              </Button>
            </div>
          </div>
        </main>
      </div>
    </>
  )
}

export default NotFound
