import { useState } from 'react'
import { Plus, Trash2, X, Search, ChefHat } from 'lucide-react'
import { useRecipes, useCreateRecipe, useDeleteRecipe, type RecipeWithIngredients } from '@/hooks/useRecipes'
import { useFrequentFoods, useSearchFoods } from '@/hooks/useFoods'
import { Button } from '@/components/ui/button'
import { Input } from '@/components/ui/input'
import type { Tables } from '@/types/database'

type Food = Tables<'food'>

export function RecipesPage() {
  const [showNewRecipeForm, setShowNewRecipeForm] = useState(false)
  const { data: recipes, isLoading } = useRecipes()
  const deleteRecipe = useDeleteRecipe()

  return (
    <div className="flex flex-col pb-4">
      {/* Header */}
      <header className="sticky top-0 z-10 border-b border-border bg-background/95 px-4 py-3 backdrop-blur">
        <div className="flex items-center justify-between">
          <h1 className="text-lg font-semibold">Recipes</h1>
          <Button size="sm" onClick={() => setShowNewRecipeForm(true)}>
            <Plus className="mr-1 h-4 w-4" />
            New Recipe
          </Button>
        </div>
      </header>

      <div className="flex-1 px-4 py-4">
        {isLoading ? (
          <div className="flex h-48 items-center justify-center">
            <div className="text-muted-foreground">Loading...</div>
          </div>
        ) : recipes && recipes.length > 0 ? (
          <div className="space-y-3">
            {recipes.map((recipe) => (
              <RecipeCard
                key={recipe.id}
                recipe={recipe}
                onDelete={() => deleteRecipe.mutate(recipe.id)}
              />
            ))}
          </div>
        ) : (
          <div className="flex flex-col items-center justify-center py-12">
            <ChefHat className="mb-4 h-12 w-12 text-muted-foreground/50" />
            <p className="mb-1 font-medium">No recipes yet</p>
            <p className="mb-4 text-sm text-muted-foreground">
              Create a recipe to log meals with one tap
            </p>
            <Button onClick={() => setShowNewRecipeForm(true)}>
              <Plus className="mr-1 h-4 w-4" />
              Create Recipe
            </Button>
          </div>
        )}
      </div>

      {/* New Recipe Form Modal */}
      {showNewRecipeForm && (
        <NewRecipeForm onClose={() => setShowNewRecipeForm(false)} />
      )}
    </div>
  )
}

function RecipeCard({
  recipe,
  onDelete,
}: {
  recipe: RecipeWithIngredients
  onDelete: () => void
}) {
  const [expanded, setExpanded] = useState(false)
  const nutrition = recipe.calculated_nutrition

  return (
    <div className="rounded-xl border border-border bg-card">
      <button
        className="w-full p-4 text-left"
        onClick={() => setExpanded(!expanded)}
      >
        <div className="flex items-start justify-between">
          <div>
            <div className="font-medium">{recipe.name}</div>
            <div className="text-sm text-muted-foreground">
              {recipe.total_grams}g total · {Math.round(nutrition.calories)} kcal
            </div>
          </div>
          <div className="text-xs text-muted-foreground">
            {recipe.ingredients.length} ingredients
          </div>
        </div>
      </button>

      {expanded && (
        <div className="border-t border-border px-4 pb-4">
          <div className="mb-3 mt-3 grid grid-cols-4 gap-2 text-center text-xs">
            <div>
              <div className="font-medium">{Math.round(nutrition.protein)}g</div>
              <div className="text-muted-foreground">Protein</div>
            </div>
            <div>
              <div className="font-medium">{Math.round(nutrition.carbs)}g</div>
              <div className="text-muted-foreground">Carbs</div>
            </div>
            <div>
              <div className="font-medium">{Math.round(nutrition.fat)}g</div>
              <div className="text-muted-foreground">Fat</div>
            </div>
            <div>
              <div className="font-medium">{Math.round(nutrition.fiber)}g</div>
              <div className="text-muted-foreground">Fiber</div>
            </div>
          </div>

          <div className="mb-3 space-y-1">
            {recipe.ingredients.map((ing) => (
              <div key={ing.id} className="flex justify-between text-sm">
                <span>{ing.food.name}</span>
                <span className="text-muted-foreground">{ing.amount_grams}g</span>
              </div>
            ))}
          </div>

          <Button
            variant="ghost"
            size="sm"
            className="w-full text-destructive hover:bg-destructive/10"
            onClick={onDelete}
          >
            <Trash2 className="mr-1 h-3 w-3" />
            Delete Recipe
          </Button>
        </div>
      )}
    </div>
  )
}

