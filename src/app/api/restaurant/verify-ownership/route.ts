import { NextResponse } from 'next/server'
import connect from '@/utils/db'
import Restaurant from '@/models/Restaurant'

export async function POST(request: Request) {
  try {
    await connect()
    const { userId, resName } = await request.json()
    const rest = await Restaurant.findOne({
      user: userId
    })
    
    return NextResponse.json({ verified: !!rest })
  } catch (error) {
    return NextResponse.json(
      { error: 'Internal Server Error' },
      { status: 500 }
    )
  }
}