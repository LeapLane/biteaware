import { useQuery, useMutation, useQueryClient } from '@tanstack/react-query'
import { supabase } from '@/lib/supabase'
import { useAuth } from '@/contexts/AuthContext'
import type { Tables, TablesUpdate } from '@/types/database'

type Profile = Tables<'profile'>

const DEFAULT_GOALS = {
  calorie_goal: 2000,
  protein_goal: 150,
  carbs_goal: 200,
  fat_goal: 65,
  fiber_goal: 30,
}

export function useProfile() {
  const { user } = useAuth()

  return useQuery({
    queryKey: ['profile', user?.id],
    queryFn: async (): Promise<Profile> => {
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('profile')
        .select('*')
        .eq('id', user.id)
        .single()

      if (error) {
        // Profile might not exist yet if trigger failed
        if (error.code === 'PGRST116') {
          // Create profile with defaults
          const { data: newProfile, error: insertError } = await supabase
            .from('profile')
            .insert({ id: user.id, ...DEFAULT_GOALS })
            .select()
            .single()

          if (insertError) throw insertError
          return newProfile
        }
        throw error
      }

      return data
    },
    enabled: !!user,
  })
}

export function useUpdateProfile() {
  const { user } = useAuth()
  const queryClient = useQueryClient()

  return useMutation({
    mutationFn: async (updates: TablesUpdate<'profile'>) => {
      if (!user) throw new Error('Not authenticated')

      const { data, error } = await supabase
        .from('profile')
        .update(updates)
        .eq('id', user.id)
        .select()
        .single()

      if (error) throw error
      return data
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['profile', user?.id] })
    },
  })
}
