import Link from 'next/link'
import { SignupForm } from '@/components/auth/SignupForm'

export const metadata = { title: 'Create Account — Property Project' }

export default function SignupPage() {
  return (
    <main className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="mb-6">
          <Link href="/" className="inline-flex items-center gap-1.5 text-sm text-gray-400 hover:text-white transition-colors">
            <svg className="w-4 h-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
              <path strokeLinecap="round" strokeLinejoin="round" d="M15 19l-7-7 7-7" />
            </svg>
            Back to home
          </Link>
        </div>
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white">Property Project</h1>
          <p className="text-gray-400 text-sm mt-1">Create your free account</p>
        </div>
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-6">Get started</h2>
          <SignupForm />
        </div>
      </div>
    </main>
  )
}
