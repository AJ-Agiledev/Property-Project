import { createClient } from '@/lib/supabase/server'

const pageTitles: Record<string, string> = {
  '/dashboard/search': 'Search',
  '/dashboard/portfolio': 'My Portfolio',
  '/dashboard/portfolio/new': 'Add Property',
  '/dashboard/profile': 'Profile',
}

interface TopBarProps {
  pathname: string
}

export async function TopBar({ pathname }: TopBarProps) {
  const supabase = createClient()
  const { data: { user } } = await supabase.auth.getUser()

  const title = Object.entries(pageTitles).find(([key]) => pathname.startsWith(key))?.[1] ?? 'Dashboard'

  return (
    <header className="h-14 border-b border-gray-200 bg-white flex items-center justify-between px-6">
      <h1 className="text-sm font-semibold text-gray-900">{title}</h1>
      {user?.email && (
        <span className="text-sm text-gray-500">{user.email}</span>
      )}
    </header>
  )
}
