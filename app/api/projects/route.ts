import { NextResponse } from 'next/server'
import { getProjects } from '@/lib/projects'

export const revalidate = 300

export async function GET() {
  return NextResponse.json(await getProjects())
}
