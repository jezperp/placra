<script setup>
import { ref } from 'vue'
import { usePlayers } from '../composables/usePlayers.js'

const { players, loading, error } = usePlayers()
const expandedPlayerId = ref(null)

function toggleExpanded(playerId) {
  expandedPlayerId.value = expandedPlayerId.value === playerId ? null : playerId
}
</script>

<template>
  <main>
    <h1>Spelare</h1>
    <p v-if="loading">Laddar...</p>
    <p v-else-if="error" role="alert">{{ error }}</p>
    <table v-else>
      <thead>
        <tr>
          <th>Namn</th>
          <th>Nivå</th>
          <th>Snitt</th>
          <th>Kallelser</th>
          <th></th>
        </tr>
      </thead>
      <tbody>
        <template v-for="player in players" :key="player.id">
          <tr>
            <td>
              {{ player.namn }}
              <span v-if="player.isStarred" title="Bärande spelare">★</span>
              <span v-if="player.isGoalkeeper" title="Målvakt">(MV)</span>
            </td>
            <td>{{ player.level }}</td>
            <td>
              <button type="button" @click="toggleExpanded(player.id)">
                {{ player.average.toFixed(1) }} · {{ player.ratings.length }} betyg
              </button>
            </td>
            <td>{{ player.totalCallups }}</td>
            <td></td>
          </tr>
          <tr v-if="expandedPlayerId === player.id">
            <td colspan="5">
              <ul>
                <li v-for="(rating, i) in player.ratings" :key="i">
                  {{ rating.admin }}: {{ rating.value }}
                </li>
              </ul>
            </td>
          </tr>
        </template>
      </tbody>
    </table>
  </main>
</template>
