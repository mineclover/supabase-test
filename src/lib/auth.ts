import { createClient } from '@/lib/supabase/server'
import { prisma } from '@/lib/prisma'
import { redirect } from 'next/navigation'

export async function getCurrentUser() {
  const supabase = await createClient()

  const { data: { user }, error } = await supabase.auth.getUser()

  if (error || !user) {
    return null
  }

  // Supabase 사용자가 존재하면 Prisma를 통해 DB에서 사용자 정보를 가져오거나 생성
  let dbUser = await prisma.user.findUnique({
    where: { id: user.id }
  })

  if (!dbUser) {
    // DB에 사용자가 없으면 새로 생성
    dbUser = await prisma.user.create({
      data: {
        id: user.id,
        email: user.email || '',
        name: user.user_metadata?.name || null
      }
    })
  }

  return {
    ...user,
    dbUser
  }
}

export async function requireAuth() {
  const user = await getCurrentUser()

  if (!user) {
    redirect('/auth/login')
  }

  return user
}