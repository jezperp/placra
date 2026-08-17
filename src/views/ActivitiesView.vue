<script setup>
import { useActivities } from '../composables/useActivities.js'

const { activities, loading, error } = useActivities()
</script>

<template>
  <main>
    <h1>Aktiviteter</h1>
    <p v-if="loading">Laddar...</p>
    <p v-else-if="error" role="alert">{{ error }}</p>
    <ul v-else>
      <li v-for="activity in activities" :key="activity.id">
        {{ activity.namn }} ({{ activity.difficulty }})
      </li>
    </ul>
  </main>
</template>
