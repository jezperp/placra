import { createRouter, createWebHistory } from 'vue-router'
import LoginView from '../views/LoginView.vue'
import PlayersView from '../views/PlayersView.vue'
import ActivitiesView from '../views/ActivitiesView.vue'
import CallupView from '../views/CallupView.vue'

// DUMMY_MODE: auth-guarden är avstängd så länge appen kör mot dummyData.js
// istället för Supabase. Slå på guarden igen (se kommentar nedan) när
// riktig Supabase Auth kopplas på.
const DUMMY_MODE = true

const routes = [
  { path: '/login', name: 'login', component: LoginView, meta: { public: true } },
  { path: '/', redirect: '/spelare' },
  { path: '/spelare', name: 'players', component: PlayersView },
  { path: '/aktiviteter', name: 'activities', component: ActivitiesView },
  { path: '/kallelse', name: 'callup', component: CallupView },
]

const router = createRouter({
  history: createWebHistory(),
  routes,
})

router.beforeEach(async (to) => {
  if (DUMMY_MODE || to.meta.public) return true

  const { supabase } = await import('../lib/supabaseClient.js')
  const { data } = await supabase.auth.getSession()
  if (!data.session) {
    return { name: 'login' }
  }
  return true
})

export default router
