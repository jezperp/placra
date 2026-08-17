<script setup>
import { ref } from 'vue'
import { useActivities } from '../composables/useActivities.js'
import { useCallups } from '../composables/useCallups.js'

const { activities } = useActivities()
const selectedActivityId = ref(null)
const { proposed, loading, error, generateProposal, confirmCallups } = useCallups()
const confirmed = ref(false)

function handleGenerate() {
  if (selectedActivityId.value) {
    confirmed.value = false
    generateProposal(selectedActivityId.value)
  }
}

async function handleConfirm() {
  await confirmCallups(selectedActivityId.value, proposed.value)
  confirmed.value = true
}
</script>

<template>
  <main>
    <h1>Kallelse</h1>

    <label for="activity">Aktivitet</label>
    <select id="activity" v-model="selectedActivityId">
      <option :value="null" disabled>Välj aktivitet</option>
      <option v-for="activity in activities" :key="activity.id" :value="activity.id">
        {{ activity.namn }} ({{ activity.difficulty }})
      </option>
    </select>

    <button type="button" :disabled="!selectedActivityId" @click="handleGenerate">
      Föreslå kallelse
    </button>

    <p v-if="loading">Beräknar förslag...</p>
    <p v-else-if="error" role="alert">{{ error }}</p>

    <template v-if="proposed.length">
      <h2>Målvakt</h2>
      <ol>
        <li v-for="player in proposed.filter((p) => p.isGoalkeeper)" :key="player.id">
          {{ player.namn }} — {{ player.totalCallups }} tidigare kallelser
          <span v-if="player.isStarred">★</span>
        </li>
      </ol>

      <h2>Utespelare</h2>
      <ol>
        <li v-for="player in proposed.filter((p) => !p.isGoalkeeper)" :key="player.id">
          {{ player.namn }} ({{ player.level }}) — {{ player.totalCallups }} tidigare kallelser
          <span v-if="player.isStarred">★</span>
        </li>
      </ol>

      <button type="button" :disabled="confirmed" @click="handleConfirm">
        {{ confirmed ? 'Kallelse bekräftad' : 'Bekräfta kallelse' }}
      </button>
    </template>
  </main>
</template>
