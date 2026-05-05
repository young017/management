import { createClient } from '@/lib/supabase/server'
import { getRandomMessage } from '@/lib/nudge-messages'
import { MessageType, NudgeResponse } from '@/lib/types'
import { NextResponse } from 'next/server'

export async function GET() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) {
    return NextResponse.json({ show: false, message_type: 'none', message: '' })
  }

  // 전일 날짜 계산
  const yesterday = new Date()
  yesterday.setDate(yesterday.getDate() - 1)
  const yesterdayStr = yesterday.toISOString().slice(0, 10)

  // 전일 활성 습관 목록
  const { data: habits } = await supabase
    .from('habits')
    .select('habit_id')
    .eq('user_id', user.id)
    .eq('is_active', true)

  if (!habits || habits.length === 0) {
    return NextResponse.json<NudgeResponse>({ show: false, message_type: 'none', message: '' })
  }

  const habitIds = habits.map((h) => h.habit_id)

  // 전일 로그 조회
  const { data: logs } = await supabase
    .from('habit_logs')
    .select('is_done')
    .in('habit_id', habitIds)
    .eq('date', yesterdayStr)

  // 로그 없음 = 앱을 열지 않은 날 → 메시지 없음
  if (!logs || logs.length === 0) {
    return NextResponse.json<NudgeResponse>({ show: false, message_type: 'none', message: '' })
  }

  const doneCount = logs.filter((l) => l.is_done).length
  const totalCount = logs.length

  let message_type: MessageType
  if (doneCount === 0) {
    message_type = 'restart'
  } else if (doneCount < totalCount) {
    message_type = 'praise'
  } else {
    message_type = 'celebrate'
  }

  return NextResponse.json<NudgeResponse>({
    show: true,
    message_type,
    message: getRandomMessage(message_type),
  })
}
