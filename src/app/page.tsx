import Link from 'next/link'

export default function HomePage() {
  return (
    <main className="min-h-screen bg-gray-950 flex flex-col items-center justify-center px-4">
      <div className="text-center max-w-2xl mx-auto">
        <div className="mb-8">
          <span className="inline-block px-3 py-1 rounded-full bg-brand/10 text-brand text-sm font-medium border border-brand/20">
            Property Project
          </span>
        </div>

        <h1 className="text-5xl font-bold text-white mb-6 leading-tight">
          Your Property<br />
          <span className="text-brand">Intelligence Platform</span>
        </h1>

        <p className="text-lg text-gray-400 mb-10 max-w-lg mx-auto">
          Track, manage, and analyse your property portfolio — all in one clean, powerful workspace.
        </p>

        <div className="flex items-center justify-center gap-4">
          <Link
            href="/auth/login"
            className="px-6 py-3 rounded-lg border border-gray-700 text-gray-200 font-medium hover:border-gray-500 hover:text-white transition-colors"
          >
            Sign In
          </Link>
          <Link
            href="/auth/signup"
            className="px-6 py-3 rounded-lg bg-brand text-white font-medium hover:bg-brand-dark transition-colors"
          >
            Get Started
          </Link>
        </div>
      </div>

      <footer className="absolute bottom-6 text-gray-600 text-sm">
        Property Project — {new Date().getFullYear()}
      </footer>
    </main>
  )
}
