'use client'

import { useState } from 'react'
import { useRouter } from 'next/navigation'
import { createClient } from '@/lib/supabase/client'
import { Button } from '@/components/ui/button'

type Step = 'nickname' | 'first-habit'

export default function OnboardingPage() {
  const router = useRouter()
  const [step, setStep] = useState<Step>('nickname')
  const [nickname, setNickname] = useState('')
  const [habitName, setHabitName] = useState('')
  const [loading, setLoading] = useState(false)
  const [error, setError] = useState('')

  async function handleNicknameSubmit() {
    if (!nickname.trim()) return
    setLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    await supabase
      .from('profiles')
      .upsert({ user_id: user.id, nickname: nickname.trim() })

    setLoading(false)
    setStep('first-habit')
  }

  async function handleHabitSubmit() {
    if (!habitName.trim()) return
    setLoading(true)
    const supabase = createClient()
    const { data: { user } } = await supabase.auth.getUser()
    if (!user) return

    const { error: insertError } = await supabase.from('habits').insert({
      user_id: user.id,
      name: habitName.trim(),
      order_index: 0,
    })

    setLoading(false)
    if (insertError) {
      setError(`저장 실패: ${insertError.message}`)
    } else {
      router.replace('/')
    }
  }

  return (
    <div className="min-h-screen flex flex-col items-center justify-center bg-stone-50 px-6">
      <div className="w-full max-w-sm space-y-8">
        {step === 'nickname' ? (
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs text-stone-400 font-medium uppercase tracking-wider">1 / 2</p>
              <h2 className="text-2xl font-bold text-stone-800">어떻게 불러드릴까요?</h2>
              <p className="text-stone-500 text-sm">닉네임은 나중에 바꿀 수 있어요.</p>
            </div>
            <input
              type="text"
              value={nickname}
              onChange={(e) => setNickname(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleNicknameSubmit()}
              placeholder="닉네임 입력"
              maxLength={20}
              className="w-full h-12 px-4 rounded-xl border border-stone-200 bg-white text-stone-800 placeholder-stone-300 focus:outline-none focus:ring-2 focus:ring-stone-300"
              autoFocus
            />
            <Button
              onClick={handleNicknameSubmit}
              disabled={!nickname.trim() || loading}
              className="w-full h-12 bg-stone-800 hover:bg-stone-700 text-white"
            >
              다음
            </Button>
          </div>
        ) : (
          <div className="space-y-6">
            <div className="space-y-2">
              <p className="text-xs text-stone-400 font-medium uppercase tracking-wider">2 / 2</p>
              <h2 className="text-2xl font-bold text-stone-800">첫 번째 습관을<br />하나만 정해볼까요?</h2>
              <p className="text-stone-500 text-sm">작을수록 좋아요. "세수하기", "물 한 잔 마시기"도 완벽합니다.</p>
            </div>
            <input
              type="text"
              value={habitName}
              onChange={(e) => setHabitName(e.target.value)}
              onKeyDown={(e) => e.key === 'Enter' && handleHabitSubmit()}
              placeholder="예: 세수하기"
              maxLength={30}
              className="w-full h-12 px-4 rounded-xl border border-stone-200 bg-white text-stone-800 placeholder-stone-300 focus:outline-none focus:ring-2 focus:ring-stone-300"
              autoFocus
            />
            <Button
              onClick={handleHabitSubmit}
              disabled={!habitName.trim() || loading}
              className="w-full h-12 bg-stone-800 hover:bg-stone-700 text-white"
            >
              시작하기
            </Button>
            {error && (
              <p className="text-sm text-red-500 text-center">{error}</p>
            )}
          </div>
        )}
      </div>
    </div>
  )
}
