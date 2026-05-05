'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { Trash2, GripVertical, Plus } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import { Habit } from '@/lib/types'
import { Button } from '@/components/ui/button'
import BottomNav from '@/components/bottom-nav'

type Props = {
  initialNickname: string
  initialHabits: Habit[]
}

export default function SettingsClient({ initialNickname, initialHabits }: Props) {
  const router = useRouter()
  const [nickname, setNickname] = useState(initialNickname)
  const [habits, setHabits] = useState<Habit[]>(initialHabits)
  const [newHabit, setNewHabit] = useState('')
  const [savingNickname, setSavingNickname] = useState(false)
  const [nicknameSaved, setNicknameSaved] = useState(false)

  async function saveNickname() {
    if (!nickname.trim()) return
    setSavingNickname(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (user) {
      await supabase.from('profiles').update({ nickname: nickname.trim() }).eq('user_id', user.id)
    }
    setSavingNickname(false)
    setNicknameSaved(true)
    setTimeout(() => setNicknameSaved(false), 2000)
  }

  async function addHabit() {
    if (!newHabit.trim() || habits.length >= 5) return
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { data } = await supabase
      .from('habits')
      .insert({ user_id: user.id, name: newHabit.trim(), order_index: habits.length })
      .select()
      .single()

    if (data) {
      setHabits((prev) => [...prev, data])
      setNewHabit('')
      router.refresh()
    }
  }

  async function deleteHabit(habitId: string) {
    const supabase = createClient()
    await supabase.from('habits').update({ is_active: false }).eq('habit_id', habitId)
    setHabits((prev) => prev.filter((h) => h.habit_id !== habitId))
    router.refresh()
  }

  async function handleSignOut() {
    const supabase = createClient()
    await supabase.auth.signOut()
    router.replace('/login')
  }

  return (
    <div className="flex flex-col min-h-screen pb-20">
      <header className="px-5 pt-10 pb-4">
        <h1 className="text-2xl font-bold text-stone-800">설정</h1>
      </header>

      <main className="flex-1 px-5 space-y-8">
        {/* 닉네임 */}
        <section className="space-y-3">
          <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wider">닉네임</h2>
          <div className="flex gap-2">
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              maxLength={20}
              className="flex-1 h-11 px-4 rounded-xl border border-stone-200 bg-white text-stone-800 focus:outline-none focus:ring-2 focus:ring-stone-300"
            />
            <Button
              onClick={saveNickname}
              disabled={savingNickname}
              variant="outline"
              className="h-11 px-4 border-stone-200"
            >
              {nicknameSaved ? '저장됨 ✓' : '저장'}
            </Button>
          </div>
        </section>

        {/* 습관 관리 */}
        <section className="space-y-3">
          <div className="flex items-center justify-between">
            <h2 className="text-sm font-semibold text-stone-500 uppercase tracking-wider">습관 관리</h2>
            <span className="text-xs text-stone-400">{habits.length}/5</span>
          </div>

          <div className="space-y-2">
            {habits.map((habit) => (
              <div
                key={habit.habit_id}
                className="flex items-center gap-3 bg-white border border-stone-100 rounded-xl px-4 py-3"
              >
                <GripVertical size={16} className="text-stone-300 shrink-0" />
                <span className="flex-1 text-sm text-stone-700">{habit.name}</span>
                <button
                  onClick={() => deleteHabit(habit.habit_id)}
                  className="text-stone-300 hover:text-red-400 transition-colors"
                  aria-label="삭제"
                >
                  <Trash2 size={16} />
                </button>
              </div>
            ))}
          </div>

          {habits.length < 5 && (
            <div className="flex gap-2">
              <input
                type="text"
                value={newHabit}
                onChange={(e) => setNewHabit(e.target.value)}
                onKeyDown={(e) => e.key === 'Enter' && addHabit()}
                placeholder="새 습관 추가"
                maxLength={30}
                className="flex-1 h-11 px-4 rounded-xl border border-stone-200 bg-white text-stone-800 placeholder-stone-300 focus:outline-none focus:ring-2 focus:ring-stone-300"
              />
              <Button
                onClick={addHabit}
                disabled={!newHabit.trim()}
                className="h-11 px-4 bg-stone-800 hover:bg-stone-700 text-white"
              >
                <Plus size={16} />
              </Button>
            </div>
          )}

          {habits.length >= 5 && (
            <p className="text-xs text-stone-400">습관은 최대 5개까지 등록할 수 있어요.</p>
          )}
        </section>

        {/* 로그아웃 */}
        <section>
          <Button
            onClick={handleSignOut}
            variant="outline"
            className="w-full h-11 text-stone-500 border-stone-200 hover:text-red-500 hover:border-red-200"
          >
            로그아웃
          </Button>
        </section>
      </main>

      <BottomNav />
    </div>
  )
}
