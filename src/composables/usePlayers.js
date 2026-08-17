import { ref, onMounted } from 'vue'
import { supabase } from '../lib/supabaseClient.js'

export function usePlayers() {
  const players = ref([])
  const loading = ref(false)
  const error = ref('')

  async function fetchPlayers() {
    loading.value = true
    error.value = ''
    const { data, error: fetchError } = await supabase.from('players').select('*')
    if (fetchError) {
      error.value = fetchError.message
    } else {
      players.value = data
    }
    loading.value = false
  }

  async function addPlayer(namn) {
    const { error: insertError } = await supabase.from('players').insert({ namn })
    if (insertError) {
      error.value = insertError.message
      return
    }
    await fetchPlayers()
  }

  async function removePlayer(id) {
    const { error: deleteError } = await supabase.from('players').delete().eq('id', id)
    if (deleteError) {
      error.value = deleteError.message
      return
    }
    await fetchPlayers()
  }

  onMounted(fetchPlayers)

  return { players, loading, error, fetchPlayers, addPlayer, removePlayer }
}
