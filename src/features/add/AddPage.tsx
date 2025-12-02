import { useState } from 'react'
import { Camera, Search, Plus, Minus, Trash2, X, ChefHat } from 'lucide-react'
import { useDate } from '@/contexts/DateContext'
import { useFrequentFoods, useSearchFoods, useCreateFood } from '@/hooks/useFoods'
import { useFrequentRecipes, type RecipeWithIngredients } from '@/hooks/useRecipes'
import {
  useFoodLog,
  useAddFoodLog,
  useUpdateFoodLog,
  useDeleteFoodLog,
  type FoodLogWithDetails,
} from '@/hooks/useFoodLog'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Tables } from '@/types/database'

type Food = Tables<'food'>

type SelectedItem =
  | { type: 'food'; item: Food }
  | { type: 'recipe'; item: RecipeWithIngredients }

export function AddPage() {
  const { selectedDate, isToday } = useDate()
  const [searchQuery, setSearchQuery] = useState('')
  const [showNewFoodForm, setShowNewFoodForm] = useState(false)
  const [selectedItem, setSelectedItem] = useState<SelectedItem | null>(null)
  const [portionGrams, setPortionGrams] = useState(100)

  const { data: frequentFoods, isLoading: frequentLoading } = useFrequentFoods()
  const { data: frequentRecipes } = useFrequentRecipes()
  const { data: searchResults } = useSearchFoods(searchQuery)
  const { data: todayLog, isLoading: logLoading } = useFoodLog(selectedDate)

  const addFoodLog = useAddFoodLog()
  const updateFoodLog = useUpdateFoodLog()
  const deleteFoodLog = useDeleteFoodLog()

  const displayedFoods = searchQuery.length >= 2 ? searchResults : frequentFoods

  const handleSelectFood = (food: Food) => {
    setSelectedItem({ type: 'food', item: food })
    setPortionGrams(100)
  }

  const handleSelectRecipe = (recipe: RecipeWithIngredients) => {
    setSelectedItem({ type: 'recipe', item: recipe })
    setPortionGrams(recipe.total_grams || 100)
  }

  const handleConfirmAdd = () => {
    if (!selectedItem) return

    if (selectedItem.type === 'food') {
      addFoodLog.mutate(
        { food_id: selectedItem.item.id, amount_grams: portionGrams, date: selectedDate },
        {
          onSuccess: () => {
            setSelectedItem(null)
            setPortionGrams(100)
            setSearchQuery('')
          },
        }
      )
    } else {
      addFoodLog.mutate(
        { recipe_id: selectedItem.item.id, amount_grams: portionGrams, date: selectedDate },
        {
          onSuccess: () => {
            setSelectedItem(null)
            setPortionGrams(100)
            setSearchQuery('')
          },
        }
      )
    }
  }

  const getSelectedItemInfo = () => {
    if (!selectedItem) return null

    if (selectedItem.type === 'food') {
      const food = selectedItem.item
      return {
        name: food.name,
        calories: (food.calories_per_100g * portionGrams) / 100,
        baseGrams: 100,
      }
    } else {
      const recipe = selectedItem.item
      const totalGrams = recipe.total_grams || 100
      return {
        name: recipe.name,
        calories: (recipe.calculated_nutrition.calories * portionGrams) / totalGrams,
        baseGrams: totalGrams,
      }
    }
  }

  const selectedInfo = getSelectedItemInfo()

  const handleUpdatePortion = (id: string, currentGrams: number, delta: number) => {
    const newGrams = Math.max(10, currentGrams + delta)
    updateFoodLog.mutate({ id, amount_grams: newGrams })
  }

  const handleDelete = (id: string) => {
    deleteFoodLog.mutate(id)
  }

  return (
    <div className="flex flex-col pb-4">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 px-4 py-3 backdrop-blur">
        <h1 className="text-lg font-semibold">
          {isToday ? 'Add Food' : `Add Food (${formatShortDate(selectedDate)})`}
        </h1>
      </header>

      <div className="flex-1 px-4 py-4">
        {/* Search and Camera */}
        <div className="mb-6 flex gap-2">
          <div className="relative flex-1">
            <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              placeholder="Search foods..."
              className="pl-9"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
            />
          </div>
          <Button variant="outline" size="icon" title="Scan nutrition label">
            <Camera className="h-4 w-4" />
          </Button>
        </div>

        {/* Selected Item Portion Picker */}
        {selectedItem && selectedInfo && (
          <div className="mb-6 rounded-xl border border-primary/20 bg-primary/5 p-4">
            <div className="mb-3 flex items-center justify-between">
              <div className="flex items-center gap-2">
                {selectedItem.type === 'recipe' && (
                  <ChefHat className="h-4 w-4 text-primary" />
                )}
                <div>
                  <div className="font-medium">{selectedInfo.name}</div>
                  <div className="text-sm text-muted-foreground">
                    {Math.round(selectedInfo.calories)} kcal
                  </div>
                </div>
              </div>
              <Button
                variant="ghost"
                size="icon"
                className="h-8 w-8"
                onClick={() => setSelectedItem(null)}
              >
                <X className="h-4 w-4" />
              </Button>
            </div>

            <div className="mb-4 flex items-center justify-center gap-4">
              <Button
                variant="outline"
                size="icon"
                onClick={() => setPortionGrams((p) => Math.max(10, p - 25))}
              >
                <Minus className="h-4 w-4" />
              </Button>
              <div className="min-w-[80px] text-center">
                <Input
                  type="number"
                  value={portionGrams}
                  onChange={(e) => setPortionGrams(Math.max(1, parseInt(e.target.value) || 0))}
                  className="h-12 text-center text-xl font-bold"
                />
                <span className="text-xs text-muted-foreground">grams</span>
              </div>
              <Button
                variant="outline"
                size="icon"
                onClick={() => setPortionGrams((p) => p + 25)}
              >
                <Plus className="h-4 w-4" />
              </Button>
            </div>

            <Button className="w-full" onClick={handleConfirmAdd} disabled={addFoodLog.isPending}>
              {addFoodLog.isPending ? 'Adding...' : 'Add to Log'}
            </Button>
          </div>
        )}

        {/* Quick Add / Search Results */}
        <div className="mb-6">
          <div className="mb-3 flex items-center justify-between">
            <h2 className="text-sm font-medium text-muted-foreground">
              {searchQuery.length >= 2 ? 'Search Results' : 'Quick Add'}
            </h2>
            <Button
              variant="ghost"
              size="sm"
              className="h-8 text-xs"
              onClick={() => setShowNewFoodForm(true)}
            >
              <Plus className="mr-1 h-3 w-3" />
              New Food
            </Button>
          </div>

          {frequentLoading ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center">
              <p className="text-sm text-muted-foreground">Loading...</p>
            </div>
          ) : (
            <>
              {/* Recipes section (only when not searching) */}
              {!searchQuery && frequentRecipes && frequentRecipes.length > 0 && (
                <div className="mb-3">
                  <div className="mb-2 flex items-center gap-1 text-xs font-medium text-muted-foreground">
                    <ChefHat className="h-3 w-3" />
                    Recipes
                  </div>
                  <div className="grid grid-cols-2 gap-2">
                    {frequentRecipes.map((recipe) => (
                      <button
                        key={recipe.id}
                        onClick={() => handleSelectRecipe(recipe)}
                        className="rounded-lg border border-primary/20 bg-primary/5 p-3 text-left transition-colors hover:border-primary/50 hover:bg-primary/10"
                      >
                        <div className="flex items-center gap-1">
                          <ChefHat className="h-3 w-3 text-primary" />
                          <div className="truncate font-medium">{recipe.name}</div>
                        </div>
                        <div className="text-xs text-muted-foreground">
                          {Math.round(recipe.calculated_nutrition.calories)} kcal
                        </div>
                      </button>
                    ))}
                  </div>
                </div>
              )}

              {/* Foods section */}
              {displayedFoods && displayedFoods.length > 0 ? (
                <div className="grid grid-cols-2 gap-2">
                  {displayedFoods.map((food) => (
                    <button
                      key={food.id}
                      onClick={() => handleSelectFood(food)}
                      className="rounded-lg border border-border bg-card p-3 text-left transition-colors hover:border-primary/50 hover:bg-primary/5"
                    >
                      <div className="truncate font-medium">{food.name}</div>
                      <div className="text-xs text-muted-foreground">
                        {food.calories_per_100g} kcal/100g
                      </div>
                    </button>
                  ))}
                </div>
              ) : searchQuery.length >= 2 ? (
                <div className="rounded-lg border border-dashed border-border p-8 text-center">
                  <p className="mb-2 text-sm text-muted-foreground">No foods found</p>
                  <Button
                    variant="outline"
                    size="sm"
                    onClick={() => setShowNewFoodForm(true)}
                  >
                    <Plus className="mr-1 h-3 w-3" />
                    Create "{searchQuery}"
                  </Button>
                </div>
              ) : !frequentRecipes?.length ? (
                <div className="rounded-lg border border-dashed border-border p-8 text-center">
                  <p className="text-sm text-muted-foreground">
                    Your frequently eaten foods will appear here
                  </p>
                </div>
              ) : null}
            </>
          )}
        </div>

        {/* Today's Food List */}
        <div>
          <h2 className="mb-3 text-sm font-medium text-muted-foreground">
            {isToday ? "Today's Log" : 'Log'}
          </h2>

          {logLoading ? (
            <div className="rounded-lg border border-dashed border-border p-8 text-center">
              <p className="text-sm text-muted-foreground">Loading...</p>
            </div>
          ) : todayLog && todayLog.length > 0 ? (
            <div className="space-y-2">
              {todayLog.map((entry) => (
                <FoodLogEntry
                  key={entry.id}
                  entry={entry}
                  onUpdatePortion={(delta) =>
                    handleUpdatePortion(entry.id, entry.amount_grams, delta)
                  }
                  onDelete={() => handleDelete(entry.id)}
                />
              ))}
            </div>
          ) : (
            <div className="rounded-lg border border-dashed border-border p-8 text-center">
              <p className="text-sm text-muted-foreground">No foods logged yet</p>
            </div>
          )}
        </div>
      </div>

      {/* New Food Form Modal */}
      {showNewFoodForm && (
        <NewFoodForm
          initialName={searchQuery}
          onClose={() => setShowNewFoodForm(false)}
          onCreated={(food) => {
            setShowNewFoodForm(false)
            setSearchQuery('')
            handleSelectFood(food)
          }}
        />
      )}
    </div>
  )
}

