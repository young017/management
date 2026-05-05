'use client'

import { useState, useEffect } from 'react'
import { ChevronLeft, ChevronRight } from 'lucide-react'
import { createClient } from '@/lib/supabase/client'
import BottomNav from '@/components/bottom-nav'

type DayData = { date: string; count: number }

type DayDetail = { name: string; is_done: boolean }

export default function CalendarClient() {
  const today = new Date()
  const [year, setYear] = useState(today.getFullYear())
  const [month, setMonth] = useState(today.getMonth()) // 0-based
  const [dayMap, setDayMap] = useState<Map<string, number>>(new Map())
  const [totalHabits, setTotalHabits] = useState(0)
  const [selected, setSelected] = useState<string | null>(null)
  const [details, setDetails] = useState<DayDetail[]>([])
  const [totalDone, setTotalDone] = useState(0)

  useEffect(() => {
    loadMonth()
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [year, month])

  async function loadMonth() {
    const supabase = createClient()
    const monthStr = `${year}-${String(month + 1).padStart(2, '0')}`

    const { data: habits } = await supabase
      .from('habits')
      .select('habit_id')
      .eq('is_active', true)
    setTotalHabits(habits?.length ?? 0)

    if (!habits || habits.length === 0) return

    const habitIds = habits.map((h: { habit_id: string }) => h.habit_id)
    const { data: logs } = await supabase
      .from('habit_logs')
      .select('date, is_done')
      .in('habit_id', habitIds)
      .gte('date', `${monthStr}-01`)
      .lte('date', `${monthStr}-31`)

    const map = new Map<string, number>()
    let done = 0
    for (const log of logs ?? []) {
      if (log.is_done) {
        map.set(log.date, (map.get(log.date) ?? 0) + 1)
        done++
      }
    }
    setDayMap(map)
    setTotalDone(done)
  }

  async function handleDayClick(dateStr: string) {
    setSelected(dateStr)
    const supabase = createClient()

    const { data: habits } = await supabase
      .from('habits')
      .select('habit_id, name')
      .eq('is_active', true)

    if (!habits) return

    const habitIds = habits.map((h: { habit_id: string; name: string }) => h.habit_id)
    const { data: logs } = await supabase
      .from('habit_logs')
      .select('habit_id, is_done')
      .in('habit_id', habitIds)
      .eq('date', dateStr)

    const logMap = new Map((logs ?? []).map((l: { habit_id: string; is_done: boolean }) => [l.habit_id, l.is_done]))
    setDetails(habits.map((h: { habit_id: string; name: string }) => ({ name: h.name, is_done: logMap.get(h.habit_id) ?? false })))
  }

  function prevMonth() {
    if (month === 0) { setYear(y => y - 1); setMonth(11) }
    else setMonth(m => m - 1)
    setSelected(null)
  }
  function nextMonth() {
    if (month === 11) { setYear(y => y + 1); setMonth(0) }
    else setMonth(m => m + 1)
    setSelected(null)
  }

  // 캘린더 그리드 생성
  const firstDay = new Date(year, month, 1).getDay()
  const daysInMonth = new Date(year, month + 1, 0).getDate()
  const cells: (number | null)[] = [
    ...Array(firstDay).fill(null),
    ...Array.from({ length: daysInMonth }, (_, i) => i + 1),
  ]

  const todayStr = today.toISOString().slice(0, 10)

  return (
    <div className="flex flex-col min-h-screen pb-20">
      <header className="px-5 pt-10 pb-4">
        <h1 className="text-2xl font-bold text-stone-800">누적 기록</h1>
        <p className="text-sm text-stone-400 mt-1">이 달에 총 <span className="font-semibold text-stone-600">{totalDone}번</span> 해냈어요</p>
      </header>

      <main className="flex-1 px-5 space-y-5">
        {/* 월 네비게이션 */}
        <div className="flex items-center justify-between">
          <button onClick={prevMonth} className="p-2 rounded-lg hover:bg-stone-100">
            <ChevronLeft size={20} className="text-stone-500" />
          </button>
          <span className="font-semibold text-stone-700">
            {year}년 {month + 1}월
          </span>
          <button onClick={nextMonth} className="p-2 rounded-lg hover:bg-stone-100">
            <ChevronRight size={20} className="text-stone-500" />
          </button>
        </div>

        {/* 요일 헤더 */}
        <div className="grid grid-cols-7 text-center">
          {['일', '월', '화', '수', '목', '금', '토'].map((d) => (
            <div key={d} className="text-xs text-stone-400 py-1">{d}</div>
          ))}
        </div>

        {/* 날짜 그리드 */}
        <div className="grid grid-cols-7 gap-y-1">
          {cells.map((day, idx) => {
            if (!day) return <div key={idx} />
            const dateStr = `${year}-${String(month + 1).padStart(2, '0')}-${String(day).padStart(2, '0')}`
            const count = dayMap.get(dateStr) ?? 0
            const isToday = dateStr === todayStr
            const isSelected = dateStr === selected
            const hasDone = count > 0

            return (
              <button
                key={idx}
                onClick={() => handleDayClick(dateStr)}
                className={`flex flex-col items-center py-1.5 rounded-lg transition-colors ${
                  isSelected ? 'bg-stone-200' : 'hover:bg-stone-100'
                }`}
              >
                <span className={`text-sm w-7 h-7 flex items-center justify-center rounded-full font-medium ${
                  isToday ? 'bg-stone-800 text-white' : 'text-stone-600'
                }`}>
                  {day}
                </span>
                {hasDone && (
                  <span className="text-[10px] font-medium text-emerald-600 mt-0.5">{count}</span>
                )}
              </button>
            )
          })}
        </div>

        {/* 선택된 날 상세 */}
        {selected && details.length > 0 && (
          <div className="bg-white rounded-xl border border-stone-100 p-4 space-y-2">
            <p className="text-xs text-stone-400 font-medium">
              {new Date(selected + 'T00:00:00').toLocaleDateString('ko-KR', { month: 'long', day: 'numeric', weekday: 'short' })}
            </p>
            {details.map((d, i) => (
              <div key={i} className="flex items-center gap-2">
                <span className={`w-4 h-4 rounded-full flex items-center justify-center text-[10px] ${
                  d.is_done ? 'bg-stone-800 text-white' : 'bg-stone-100 text-stone-400'
                }`}>
                  {d.is_done ? '✓' : ''}
                </span>
                <span className={`text-sm ${d.is_done ? 'text-stone-700' : 'text-stone-400'}`}>{d.name}</span>
              </div>
            ))}
          </div>
        )}
      </main>

      <BottomNav />
    </div>
  )
}
