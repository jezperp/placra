<script setup>
import { ref } from 'vue'
import { useActivities } from '../composables/useActivities.js'
import { useCallups } from '../composables/useCallups.js'

const { activities } = useActivities()
const selectedActivityId = ref(null)
const { proposed, loading, error, generateProposal, confirmCallups } = useCallups()

function handleGenerate() {
  if (selectedActivityId.value) {
    generateProposal(selectedActivityId.value)
  }
}
</script>

<template>
  <main>
    <h1>Kallelse</h1>

    <label for="activity">Aktivitet</label>
    <select id="activity" v-model="selectedActivityId">
      <option v-for="activity in activities" :key="activity.id" :value="activity.id">
        {{ activity.namn }}
      </option>
    </select>

    <button type="button" :disabled="!selectedActivityId" @click="handleGenerate">
      Föreslå kallelse
    </button>

    <p v-if="loading">Beräknar förslag...</p>
    <p v-else-if="error" role="alert">{{ error }}</p>

    <ol v-if="proposed.length">
      <li v-for="player in proposed" :key="player.id">
        {{ player.namn }}
      </li>
    </ol>

    <button
      v-if="proposed.length"
      type="button"
      @click="confirmCallups(selectedActivityId, proposed)"
    >
      Bekräfta kallelse
    </button>
  </main>
</template>
