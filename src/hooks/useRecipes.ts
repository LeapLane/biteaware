import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import type { Tables, TablesInsert } from '@/types/database'

type Recipe = Tables<'recipe'>
type Food = Tables<'food'>

export interface RecipeIngredient {
  id: string
  food_id: string
  amount_grams: number
  food: Food
}

export interface RecipeWithIngredients extends Recipe {
  ingredients: RecipeIngredient[]
  calculated_nutrition: {
    calories: number
    protein: number
    carbs: number
    fat: number
    fiber: number
  }
}

export function useRecipes() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['recipes', user?.id],
    queryFn: async (): Promise<RecipeWithIngredients[]> => {
      if (!user) throw new Error('Not authenticated')

      const { data: recipes, error } = await supabase
        .from('recipe')
        .select('*')
        .eq('user_id', user.id)
        .order('usage_count', { ascending: false, nullsFirst: false })

      if (error) throw error
      if (!recipes) return []

      // Fetch ingredients for each recipe
      const recipesWithIngredients = await Promise.all(
        recipes.map(async (recipe) => {
          const { data: ingredients } = await supabase
            .from('recipe_ingredient')
            .select(`
              *,
              food (*)
            `)
            .eq('recipe_id', recipe.id)

          const ings = (ingredients || []) as RecipeIngredient[]
          const nutrition = calculateNutrition(ings)

          return {
            ...recipe,
            ingredients: ings,
            calculated_nutrition: nutrition,
          }
        })
      )

      return recipesWithIngredients
    },
    enabled: !!user,
  })
}

export function useFrequentRecipes(limit = 5) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['frequent-recipes', user?.id, limit],
    queryFn: async (): Promise<RecipeWithIngredients[]> => {
      if (!user) throw new Error('Not authenticated')

      const { data: recipes, error } = await supabase
        .from('recipe')
        .select('*')
        .eq('user_id', user.id)
        .order('usage_count', { ascending: false, nullsFirst: false })
        .limit(limit)

      if (error) throw error
      if (!recipes) return []

      // Fetch ingredients for each recipe
      const recipesWithIngredients = await Promise.all(
        recipes.map(async (recipe) => {
          const { data: ingredients } = await supabase
            .from('recipe_ingredient')
            .select(`
              *,
              food (*)
            `)
            .eq('recipe_id', recipe.id)

          const ings = (ingredients || []) as RecipeIngredient[]
          const nutrition = calculateNutrition(ings)

          return {
            ...recipe,
            ingredients: ings,
            calculated_nutrition: nutrition,
          }
        })
      )

      return recipesWithIngredients
    },
    enabled: !!user,
  })
}

export function useCreateRecipe() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({
      name,
      ingredients,
    }: {
      name: string
      ingredients: { food_id: string; amount_grams: number }[]
    }) => {
      if (!user) throw new Error('Not authenticated')

      // Calculate total grams
      const totalGrams = ingredients.reduce((sum, ing) => sum + ing.amount_grams, 0)

      // Create recipe
      const { data: recipe, error: recipeError } = await supabase
        .from('recipe')
        .insert({
          name,
          user_id: user.id,
          total_grams: totalGrams,
        })
        .select()
        .single()

      if (recipeError) throw recipeError

      // Create ingredients
      const ingredientInserts = ingredients.map((ing) => ({
        recipe_id: recipe.id,
        food_id: ing.food_id,
        amount_grams: ing.amount_grams,
      }))

      const { error: ingredientError } = await supabase
        .from('recipe_ingredient')
        .insert(ingredientInserts)

      if (ingredientError) throw ingredientError

      return recipe
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] })
      queryClient.invalidateQueries({ queryKey: ['frequent-recipes'] })
    },
  })
}

export function useDeleteRecipe() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (recipeId: string) => {
      // Delete ingredients first (cascade should handle this but being explicit)
      await supabase.from('recipe_ingredient').delete().eq('recipe_id', recipeId)

      const { error } = await supabase.from('recipe').delete().eq('id', recipeId)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['recipes'] })
      queryClient.invalidateQueries({ queryKey: ['frequent-recipes'] })
    },
  })
}

function calculateNutrition(ingredients: RecipeIngredient[]) {
  return ingredients.reduce(
    (acc, ing) => {
      if (!ing.food) return acc
      const multiplier = ing.amount_grams / 100
      return {
        calories: acc.calories + ing.food.calories_per_100g * multiplier,
        protein: acc.protein + ing.food.protein_per_100g * multiplier,
        carbs: acc.carbs + ing.food.carbs_per_100g * multiplier,
        fat: acc.fat + ing.food.fat_per_100g * multiplier,
        fiber: acc.fiber + (ing.food.fiber_per_100g || 0) * multiplier,
      }
    },
    { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  )
}
