import { ref, onMounted } from 'vue'
// DUMMY_MODE: läser från dummyData.js istället för Supabase.
// Byt tillbaka till supabase.from('players')... när backend kopplas på.
import { players as dummyPlayers } from '../dummyData.js'

export function usePlayers() {
  const players = ref([])
  const loading = ref(false)
  const error = ref('')

  async function fetchPlayers() {
    loading.value = true
    error.value = ''
    players.value = dummyPlayers
    loading.value = false
  }

  async function addPlayer(namn) {
    error.value = 'Dummy-läge: att lägga till spelare är inte möjligt än.'
  }

  async function removePlayer(id) {
    error.value = 'Dummy-läge: att ta bort spelare är inte möjligt än.'
  }

  onMounted(fetchPlayers)

  return { players, loading, error, fetchPlayers, addPlayer, removePlayer }
}
