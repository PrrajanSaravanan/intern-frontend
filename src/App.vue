<script setup>
import NavBar from './components/NavBar.vue'
import FlashMessage from './components/FlashMessage.vue'
</script>

<template>
  <div class="app-wrapper">
    <NavBar />
    <FlashMessage />
    <RouterView v-slot="{ Component }">
      <Transition name="fade" mode="out-in">
        <component :is="Component" :key="$route.fullPath" />
      </Transition>
    </RouterView>
  </div>
</template>

<style>
.app-wrapper { min-height: 100vh; }

.fade-enter-active, .fade-leave-active { transition: opacity 0.2s ease; }
.fade-enter-from, .fade-leave-to { opacity: 0; }
</style>
