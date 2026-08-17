import { ref } from 'vue'
import { supabase } from '../lib/supabaseClient.js'
import { proposeCallups } from '../lib/callupEngine.js'

export function useCallups() {
  const proposed = ref([])
  const loading = ref(false)
  const error = ref('')

  async function generateProposal(activityId) {
    loading.value = true
    error.value = ''

    const [{ data: activity, error: activityError }, { data: players, error: playersError }] =
      await Promise.all([
        supabase.from('activities').select('*').eq('id', activityId).single(),
        supabase.from('players').select('*'),
      ])

    if (activityError || playersError) {
      error.value = (activityError || playersError).message
      loading.value = false
      return
    }

    const { proposed: proposedPlayers } = proposeCallups({
      players,
      difficulty: activity.difficulty,
    })
    proposed.value = proposedPlayers
    loading.value = false
  }

  async function confirmCallups(activityId, players) {
    error.value = ''

    const rows = players.map((player) => ({
      activity_id: activityId,
      player_id: player.id,
      status: 'confirmed',
    }))

    const { error: insertError } = await supabase.from('callups').insert(rows)
    if (insertError) {
      error.value = insertError.message
      return
    }

    await Promise.all(
      players.map((player) =>
        supabase
          .from('players')
          .update({
            total_callups: (player.total_callups ?? 0) + 1,
            last_called_at: new Date().toISOString(),
          })
          .eq('id', player.id),
      ),
    )
  }

  return { proposed, loading, error, generateProposal, confirmCallups }
}
