import { useState } from 'react'
import { Link, Navigate } from 'react-router-dom'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'

export function LandingPage() {
  const { user, loading } = useAuth()
  const [email, setEmail] = useState('')

  // Redirect authenticated users to the app
  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center bg-[#FDFCFB]">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  if (user) {
    return <Navigate to="/app" replace />
  }
  const [status, setStatus] = useState<'idle' | 'loading' | 'success' | 'error'>('idle')
  const [errorMessage, setErrorMessage] = useState('')

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault()
    setStatus('loading')
    setErrorMessage('')

    const { error } = await supabase.from('waitlist').insert({ email })

    if (error) {
      if (error.code === '23505') {
        setErrorMessage("You're already on the list!")
        setStatus('error')
      } else {
        setErrorMessage('Something went wrong. Try again?')
        setStatus('error')
      }
    } else {
      setStatus('success')
      setEmail('')
    }
  }

  return (
    <div className="relative min-h-screen overflow-hidden bg-[#FDFCFB]">
      {/* Animated gradient orbs */}
      <div
        className="animate-float absolute -right-20 top-10 h-[400px] w-[400px] rounded-full opacity-60 blur-3xl sm:-right-32 sm:top-0 sm:h-[600px] sm:w-[600px]"
        style={{
          background: 'radial-gradient(circle, rgba(22, 163, 74, 0.35) 0%, rgba(22, 163, 74, 0.1) 50%, transparent 70%)',
        }}
      />
      <div
        className="animate-float-delayed absolute -bottom-32 -left-32 h-[500px] w-[500px] rounded-full opacity-50 blur-3xl sm:h-[700px] sm:w-[700px]"
        style={{
          background: 'radial-gradient(circle, rgba(249, 115, 22, 0.3) 0%, rgba(249, 115, 22, 0.1) 50%, transparent 70%)',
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

      {/* Header */}
      <header className="relative z-10 px-6 py-6 sm:py-8">
        <div className="mx-auto max-w-5xl">
          <div className="flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              {/* Logo mark - leaf/bite shape */}
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-gradient-to-br from-primary to-emerald-600 shadow-lg shadow-primary/25">
                <svg className="h-5 w-5 text-white" viewBox="0 0 24 24" fill="currentColor">
                  <path d="M17 8C8 10 5.9 16.17 3.82 21.34l1.89.66.95-2.3c.48.17.98.3 1.34.3C19 20 22 3 22 3c-1 2-8 2.25-13 3.25S2 11.5 2 13.5s1.75 3.75 1.75 3.75C7 8 17 8 17 8z"/>
                </svg>
              </div>
              <span className="text-xl font-bold tracking-tight text-foreground">
                BiteAware
              </span>
            </div>
            <Link
              to="/login"
              className="text-sm font-medium text-muted-foreground transition-colors hover:text-foreground"
            >
              Sign in
            </Link>
          </div>
        </div>
      </header>

      {/* Main content */}
      <main className="relative z-10 flex min-h-[calc(100vh-100px)] items-center px-6 pb-20">
        <div className="mx-auto w-full max-w-5xl">
          <div className="grid gap-12 lg:grid-cols-2 lg:gap-16">
            {/* Left column - Copy */}
            <div className="flex flex-col justify-center">
              {/* Eyebrow */}
              <div
                className="animate-fade-in mb-6 inline-flex w-fit items-center gap-2 rounded-full border border-primary/20 bg-primary/5 px-4 py-1.5 text-sm font-medium text-primary"
                style={{ animationDelay: '0ms' }}
              >
                <span className="relative flex h-2 w-2">
                  <span className="absolute inline-flex h-full w-full animate-ping rounded-full bg-primary opacity-75"></span>
                  <span className="relative inline-flex h-2 w-2 rounded-full bg-primary"></span>
                </span>
                Coming soon
              </div>

              {/* Headline */}
              <h1
                className="animate-fade-in font-display text-[2.75rem] font-medium leading-[1.1] tracking-tight text-foreground sm:text-6xl lg:text-7xl"
                style={{ animationDelay: '100ms' }}
              >
                Know what
                <br />
                you eat.
              </h1>

              {/* Subheadline */}
              <p
                className="animate-fade-in mt-3 font-display text-2xl font-medium leading-tight tracking-tight text-foreground/50 sm:text-3xl lg:text-4xl"
                style={{ animationDelay: '200ms' }}
              >
                And what it does to you.
              </p>

              {/* Body */}
              <p
                className="animate-fade-in mt-6 max-w-md text-base leading-relaxed text-muted-foreground sm:text-lg"
                style={{ animationDelay: '300ms' }}
              >
                See your meals, your macros, and how your body responds — all without the logging drama. Eat smarter without thinking harder.
              </p>

              {/* Form */}
              <div
                className="animate-fade-in mt-8"
                style={{ animationDelay: '400ms' }}
              >
                {status === 'success' ? (
                  <div className="flex items-center gap-3 rounded-2xl border border-primary/20 bg-primary/5 px-5 py-4 backdrop-blur-sm">
                    <div className="flex h-10 w-10 shrink-0 items-center justify-center rounded-full bg-primary text-white shadow-lg shadow-primary/30">
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2.5}>
                        <path strokeLinecap="round" strokeLinejoin="round" d="M5 13l4 4L19 7" />
                      </svg>
                    </div>
                    <div>
                      <span className="font-semibold text-foreground">You're on the list!</span>
                      <p className="text-sm text-muted-foreground">We'll be in touch soon.</p>
                    </div>
                  </div>
                ) : (
                  <div className="space-y-3">
                    <form onSubmit={handleSubmit} className="flex flex-col gap-3 sm:flex-row">
                      <div className="relative flex-1 sm:max-w-xs">
                        <input
                          type="email"
                          value={email}
                          onChange={(e) => setEmail(e.target.value)}
                          placeholder="your@email.com"
                          required
                          disabled={status === 'loading'}
                          className="h-14 w-full appearance-none rounded-2xl border border-border/50 bg-white/80 px-5 text-base text-foreground shadow-sm backdrop-blur-sm transition-all placeholder:text-muted-foreground/40 hover:border-border focus:border-primary focus:outline-none focus:ring-4 focus:ring-primary/10 disabled:opacity-50"
                        />
                      </div>
                      <button
                        type="submit"
                        disabled={status === 'loading'}
                        className="group relative h-14 overflow-hidden rounded-2xl bg-accent px-8 text-base font-semibold text-white shadow-lg shadow-accent/30 transition-all hover:-translate-y-0.5 hover:shadow-xl hover:shadow-accent/40 focus:outline-none focus:ring-4 focus:ring-accent/30 active:translate-y-0 disabled:opacity-50 sm:text-lg"
                      >
                        <span className="relative z-10 flex items-center justify-center gap-2">
                          {status === 'loading' ? (
                            <>
                              <svg className="h-4 w-4 animate-spin" viewBox="0 0 24 24" fill="none">
                                <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
                                <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8V0C5.373 0 0 5.373 0 12h4z" />
                              </svg>
                              Joining...
                            </>
                          ) : (
                            <>
                              Get early access
                              <svg className="h-4 w-4 transition-transform group-hover:translate-x-1" fill="none" viewBox="0 0 24 24" stroke="currentColor" strokeWidth={2}>
                                <path strokeLinecap="round" strokeLinejoin="round" d="M13 7l5 5m0 0l-5 5m5-5H6" />
                              </svg>
                            </>
                          )}
                        </span>
                      </button>
                    </form>

                    {status === 'error' && (
                      <p className="text-sm text-destructive">{errorMessage}</p>
                    )}

                    <p className="text-sm text-muted-foreground/70">
                      We'll ping you when it's ready. No spam, promise.
                    </p>
                  </div>
                )}
              </div>
            </div>

            {/* Right column - Visual element */}
            <div
              className="animate-fade-in relative hidden items-center justify-center lg:flex"
              style={{ animationDelay: '500ms' }}
            >
              {/* Decorative card stack */}
              <div className="relative">
                {/* Background cards */}
                <div className="absolute -left-4 -top-4 h-64 w-72 rotate-[-8deg] rounded-3xl border border-border/30 bg-white/50 shadow-xl backdrop-blur-sm" />
                <div className="absolute -right-2 -top-2 h-64 w-72 rotate-[4deg] rounded-3xl border border-border/30 bg-white/60 shadow-xl backdrop-blur-sm" />

                {/* Main card */}
                <div className="relative h-72 w-80 rounded-3xl border border-border/50 bg-white/90 p-6 shadow-2xl backdrop-blur-sm">
                  {/* Card header */}
                  <div className="flex items-center justify-between">
                    <span className="text-sm font-medium text-muted-foreground">Today</span>
                    <span className="rounded-full bg-primary/10 px-3 py-1 text-xs font-semibold text-primary">On track</span>
                  </div>

                  {/* Calorie ring mock */}
                  <div className="mt-4 flex items-center gap-6">
                    <div className="relative h-24 w-24">
                      <svg className="h-24 w-24 -rotate-90" viewBox="0 0 100 100">
                        <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="8" className="text-muted/30" />
                        <circle cx="50" cy="50" r="40" fill="none" stroke="currentColor" strokeWidth="8" strokeDasharray="251.2" strokeDashoffset="75" strokeLinecap="round" className="text-primary" />
                      </svg>
                      <div className="absolute inset-0 flex flex-col items-center justify-center">
                        <span className="text-2xl font-bold text-foreground">1,450</span>
                        <span className="text-xs text-muted-foreground">left</span>
                      </div>
                    </div>

                    {/* Macros */}
                    <div className="flex-1 space-y-2">
                      <div>
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Protein</span>
                          <span className="font-medium">85g</span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted/50">
                          <div className="h-full w-[70%] rounded-full bg-blue-500" />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Carbs</span>
                          <span className="font-medium">120g</span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted/50">
                          <div className="h-full w-[55%] rounded-full bg-amber-500" />
                        </div>
                      </div>
                      <div>
                        <div className="flex justify-between text-xs">
                          <span className="text-muted-foreground">Fat</span>
                          <span className="font-medium">45g</span>
                        </div>
                        <div className="mt-1 h-1.5 overflow-hidden rounded-full bg-muted/50">
                          <div className="h-full w-[60%] rounded-full bg-rose-500" />
                        </div>
                      </div>
                    </div>
                  </div>

                  {/* Tip */}
                  <div className="mt-4 rounded-xl bg-gradient-to-r from-primary/5 to-accent/5 p-3">
                    <p className="text-xs text-muted-foreground">
                      <span className="font-medium text-foreground">Tip:</span> Your protein intake is solid today. Keep it up!
                    </p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Footer */}
      <footer className="absolute bottom-0 left-0 right-0 z-10 px-6 py-4">
        <div className="mx-auto max-w-5xl">
          <p className="text-center text-xs text-muted-foreground/50">
            Built for people who want awareness, not anxiety.
          </p>
        </div>
      </footer>
    </div>
  )
}
