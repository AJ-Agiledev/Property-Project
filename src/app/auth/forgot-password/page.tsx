import { ForgotPasswordForm } from '@/components/auth/ForgotPasswordForm'

export const metadata = { title: 'Reset Password — Property Project' }

export default function ForgotPasswordPage() {
  return (
    <main className="min-h-screen bg-gray-950 flex items-center justify-center px-4">
      <div className="w-full max-w-md">
        <div className="text-center mb-8">
          <h1 className="text-2xl font-bold text-white">Property Project</h1>
          <p className="text-gray-400 text-sm mt-1">Reset your password</p>
        </div>
        <div className="bg-white rounded-2xl shadow-2xl p-8">
          <h2 className="text-xl font-semibold text-gray-900 mb-2">Forgot password?</h2>
          <p className="text-sm text-gray-500 mb-6">Enter your email and we&apos;ll send a reset link.</p>
          <ForgotPasswordForm />
        </div>
      </div>
    </main>
  )
}
