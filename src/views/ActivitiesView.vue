<script setup>
import { useActivities } from '../composables/useActivities.js'

const { activities, loading, error } = useActivities()
</script>

<template>
  <main>
    <h1>Aktiviteter</h1>
    <p v-if="loading">Laddar...</p>
    <p v-else-if="error" role="alert">{{ error }}</p>
    <table v-else>
      <thead>
        <tr>
          <th>Namn</th>
          <th>Svårighet</th>
          <th>Datum</th>
          <th>Tid</th>
          <th>Plats</th>
        </tr>
      </thead>
      <tbody>
        <tr v-for="activity in activities" :key="activity.id">
          <td>{{ activity.namn }}</td>
          <td>{{ activity.difficulty }}</td>
          <td>{{ activity.datum }}</td>
          <td>{{ activity.tid }}</td>
          <td>{{ activity.plats }}</td>
        </tr>
      </tbody>
    </table>
  </main>
</template>
