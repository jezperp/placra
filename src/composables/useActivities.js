import { ref, onMounted } from 'vue'
import { supabase } from '../lib/supabaseClient.js'

export function useActivities() {
  const activities = ref([])
  const loading = ref(false)
  const error = ref('')

  async function fetchActivities() {
    loading.value = true
    error.value = ''
    const { data, error: fetchError } = await supabase.from('activities').select('*')
    if (fetchError) {
      error.value = fetchError.message
    } else {
      activities.value = data
    }
    loading.value = false
  }

  async function addActivity(activity) {
    const { error: insertError } = await supabase.from('activities').insert(activity)
    if (insertError) {
      error.value = insertError.message
      return
    }
    await fetchActivities()
  }

  async function removeActivity(id) {
    const { error: deleteError } = await supabase.from('activities').delete().eq('id', id)
    if (deleteError) {
      error.value = deleteError.message
      return
    }
    await fetchActivities()
  }

  onMounted(fetchActivities)

  return { activities, loading, error, fetchActivities, addActivity, removeActivity }
}
