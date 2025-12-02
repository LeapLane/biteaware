import { ChevronLeft, ChevronRight } from 'lucide-react'
import { useAuth } from '@/contexts/AuthContext'
import { useDate } from '@/contexts/DateContext'
import { useProfile } from '@/hooks/useProfile'
import { useFoodLog, type FoodLogWithDetails } from '@/hooks/useFoodLog'
import { Button } from '@/components/ui/button'

export function DiaryPage() {
  const { signOut } = useAuth()
  const { selectedDate, goToPreviousDay, goToNextDay, isToday } = useDate()
  const { data: profile, isLoading: profileLoading } = useProfile()
  const { data: foodLog, isLoading: logLoading } = useFoodLog(selectedDate)

  const totals = calculateTotals(foodLog || [])

  const goals = {
    calories: profile?.calorie_goal || 2000,
    protein: profile?.protein_goal || 150,
    carbs: profile?.carbs_goal || 200,
    fat: profile?.fat_goal || 65,
    fiber: profile?.fiber_goal || 30,
  }

  const remaining = Math.max(0, goals.calories - totals.calories)
  const calorieProgress = Math.min((totals.calories / goals.calories) * 100, 100)

  const isLoading = profileLoading || logLoading

  return (
    <div className="flex flex-col">
      {/* Header with date navigation */}
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 backdrop-blur">
        <div className="flex items-center justify-between px-4 py-3">
          <div className="flex items-center gap-1">
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={goToPreviousDay}
            >
              <ChevronLeft className="h-5 w-5" />
            </Button>
            <button
              onClick={() => !isToday && goToNextDay()}
              className="min-w-[120px] text-center"
            >
              <span className="font-medium">
                {isToday ? 'Today' : formatDate(selectedDate)}
              </span>
            </button>
            <Button
              variant="ghost"
              size="icon"
              className="h-8 w-8"
              onClick={goToNextDay}
              disabled={isToday}
            >
              <ChevronRight className="h-5 w-5" />
            </Button>
          </div>
          <Button variant="ghost" size="sm" onClick={signOut}>
            Sign Out
          </Button>
        </div>
      </header>

      <div className="flex-1 px-4 py-6">
        {isLoading ? (
          <div className="flex h-48 items-center justify-center">
            <div className="text-muted-foreground">Loading...</div>
          </div>
        ) : (
          <>
            {/* Calorie Ring */}
            <div className="mb-8 flex flex-col items-center">
              <div className="relative h-48 w-48">
                <svg className="h-48 w-48 -rotate-90" viewBox="0 0 100 100">
                  {/* Background circle */}
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    className="text-muted"
                  />
                  {/* Progress circle */}
                  <circle
                    cx="50"
                    cy="50"
                    r="42"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="8"
                    strokeDasharray={`${calorieProgress * 2.64} 264`}
                    strokeLinecap="round"
                    className={totals.calories > goals.calories ? 'text-destructive' : 'text-primary'}
                  />
                </svg>
                <div className="absolute inset-0 flex flex-col items-center justify-center">
                  <span className="text-4xl font-bold">{Math.round(remaining)}</span>
                  <span className="text-sm text-muted-foreground">remaining</span>
                </div>
              </div>
              <div className="mt-2 text-sm text-muted-foreground">
                {Math.round(totals.calories)} eaten of {goals.calories} goal
              </div>
            </div>

            {/* Macro Bars */}
            <div className="mb-8 space-y-4">
              <MacroBar
                label="Protein"
                current={totals.protein}
                goal={goals.protein}
                color="bg-blue-500"
              />
              <MacroBar
                label="Carbs"
                current={totals.carbs}
                goal={goals.carbs}
                color="bg-amber-500"
              />
              <MacroBar
                label="Fat"
                current={totals.fat}
                goal={goals.fat}
                color="bg-rose-500"
              />
              <MacroBar
                label="Fiber"
                current={totals.fiber}
                goal={goals.fiber}
                color="bg-emerald-500"
              />
            </div>

            {/* Tips/Insights */}
            <div className="mb-6 rounded-xl bg-gradient-to-r from-primary/5 to-accent/5 p-4">
              <Insight totals={totals} goals={goals} foodLog={foodLog || []} />
            </div>

            {/* Today's Log Preview */}
            {foodLog && foodLog.length > 0 && (
              <div>
                <h2 className="mb-3 text-sm font-medium text-muted-foreground">
                  {isToday ? "Today's meals" : 'Meals'}
                </h2>
                <div className="space-y-2">
                  {foodLog.map((entry) => (
                    <FoodLogItem key={entry.id} entry={entry} />
                  ))}
                </div>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  )
}

function MacroBar({
  label,
  current,
  goal,
  color,
}: {
  label: string
  current: number
  goal: number
  color: string
}) {
  const percentage = Math.min((current / goal) * 100, 100)
  const isOver = current > goal

  return (
    <div>
      <div className="mb-1.5 flex justify-between text-sm">
        <span className="font-medium">{label}</span>
        <span className={isOver ? 'text-destructive' : 'text-muted-foreground'}>
          {Math.round(current)}g / {goal}g
        </span>
      </div>
      <div className="h-2.5 overflow-hidden rounded-full bg-muted">
        <div
          className={`h-full rounded-full transition-all ${isOver ? 'bg-destructive' : color}`}
          style={{ width: `${percentage}%` }}
        />
      </div>
    </div>
  )
}

function FoodLogItem({ entry }: { entry: FoodLogWithDetails }) {
  const name = entry.food?.name || entry.recipe?.name || 'Unknown'
  const calories = entry.food
    ? (entry.food.calories_per_100g * entry.amount_grams) / 100
    : entry.recipe?.calculated_nutrition
      ? (entry.recipe.calculated_nutrition.calories * entry.amount_grams) /
        (entry.recipe.total_grams || 100)
      : 0

  return (
    <div className="flex items-center justify-between rounded-lg bg-muted/50 px-4 py-3">
      <div>
        <div className="font-medium">{name}</div>
        <div className="text-sm text-muted-foreground">{entry.amount_grams}g</div>
      </div>
      <div className="text-right">
        <div className="font-medium">{Math.round(calories)}</div>
        <div className="text-sm text-muted-foreground">kcal</div>
      </div>
    </div>
  )
}

function Insight({
  totals,
  goals,
  foodLog,
}: {
  totals: ReturnType<typeof calculateTotals>
  goals: { calories: number; protein: number; carbs: number; fat: number; fiber: number }
  foodLog: FoodLogWithDetails[]
}) {
  if (foodLog.length === 0) {
    return (
      <p className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">Ready to start?</span> Log your first meal
        to see personalized insights.
      </p>
    )
  }

  const proteinPercent = (totals.protein / goals.protein) * 100
  const caloriePercent = (totals.calories / goals.calories) * 100

  if (proteinPercent >= 70 && caloriePercent < 80) {
    return (
      <p className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">Great protein intake!</span> You're at{' '}
        {Math.round(proteinPercent)}% of your protein goal with calories to spare.
      </p>
    )
  }

  if (caloriePercent > 100) {
    return (
      <p className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">Over your calorie goal.</span> That's okay
        - one day doesn't define your progress. Tomorrow's a fresh start.
      </p>
    )
  }

  if (totals.fiber < goals.fiber * 0.3 && caloriePercent > 50) {
    return (
      <p className="text-sm text-muted-foreground">
        <span className="font-medium text-foreground">Fiber check:</span> Consider adding some
        vegetables or whole grains to hit your fiber goal.
      </p>
    )
  }

  const remaining = goals.calories - totals.calories
  return (
    <p className="text-sm text-muted-foreground">
      <span className="font-medium text-foreground">On track!</span> You have {Math.round(remaining)}{' '}
      calories remaining for the day.
    </p>
  )
}

function calculateTotals(foodLog: FoodLogWithDetails[]) {
  return foodLog.reduce(
    (acc, entry) => {
      if (entry.food) {
        const multiplier = entry.amount_grams / 100
        return {
          calories: acc.calories + entry.food.calories_per_100g * multiplier,
          protein: acc.protein + entry.food.protein_per_100g * multiplier,
          carbs: acc.carbs + entry.food.carbs_per_100g * multiplier,
          fat: acc.fat + entry.food.fat_per_100g * multiplier,
          fiber: acc.fiber + (entry.food.fiber_per_100g || 0) * multiplier,
        }
      }
      if (entry.recipe?.calculated_nutrition) {
        const multiplier = entry.amount_grams / (entry.recipe.total_grams || 100)
        const nutrition = entry.recipe.calculated_nutrition
        return {
          calories: acc.calories + nutrition.calories * multiplier,
          protein: acc.protein + nutrition.protein * multiplier,
          carbs: acc.carbs + nutrition.carbs * multiplier,
          fat: acc.fat + nutrition.fat * multiplier,
          fiber: acc.fiber + nutrition.fiber * multiplier,
        }
      }
      return acc
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  )
}

function formatDate(date: Date): string {
  const today = new Date()
  const yesterday = new Date(today)
  yesterday.setDate(yesterday.getDate() - 1)

  if (date.toDateString() === yesterday.toDateString()) {
    return 'Yesterday'
  }

  return date.toLocaleDateString('en-US', { weekday: 'short', month: 'short', day: 'numeric' })
}