function NewRecipeForm({ onClose }: { onClose: () => void }) {
  const [name, setName] = useState('')
  const [ingredients, setIngredients] = useState<{ food: Food; amount_grams: number }[]>([])
  const [searchQuery, setSearchQuery] = useState('')
  const [showFoodSearch, setShowFoodSearch] = useState(false)

  const { data: frequentFoods } = useFrequentFoods(20)
  const { data: searchResults } = useSearchFoods(searchQuery)
  const createRecipe = useCreateRecipe()

  const displayedFoods = searchQuery.length >= 2 ? searchResults : frequentFoods

  const handleAddIngredient = (food: Food) => {
    setIngredients((prev) => [...prev, { food, amount_grams: 100 }])
    setShowFoodSearch(false)
    setSearchQuery('')
  }

  const handleUpdateAmount = (index: number, amount: number) => {
    setIngredients((prev) =>
      prev.map((ing, i) => (i === index ? { ...ing, amount_grams: Math.max(1, amount) } : ing))
    )
  }

  const handleRemoveIngredient = (index: number) => {
    setIngredients((prev) => prev.filter((_, i) => i !== index))
  }

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault()
    if (!name.trim() || ingredients.length === 0) return

    createRecipe.mutate(
      {
        name,
        ingredients: ingredients.map((ing) => ({
          food_id: ing.food.id,
          amount_grams: ing.amount_grams,
        })),
      },
      {
        onSuccess: () => onClose(),
      }
    )
  }

  const totalNutrition = ingredients.reduce(
    (acc, ing) => {
      const multiplier = ing.amount_grams / 100
      return {
        calories: acc.calories + ing.food.calories_per_100g * multiplier,
        protein: acc.protein + ing.food.protein_per_100g * multiplier,
        carbs: acc.carbs + ing.food.carbs_per_100g * multiplier,
        fat: acc.fat + ing.food.fat_per_100g * multiplier,
      }
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0 }
  )

  return (
    <div className="fixed inset-0 z-50 flex items-end justify-center bg-black/50 sm:items-center">
      <div className="flex max-h-[90vh] w-full max-w-md flex-col rounded-t-2xl bg-background sm:rounded-2xl">
        <div className="flex items-center justify-between border-b border-border p-4">
          <h2 className="text-lg font-semibold">New Recipe</h2>
          <Button variant="ghost" size="icon" onClick={onClose}>
            <X className="h-4 w-4" />
          </Button>
        </div>

        <form onSubmit={handleSubmit} className="flex flex-1 flex-col overflow-hidden">
          <div className="flex-1 overflow-auto p-4">
            <div className="mb-4">
              <label className="mb-1 block text-sm font-medium">Recipe Name</label>
              <Input
                value={name}
                onChange={(e) => setName(e.target.value)}
                placeholder="e.g., Morning Oatmeal"
                required
              />
            </div>

            <div className="mb-4">
              <div className="mb-2 flex items-center justify-between">
                <label className="text-sm font-medium">Ingredients</label>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  className="h-8 text-xs"
                  onClick={() => setShowFoodSearch(true)}
                >
                  <Plus className="mr-1 h-3 w-3" />
                  Add
                </Button>
              </div>

              {ingredients.length > 0 ? (
                <div className="space-y-2">
                  {ingredients.map((ing, index) => (
                    <div
                      key={index}
                      className="flex items-center gap-2 rounded-lg bg-muted/50 p-2"
                    >
                      <div className="flex-1 min-w-0">
                        <div className="truncate text-sm font-medium">{ing.food.name}</div>
                      </div>
                      <Input
                        type="number"
                        value={ing.amount_grams}
                        onChange={(e) => handleUpdateAmount(index, parseInt(e.target.value) || 0)}
                        className="h-8 w-20 text-center text-sm"
                      />
                      <span className="text-xs text-muted-foreground">g</span>
                      <Button
                        type="button"
                        variant="ghost"
                        size="icon"
                        className="h-8 w-8"
                        onClick={() => handleRemoveIngredient(index)}
                      >
                        <X className="h-3 w-3" />
                      </Button>
                    </div>
                  ))}
                </div>
              ) : (
                <div className="rounded-lg border border-dashed border-border p-4 text-center">
                  <p className="text-sm text-muted-foreground">No ingredients added yet</p>
                </div>
              )}
            </div>

            {ingredients.length > 0 && (
              <div className="rounded-lg bg-primary/5 p-3">
                <div className="mb-1 text-xs font-medium text-muted-foreground">Total Nutrition</div>
                <div className="grid grid-cols-4 gap-2 text-center text-sm">
                  <div>
                    <div className="font-medium">{Math.round(totalNutrition.calories)}</div>
                    <div className="text-xs text-muted-foreground">kcal</div>
                  </div>
                  <div>
                    <div className="font-medium">{Math.round(totalNutrition.protein)}g</div>
                    <div className="text-xs text-muted-foreground">protein</div>
                  </div>
                  <div>
                    <div className="font-medium">{Math.round(totalNutrition.carbs)}g</div>
                    <div className="text-xs text-muted-foreground">carbs</div>
                  </div>
                  <div>
                    <div className="font-medium">{Math.round(totalNutrition.fat)}g</div>
                    <div className="text-xs text-muted-foreground">fat</div>
                  </div>
                </div>
              </div>
            )}
          </div>

          <div className="border-t border-border p-4">
            <div className="flex gap-2">
              <Button type="button" variant="outline" className="flex-1" onClick={onClose}>
                Cancel
              </Button>
              <Button
                type="submit"
                className="flex-1"
                disabled={!name.trim() || ingredients.length === 0 || createRecipe.isPending}
              >
                {createRecipe.isPending ? 'Creating...' : 'Create Recipe'}
              </Button>
            </div>
          </div>
        </form>

        {/* Food Search Overlay */}
        {showFoodSearch && (
          <div className="absolute inset-0 flex flex-col rounded-t-2xl bg-background sm:rounded-2xl">
            <div className="flex items-center gap-2 border-b border-border p-4">
              <Button
                variant="ghost"
                size="icon"
                onClick={() => {
                  setShowFoodSearch(false)
                  setSearchQuery('')
                }}
              >
                <X className="h-4 w-4" />
              </Button>
              <div className="relative flex-1">
                <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
                <Input
                  placeholder="Search foods..."
                  className="pl-9"
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  autoFocus
                />
              </div>
            </div>

            <div className="flex-1 overflow-auto p-4">
              {displayedFoods && displayedFoods.length > 0 ? (
                <div className="space-y-1">
                  {displayedFoods.map((food) => (
                    <button
                      key={food.id}
                      type="button"
                      onClick={() => handleAddIngredient(food)}
                      className="flex w-full items-center justify-between rounded-lg p-3 text-left hover:bg-muted"
                    >
                      <div className="font-medium">{food.name}</div>
                      <div className="text-sm text-muted-foreground">
                        {food.calories_per_100g} kcal/100g
                      </div>
                    </button>
                  ))}
                </div>
              ) : searchQuery.length >= 2 ? (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  No foods found. Create the food first from the Add tab.
                </div>
              ) : (
                <div className="py-8 text-center text-sm text-muted-foreground">
                  Search for a food to add
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  )
}
