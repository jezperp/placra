import { ref, onMounted } from 'vue'
// DUMMY_MODE: läser från dummyData.js istället för Supabase.
// Byt tillbaka till supabase.from('activities')... när backend kopplas på.
import { activities as dummyActivities } from '../dummyData.js'

export function useActivities() {
  const activities = ref([])
  const loading = ref(false)
  const error = ref('')

  async function fetchActivities() {
    loading.value = true
    error.value = ''
    activities.value = dummyActivities
    loading.value = false
  }

  async function addActivity(activity) {
    error.value = 'Dummy-läge: att lägga till aktivitet är inte möjligt än.'
  }

  async function removeActivity(id) {
    error.value = 'Dummy-läge: att ta bort aktivitet är inte möjligt än.'
  }

  onMounted(fetchActivities)

  return { activities, loading, error, fetchActivities, addActivity, removeActivity }
}
