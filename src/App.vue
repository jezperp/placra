<script setup>
import { RouterLink, RouterView } from 'vue-router'
</script>

<template>
  <nav>
    <RouterLink to="/spelare">Spelare</RouterLink>
    <RouterLink to="/aktiviteter">Aktiviteter</RouterLink>
    <RouterLink to="/kallelse">Kallelse</RouterLink>
  </nav>
  <RouterView />
</template>
