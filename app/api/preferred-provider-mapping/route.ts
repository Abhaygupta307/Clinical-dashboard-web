import { NextRequest, NextResponse} from 'next/server'

const getData = async (customerName: string) => {
    if (customerName == "CVS%2FAetna")
    {
        customerName = "CVSAetna";
    }
    try {
        const res = await fetch(
            `${process.env.API_BASE_URL}/provider/${customerName}`,
            {
                method: 'GET',
                headers: {
                    'Content-Type': 'application/json',
                }
            }
        )
        if (!res.ok)
        {
            return Promise.reject(`Not found mapping for: ${customerName}`)
        }
        const data = await res.text()
        return data
    } catch (e: unknown) {
        if (e instanceof TypeError) return Promise.reject(e.message)
        else return Promise.reject('Unknown error')
    }
}

export async function GET(request: NextRequest) {
    const customerName = encodeURIComponent(request.nextUrl.searchParams.get('customerName') ?? '');
    try {
        if(!customerName)
        {
            return Promise.reject('no customer name included')
        }
        const data = await getData(customerName)
        return NextResponse.json(data)
    } catch (err: any)
    {
        console.error(`PROVIDER_MAPPING: ${err}`)
        return NextResponse.json([],{status:404})
    }
}
