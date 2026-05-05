import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import HomeClient from '@/components/home-client'

export default async function HomePage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()
  if (!user) redirect('/login')

  const { data: habits } = await supabase
    .from('habits')
    .select('habit_id')
    .eq('user_id', user.id)
    .eq('is_active', true)
    .limit(1)

  if (!habits || habits.length === 0) redirect('/onboarding')

  const { data: profile } = await supabase
    .from('profiles')
    .select('nickname')
    .eq('user_id', user.id)
    .single()

  return <HomeClient nickname={profile?.nickname ?? ''} />
}
