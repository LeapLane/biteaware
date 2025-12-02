import { Outlet, NavLink } from 'react-router-dom'
import { BookOpen, Plus, ChefHat } from 'lucide-react'

export function Layout() {
  return (
    <div className="flex min-h-screen flex-col">
      <main className="flex-1 overflow-auto pb-16">
        <Outlet />
      </main>

      <nav className="fixed bottom-0 left-0 right-0 border-t border-border bg-background">
        <div className="mx-auto flex max-w-md">
          <NavLink
            to="/app/diary"
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1 py-3 text-xs ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`
            }
          >
            <BookOpen className="h-5 w-5" />
            <span>Diary</span>
          </NavLink>
          <NavLink
            to="/app/add"
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1 py-3 text-xs ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`
            }
          >
            <Plus className="h-5 w-5" />
            <span>Add</span>
          </NavLink>
          <NavLink
            to="/app/recipes"
            className={({ isActive }) =>
              `flex flex-1 flex-col items-center gap-1 py-3 text-xs ${
                isActive ? 'text-primary' : 'text-muted-foreground'
              }`
            }
          >
            <ChefHat className="h-5 w-5" />
            <span>Recipes</span>
          </NavLink>
        </div>
      </nav>
    </div>
  )
}
