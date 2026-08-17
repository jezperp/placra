import { createRouter, createWebHistory } from 'vue-router'
import { supabase } from '../lib/supabaseClient.js'
import LoginView from '../views/LoginView.vue'
import PlayersView from '../views/PlayersView.vue'
import ActivitiesView from '../views/ActivitiesView.vue'
import CallupView from '../views/CallupView.vue'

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
  if (to.meta.public) return true

  const { data } = await supabase.auth.getSession()
  if (!data.session) {
    return { name: 'login' }
  }
  return true
})

export default router