function FoodLogEntry({
  entry,
  onUpdatePortion,
  onDelete,
}: {
  entry: FoodLogWithDetails
  onUpdatePortion: (delta: number) => void
  onDelete: () => void
}) {
  const name = entry.food?.name || entry.recipe?.name || 'Unknown'
  const calories = entry.food
    ? (entry.food.calories_per_100g * entry.amount_grams) / 100
    : entry.recipe?.calculated_nutrition
      ? (entry.recipe.calculated_nutrition.calories * entry.amount_grams) /
        (entry.recipe.total_grams || 100)
      : 0

  return (
    <div className="flex items-center gap-2 rounded-lg bg-muted/50 p-3">
      <div className="flex-1 min-w-0">
        <div className="truncate font-medium">{name}</div>
        <div className="text-xs text-muted-foreground">
          {entry.amount_grams}g · {Math.round(calories)} kcal
        </div>
      </div>

      <div className="flex items-center gap-1">
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => onUpdatePortion(-25)}
        >
          <Minus className="h-3 w-3" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8"
          onClick={() => onUpdatePortion(25)}
        >
          <Plus className="h-3 w-3" />
        </Button>
        <Button
          variant="ghost"
          size="icon"
          className="h-8 w-8 text-destructive hover:bg-destructive/10"
          onClick={onDelete}
        >
          <Trash2 className="h-3 w-3" />
        </Button>
      </div>
    </div>
  )
}

