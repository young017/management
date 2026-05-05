'use client'

import { useState, useEffect, useCallback } from 'react'
import { createClient } from '@/lib/supabase/client'
import { HabitWithLog } from '@/lib/types'
import HabitCard from '@/components/habit-card'
import NudgeBanner from '@/components/nudge-banner'
import BottomNav from '@/components/bottom-nav'

type Props = { nickname: string }

export default function HomeClient({ nickname }: Props) {
  const [habits, setHabits] = useState<HabitWithLog[]>([])
  const [loading, setLoading] = useState(true)
  const today = new Date().toISOString().slice(0, 10)

  const loadHabits = useCallback(async () => {
    const supabase = createClient()

    const { data: activeHabits } = await supabase
      .from('habits')
      .select('*')
      .eq('is_active', true)
      .order('order_index')

    if (!activeHabits || activeHabits.length === 0) {
      setHabits([])
      setLoading(false)
      return
    }

    // 오늘 로그가 없는 습관에 대해 is_done=false 로그 upsert (앱 오픈 시 생성)
    const upsertRows = activeHabits.map((h) => ({
      habit_id: h.habit_id,
      date: today,
      is_done: false,
    }))
    await supabase
      .from('habit_logs')
      .upsert(upsertRows, { onConflict: 'habit_id,date', ignoreDuplicates: true })

    // 오늘 로그 조회
    const habitIds = activeHabits.map((h) => h.habit_id)
    const { data: logs } = await supabase
      .from('habit_logs')
      .select('*')
      .in('habit_id', habitIds)
      .eq('date', today)

    const logMap = new Map((logs ?? []).map((l) => [l.habit_id, l]))

    setHabits(activeHabits.map((h) => ({ ...h, log: logMap.get(h.habit_id) ?? null })))
    setLoading(false)
  }, [today])

  useEffect(() => { loadHabits() }, [loadHabits])

  function handleToggle(habitId: string, isDone: boolean) {
    setHabits((prev) =>
      prev.map((h) =>
        h.habit_id === habitId
          ? { ...h, log: h.log ? { ...h.log, is_done: isDone } : null }
          : h
      )
    )
  }

  const doneCount = habits.filter((h) => h.log?.is_done).length
  const totalCount = habits.length

  return (
    <div className="flex flex-col min-h-screen pb-20">
      <header className="px-5 pt-10 pb-4">
        <p className="text-sm text-stone-400 mb-1">
          {new Date().toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })}
        </p>
        <h1 className="text-2xl font-bold text-stone-800">
          {nickname ? `${nickname}님, 안녕하세요` : '안녕하세요'} 👋
        </h1>
      </header>

      <main className="flex-1 px-5 space-y-3">
        <NudgeBanner />

        {/* 진행 현황 */}
        {!loading && totalCount > 0 && (
          <div className="flex items-center justify-between py-1 mb-1">
            <span className="text-sm text-stone-500">
              오늘의 습관 <span className="font-semibold text-stone-700">{doneCount}/{totalCount}</span>
            </span>
            {doneCount === totalCount && (
              <span className="text-xs text-emerald-600 font-medium">전부 완료! 🎉</span>
            )}
          </div>
        )}

        {loading ? (
          <div className="space-y-3">
            {[1, 2, 3].map((i) => (
              <div key={i} className="h-16 rounded-xl bg-stone-100 animate-pulse" />
            ))}
          </div>
        ) : habits.length === 0 ? (
          <p className="text-stone-400 text-sm text-center py-10">등록된 습관이 없어요.</p>
        ) : (
          <div className="space-y-3">
            {habits.map((habit) => (
              <HabitCard
                key={habit.habit_id}
                habit={habit}
                today={today}
                onToggle={handleToggle}
              />
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
