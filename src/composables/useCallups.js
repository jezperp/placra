import { ref } from 'vue'
import { proposeCallups } from '../lib/callupEngine.js'
// DUMMY_MODE: läser/skriver mot dummyData.js istället för Supabase.
// Byt tillbaka till supabase.from(...) när backend kopplas på.
import { players as dummyPlayers, activities as dummyActivities } from '../dummyData.js'

export function useCallups() {
  const proposed = ref([])
  const loading = ref(false)
  const error = ref('')

  async function generateProposal(activityId) {
    loading.value = true
    error.value = ''

    const activity = dummyActivities.find((a) => a.id === activityId)
    if (!activity) {
      error.value = 'Aktiviteten hittades inte.'
      loading.value = false
      return
    }

    const { proposed: proposedPlayers } = proposeCallups({
      players: dummyPlayers,
      difficulty: activity.difficulty,
    })
    proposed.value = proposedPlayers
    loading.value = false
  }

  async function confirmCallups(activityId, players) {
    error.value = ''
    players.forEach((proposedPlayer) => {
      const player = dummyPlayers.find((p) => p.id === proposedPlayer.id)
      if (player) {
        player.totalCallups += 1
        player.lastCalledAt = new Date().toISOString()
      }
    })
  }

  return { proposed, loading, error, generateProposal, confirmCallups }
}