function NewFoodForm({
  initialName,
  onClose,
  onCreated,
}: {
  initialName: string
  onClose: () => void
  onCreated: (food: Food) => void
}) {
  const [name, setName] = useState(initialName)
  const [calories, setCalories] = useState('')
  const [protein, setProtein] = useState('')
  const [carbs, setCarbs] = useState('')
  const [fat, setFat] = useState('')
  const [fiber, setFiber] = useState('')

  const createFood = useCreateFood()

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()

    createFood.mutate(
      {
        name,
        calories_per_100g: parseFloat(calories) || 0,
        protein_per_100g: parseFloat(protein) || 0,
        carbs_per_100g: parseFloat(carbs) || 0,
        fat_per_100g: parseFloat(fat) || 0,
        fiber_per_100g: parseFloat(fiber) || 0,
      },
      {
        onSuccess: (food) => onCreated(food),
      }
    )
  }

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center">
      <div className="w-full max-w-md rounded-t-2xl bg-background p-6 sm:rounded-2xl">
        <div className="mb-4 flex items-center justify-between">
          <h2 className="text-lg font-semibold">New Food</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="mb-1 block text-sm font-medium">Name</label>
            <Input
              value={name}
              onChange={(e) => setName(e.target.value)}
              placeholder="e.g., Chicken Breast"
              required
            />
          </div>

          <div className="text-xs font-medium text-muted-foreground">Per 100g</div>

          <div className="grid grid-cols-2 gap-3">
            <div>
              <label className="mb-1 block text-sm">Calories</label>
              <Input
                type="number"
                value={calories}
                onChange={(e) => setCalories(e.target.value)}
                placeholder="0"
                required
              />
            </div>
            <div>
              <label className="mb-1 block text-sm">Protein (g)</label>
              <Input
                type="number"
                value={protein}
                onChange={(e) => setProtein(e.target.value)}
                placeholder="0"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm">Carbs (g)</label>
              <Input
                type="number"
                value={carbs}
                onChange={(e) => setCarbs(e.target.value)}
                placeholder="0"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm">Fat (g)</label>
              <Input
                type="number"
                value={fat}
                onChange={(e) => setFat(e.target.value)}
                placeholder="0"
              />
            </div>
            <div>
              <label className="mb-1 block text-sm">Fiber (g)</label>
              <Input
                type="number"
                value={fiber}
                onChange={(e) => setFiber(e.target.value)}
                placeholder="0"
              />
            </div>
          </div>

          <div className="flex gap-2 pt-2">
            <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
              Cancel
            </Button>
            <Button type="submit" className="flex-1" disabled={createFood.isPending}>
              {createFood.isPending ? 'Creating...' : 'Create'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  )
}

function formatShortDate(date: Date): string {
  return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' })
}
