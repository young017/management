'use client'

import { useState } from 'react'
import { Check } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { HabitWithLog } from '@/lib/types'

type Props = {
  habit: HabitWithLog
  today: string
  onToggle: (habitId: string, isDone: boolean) => void
}

export default function HabitCard({ habit, today, onToggle }: Props) {
  const [loading, setLoading] = useState(false)
  const isDone = habit.log?.is_done ?? false

  async function handleToggle() {
    if (loading) return
    setLoading(true)
    const supabase = createClient()

    const { data, error } = await supabase
      .from('habit_logs')
      .upsert(
        {
          habit_id: habit.habit_id,
          date: today,
          is_done: !isDone,
          completed_at: !isDone ? new Date().toISOString() : null,
        },
        { onConflict: 'habit_id,date' }
      )
      .select()
      .single()

    if (!error && data) {
      onToggle(habit.habit_id, data.is_done)
    }
    setLoading(false)
  }

  return (
    <div
      className={`flex items-center gap-4 px-4 py-4 rounded-xl border transition-all ${
        isDone
          ? 'bg-stone-50 border-stone-100'
          : 'bg-white border-stone-200 shadow-sm'
      }`}
    >
      <button
        onClick={handleToggle}
        disabled={loading}
        aria-label={isDone ? '완료 취소' : '완료'}
        className={`w-10 h-10 rounded-full flex items-center justify-center shrink-0 transition-all border-2 ${
          isDone
            ? 'bg-stone-800 border-stone-800 text-white'
            : 'bg-white border-stone-300 text-transparent hover:border-stone-400'
        }`}
      >
        <Check size={18} strokeWidth={2.5} />
      </button>
      <span
        className={`text-base transition-colors ${
          isDone ? 'text-stone-400 line-through' : 'text-stone-700'
        }`}
      >
        {habit.name}
      </span>
    </div>
  )
}
