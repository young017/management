'use client'

import { useState, useEffect } from 'react'
import { X } from 'lucide-react'
import { NudgeResponse } from '@/lib/types'

const DISMISSED_KEY = 'nudge_dismissed_date'

const bannerStyle: Record<string, { bg: string; text: string; icon: string }> = {
  restart: { bg: 'bg-amber-50 border-amber-100', text: 'text-amber-800', icon: '🌱' },
  praise:  { bg: 'bg-blue-50 border-blue-100',   text: 'text-blue-800',  icon: '✨' },
  celebrate: { bg: 'bg-emerald-50 border-emerald-100', text: 'text-emerald-800', icon: '🎉' },
}

export default function NudgeBanner() {
  const [nudge, setNudge] = useState<NudgeResponse | null>(null)
  const [visible, setVisible] = useState(false)

  useEffect(() => {
    const today = new Date().toISOString().slice(0, 10)
    const dismissed = localStorage.getItem(DISMISSED_KEY)
    if (dismissed === today) return

    fetch('/api/nudge/today')
      .then((r) => r.json())
      .then((data: NudgeResponse) => {
        if (data.show) {
          setNudge(data)
          setVisible(true)
        }
      })
      .catch(() => {})
  }, [])

  function dismiss() {
    const today = new Date().toISOString().slice(0, 10)
    localStorage.setItem(DISMISSED_KEY, today)
    setVisible(false)
  }

  if (!visible || !nudge || nudge.message_type === 'none') return null

  const style = bannerStyle[nudge.message_type]

  return (
    <div className={`relative flex items-start gap-3 px-4 py-3 rounded-xl border ${style.bg} mb-4`}>
      <span className="text-xl mt-0.5">{style.icon}</span>
      <p className={`text-sm leading-relaxed flex-1 ${style.text}`}>{nudge.message}</p>
      <button
        onClick={dismiss}
        className={`mt-0.5 shrink-0 ${style.text} opacity-60 hover:opacity-100`}
        aria-label="닫기"
      >
        <X size={16} />
      </button>
    </div>
  )
}
