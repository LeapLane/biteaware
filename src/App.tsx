import { Routes, Route, Navigate } from 'react-router-dom'
import { useAuth } from '@/contexts/AuthContext'
import { DateProvider } from '@/contexts/DateContext'
import { Layout } from '@/components/Layout'
import { LandingPage } from '@/features/landing/LandingPage'
import { LoginPage } from '@/features/auth/LoginPage'
import { DiaryPage } from '@/features/diary/DiaryPage'
import { AddPage } from '@/features/add/AddPage'
import { RecipesPage } from '@/features/recipes/RecipesPage'

function ProtectedRoute({ children }: { children: React.ReactNode }) {
  const { user, loading } = useAuth()

  if (loading) {
    return (
      <div className="flex h-screen items-center justify-center">
        <div className="text-muted-foreground">Loading...</div>
      </div>
    )
  }

  if (!user) {
    return <Navigate to="/login" replace />
  }

  return <>{children}</>
}

function App() {
  return (
    <Routes>
      {/* Public routes */}
      <Route path="/" element={<LandingPage />} />
      <Route path="/login" element={<LoginPage />} />

      {/* Protected app routes */}
      <Route
        path="/app"
        element={
          <ProtectedRoute>
            <DateProvider>
              <Layout />
            </DateProvider>
          </ProtectedRoute>
        }
      >
        <Route index element={<Navigate to="/app/diary" replace />} />
        <Route path="diary" element={<DiaryPage />} />
        <Route path="add" element={<AddPage />} />
        <Route path="recipes" element={<RecipesPage />} />
      </Route>
    </Routes>
  )
}

export default App
