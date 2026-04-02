import { redirect } from 'next/navigation'
import { createClient } from '@/lib/supabase/server'
import { AddPropertyForm } from '@/components/portfolio/AddPropertyForm'

export default async function NewPropertyPage() {
  const supabase = await createClient()
  const { data: { user } } = await supabase.auth.getUser()

  if (!user) redirect('/auth/login')

  return (
    <div className="max-w-5xl">
      <div className="mb-6">
        <h1 className="text-2xl font-bold text-gray-900">Add Property</h1>
        <p className="text-sm text-gray-500 mt-0.5">Enter the details of your property below.</p>
      </div>
      <div className="bg-white rounded-xl border border-gray-100 shadow-sm p-8">
        <AddPropertyForm userId={user.id} />
      </div>
    </div>
  )
}
