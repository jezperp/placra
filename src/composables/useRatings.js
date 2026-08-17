import { ref } from 'vue'
import { supabase } from '../lib/supabaseClient.js'

export function useRatings() {
  const loading = ref(false)
  const error = ref('')

  async function fetchRatingsForPlayer(playerId) {
    loading.value = true
    error.value = ''
    const { data, error: fetchError } = await supabase
      .from('ratings')
      .select('*, admins(namn)')
      .eq('player_id', playerId)
    loading.value = false

    if (fetchError) {
      error.value = fetchError.message
      return []
    }
    return data
  }

  async function setRating(playerId, adminId, grade) {
    error.value = ''
    const { error: upsertError } = await supabase
      .from('ratings')
      .upsert({ player_id: playerId, admin_id: adminId, grade }, { onConflict: 'player_id,admin_id' })

    if (upsertError) {
      error.value = upsertError.message
    }
  }

  return { loading, error, fetchRatingsForPlayer, setRating }
}
