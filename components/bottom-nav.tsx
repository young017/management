'use client'

import Link from 'next/link'
import { usePathname } from 'next/navigation'
import { HomeIcon, CalendarIcon, SettingsIcon } from 'lucide-react'

const tabs = [
  { href: '/', label: '홈', Icon: HomeIcon },
  { href: '/calendar', label: '캘린더', Icon: CalendarIcon },
  { href: '/settings', label: '설정', Icon: SettingsIcon },
]

export default function BottomNav() {
  const pathname = usePathname()

  return (
    <nav className="fixed bottom-0 left-0 right-0 bg-white border-t border-stone-100 flex justify-around items-center h-16 max-w-lg mx-auto">
      {tabs.map(({ href, label, Icon }) => {
        const active = pathname === href
        return (
          <Link
            key={href}
            href={href}
            className={`flex flex-col items-center gap-1 px-6 py-2 transition-colors ${
              active ? 'text-stone-800' : 'text-stone-400 hover:text-stone-600'
            }`}
          >
            <Icon size={22} strokeWidth={active ? 2.5 : 1.8} />
            <span className="text-xs font-medium">{label}</span>
          </Link>
        )
      })}
    </nav>
  )
}
