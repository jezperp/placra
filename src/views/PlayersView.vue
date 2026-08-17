<script setup>
import { usePlayers } from '../composables/usePlayers.js'

const { players, loading, error } = usePlayers()
</script>

<template>
  <main>
    <h1>Spelare</h1>
    <p v-if="loading">Laddar...</p>
    <p v-else-if="error" role="alert">{{ error }}</p>
    <ul v-else>
      <li v-for="player in players" :key="player.id">
        {{ player.namn }}
      </li>
    </ul>
  </main>
</template>
