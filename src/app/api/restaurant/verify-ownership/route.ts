import { NextResponse } from 'next/server'
import connect from '@/utils/db'
import Restaurant from '@/models/Restaurant'

export async function POST(request: Request) {
  try {
    await connect()
    const { userId, name } = await request.json()
    const rest = await Restaurant.findOne({
      user: userId
    })
    if (rest && rest.name === name ) {
      return NextResponse.json({ verified: !!rest })
    } else if (rest) {
      return NextResponse.json({ verified: !rest })
    }
    return NextResponse.json({ verified: !!rest });
  } catch (error) {
    const errorMessage = error instanceof Error ? error.message : "";
    return NextResponse.json(
      { error: 'Internal Server Error' , errorMessage },
      { status: 500 }
    )
  }
}