import { useState } from 'react'
import { Navigate, Link } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'

export function LoginPage() {
  const { user, loading, signInWithMagicLink } = useAuth()
  const [email, setEmail] = useState('')
  const [isSubmitting, setIsSubmitting] = useState(false)
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null)

  if (loading) {
    return (
      <div className="relative flex min-h-screen items-center justify-center overflow-hidden bg-[#FDFCFB]">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  if (user) {
    return <Navigate to="/app" replace />
  }

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setIsSubmitting(true)
    setMessage(null)

    const { error } = await signInWithMagicLink(email)

    if (error) {
      setMessage({ type: 'error', text: error.message })
    } else {
      setMessage({ type: 'success', text: 'Check your email for the magic link!' })
      setEmail('')
    }

    setIsSubmitting(false)
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FDFCFB]">
      {/* Animated gradient orbs */}
      <div
        className="animate-float absolute -right-32 -top-32 h-[500px] w-[500px] rounded-full opacity-50 blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(22, 163, 74, 0.3) 0%, rgba(22, 163, 74, 0.1) 50%, transparent 70%)',
        }}
      />
      <div
        className="animate-float-delayed absolute -bottom-48 -left-48 h-[600px] w-[600px] rounded-full opacity-40 blur-3xl"
        style={{
          background: 'radial-gradient(circle, rgba(249, 115, 22, 0.25) 0%, rgba(249, 115, 22, 0.08) 50%, transparent 70%)',
        }}
      />

      {/* Subtle grid pattern */}
      <div
        className="pointer-events-none absolute inset-0 opacity-[0.03]"
        style={{
          backgroundImage: `linear-gradient(rgba(0,0,0,0.1) 1px, transparent 1px), linear-gradient(90deg, rgba(0,0,0,0.1) 1px, transparent 1px)`,
          backgroundSize: '60px 60px',
        }}
      />

      {/* Header with logo */}
      <header className="relative z-10 px-6 py-6">
        <div className="mx-auto max-w-5xl">
          <Link to="/" className="inline-flex items-center gap-2.5">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-emerald-600 shadow-lg shadow-primary/25">
              <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z"/>
              </svg>
            </div>
            <span className="text-xl font-bold tracking-tight text-foreground">
              BiteAware
            </span>
          </Link>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 flex min-h-[calc(100vh-100px)] items-center justify-center px-6 pb-20">
        <div
          className="animate-fade-in w-full max-w-sm"
          style={{ animationDelay: '100ms' }}
        >
          {/* Card */}
          <div className="rounded-3xl border border-border/50 bg-white/80 p-8 shadow-xl backdrop-blur-sm">
            {/* Header */}
            <div className="mb-8 text-center">
              <h1 className="font-display text-3xl font-medium tracking-tight text-foreground">
                Welcome back
              </h1>
              <p className="mt-2 text-muted-foreground">
                Sign in to continue tracking
              </p>
            </div>

            {/* Form */}
            <form onSubmit={handleSubmit} className="space-y-4">
              <div>
                <label htmlFor="email" className="mb-2 block text-sm font-medium text-foreground">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  required
                  disabled={isSubmitting}
                  className="h-14 w-full appearance-none rounded-2xl border border-border/50 bg-white/80 px-5 text-base text-foreground shadow-sm backdrop-blur-sm transition-all placeholder:text-muted-foreground/40 hover:border-border focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 disabled:opacity-50"
                />
              </div>

              <button
                type="submit"
                disabled={isSubmitting}
                className="group relative h-14 w-full overflow-hidden rounded-2xl bg-primary px-8 text-base font-semibold text-white shadow-lg shadow-primary/30 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-primary/40 focus:outline-none focus:ring-4 focus:ring-primary/30 active:translate-y-0 disabled:opacity-50"
              >
                <span className="relative z-10 flex items-center justify-center gap-2">
                  {isSubmitting ? (
                    <>
                      <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                        <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                        <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                      </svg>
                      Sending link...
                    </>
                  ) : (
                    <>
                      Send Magic Link
                      <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                      </svg>
                    </>
                  )}
                </span>
              </button>

              {/* Messages */}
              {message && (
                <div
                  className={`rounded-xl p-4 text-center text-sm ${
                    message.type === 'success'
                      ? 'border border-primary/20 bg-primary/5 text-primary'
                      : 'border border-destructive/20 bg-destructive/5 text-destructive'
                  }`}
                >
                  {message.type === 'success' && (
                    <div className="mx-auto mb-2 flex h-8 w-8 items-center justify-center rounded-full bg-primary text-white">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                  )}
                  {message.text}
                </div>
              )}
            </form>

            {/* Footer text */}
            <p className="mt-6 text-center text-sm text-muted-foreground/70">
              No password needed. We'll email you a secure link.
            </p>
          </div>

          {/* Back to landing */}
          <p className="mt-6 text-center text-sm text-muted-foreground">
            New here?{' '}
            <Link to="/" className="font-medium text-primary hover:underline">
              Join the waitlist
            </Link>
          </p>
        </div>
      </main>
    </div>
  )
}
