import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import type { Tables, TablesInsert } from '@/types/database'

type Food = Tables<'food'>
type Recipe = Tables<'recipe'>
type FoodLog = Tables<'food_log'>

export interface FoodLogWithDetails extends FoodLog {
  food: Food | null
  recipe: (Recipe & { calculated_nutrition: CalculatedNutrition }) | null
}

interface CalculatedNutrition {
  calories: number
  protein: number
  carbs: number
  fat: number
  fiber: number
}

function getDateRange(date: Date) {
  const start = new Date(date)
  start.setHours(0, 0, 0, 0)
  const end = new Date(date)
  end.setHours(23, 59, 59, 999)
  return { start: start.toISOString(), end: end.toISOString() }
}

export function useFoodLog(date: Date) {
  const { user } = useAuth()
  const { start, end } = getDateRange(date)

  return useQuery({
    queryKey: ['food-log', user?.id, start],
    queryFn: async (): Promise<FoodLogWithDetails[]> => {
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('food_log')
        .select(`
          *,
          food (*),
          recipe (*)
        `)
        .eq('user_id', user.id)
        .gte('logged_at', start)
        .lte('logged_at', end)
        .order('logged_at', { ascending: true })

      if (error) throw error

      // For recipes, we need to calculate nutrition from ingredients
      const logsWithNutrition = await Promise.all(
        (data || []).map(async (log) => {
          if (log.recipe) {
            const nutrition = await calculateRecipeNutrition(log.recipe.id)
            return {
              ...log,
              recipe: { ...log.recipe, calculated_nutrition: nutrition },
            }
          }
          return log as FoodLogWithDetails
        })
      )

      return logsWithNutrition
    },
    enabled: !!user,
  })
}

async function calculateRecipeNutrition(recipeId: string): Promise<CalculatedNutrition> {
  const { data: ingredients, error } = await supabase
    .from('recipe_ingredient')
    .select(`
      amount_grams,
      food (*)
    `)
    .eq('recipe_id', recipeId)

  if (error || !ingredients) {
    return { calories: 0, protein: 0, carbs: 0, fat: 0, fiber: 0 }
  }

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

export function useAddFoodLog() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (
      entry: Omit<TablesInsert<'food_log'>, 'user_id'> & { date?: Date }
    ) => {
      if (!user) throw new Error('Not authenticated')

      const { date, ...rest } = entry
      const loggedAt = date ? date.toISOString() : new Date().toISOString()

      const { data, error } = await supabase
        .from('food_log')
        .insert({ ...rest, user_id: user.id, logged_at: loggedAt })
        .select()
        .single()

      if (error) throw error

      // Increment usage count for the food or recipe
      if (entry.food_id) {
        const { data: food } = await supabase
          .from('food')
          .select('usage_count')
          .eq('id', entry.food_id)
          .single()
        await supabase
          .from('food')
          .update({ usage_count: (food?.usage_count || 0) + 1 })
          .eq('id', entry.food_id)
      } else if (entry.recipe_id) {
        const { data: recipe } = await supabase
          .from('recipe')
          .select('usage_count')
          .eq('id', entry.recipe_id)
          .single()
        await supabase
          .from('recipe')
          .update({ usage_count: (recipe?.usage_count || 0) + 1 })
          .eq('id', entry.recipe_id)
      }

      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['food-log'] })
    },
  })
}

export function useUpdateFoodLog() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async ({ id, amount_grams }: { id: string; amount_grams: number }) => {
      const { data, error } = await supabase
        .from('food_log')
        .update({ amount_grams })
        .eq('id', id)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['food-log'] })
    },
  })
}

export function useDeleteFoodLog() {
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (id: string) => {
      const { error } = await supabase.from('food_log').delete().eq('id', id)
      if (error) throw error
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['food-log'] })
    },
  })
}
