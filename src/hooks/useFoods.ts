import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import type { Tables, TablesInsert } from '@/types/database'

type Food = Tables<'food'>

export function useFrequentFoods(limit = 10) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['frequent-foods', user?.id, limit],
    queryFn: async (): Promise<Food[]> => {
      if (!user) throw new Error('Not authenticated')

      // Get foods that belong to user OR are global (user_id is null)
      // Ordered by usage count
      const { data, error } = await supabase
        .from('food')
        .select('*')
        .or(`user_id.eq.${user.id},user_id.is.null`)
        .order('usage_count', { ascending: false, nullsFirst: false })
        .limit(limit)

      if (error) throw error
      return data || []
    },
    enabled: !!user,
  })
}

export function useSearchFoods(query: string) {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['search-foods', user?.id, query],
    queryFn: async (): Promise<Food[]> => {
      if (!user) throw new Error('Not authenticated')
      if (!query.trim()) return []

      const { data, error } = await supabase
        .from('food')
        .select('*')
        .or(`user_id.eq.${user.id},user_id.is.null`)
        .ilike('name', `%${query}%`)
        .order('usage_count', { ascending: false, nullsFirst: false })
        .limit(20)

      if (error) throw error
      return data || []
    },
    enabled: !!user && query.length >= 2,
  })
}

export function useCreateFood() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (food: Omit<TablesInsert<'food'>, 'user_id'>) => {
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('food')
        .insert({ ...food, user_id: user.id })
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['frequent-foods'] })
      queryClient.invalidateQueries({ queryKey: ['search-foods'] })
    },
  })
}
