<script setup>
import { ref } from 'vue'
import { useRouter } from 'vue-router'
import { supabase } from '../lib/supabaseClient.js'

const email = ref('')
const password = ref('')
const error = ref('')
const router = useRouter()

async function handleLogin() {
  error.value = ''
  const { error: signInError } = await supabase.auth.signInWithPassword({
    email: email.value,
    password: password.value,
  })

  if (signInError) {
    error.value = signInError.message
    return
  }

  router.push({ name: 'players' })
}
</script>

<template>
  <main class="login">
    <h1>Placra</h1>
    <form @submit.prevent="handleLogin">
      <label for="email">E-post</label>
      <input id="email" v-model="email" type="email" required autocomplete="username" />

      <label for="password">Lösenord</label>
      <input id="password" v-model="password" type="password" required autocomplete="current-password" />

      <p v-if="error" role="alert">{{ error }}</p>

      <button type="submit">Logga in</button>
    </form>
  </main>
</template>
