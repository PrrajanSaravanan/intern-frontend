import { defineStore } from 'pinia'
import { ref } from 'vue'

export const useFlashStore = defineStore('flash', () => {
  const message = ref('')
  const type = ref('success')
  const visible = ref(false)
  let timer = null

  function show(msg, msgType = 'success', duration = 3000) {
    if (timer) clearTimeout(timer)
    message.value = msg
    type.value = msgType
    visible.value = true
    timer = setTimeout(() => { visible.value = false }, duration)
  }

  function hide() {
    visible.value = false
    if (timer) clearTimeout(timer)
  }

  return { message, type, visible, show, hide }
})
