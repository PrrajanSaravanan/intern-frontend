import { useFlashStore } from '../stores/flash'

export function useFlash() {
  const flash = useFlashStore()
  return {
    success: (msg) => flash.show(msg, 'success'),
    error: (msg) => flash.show(msg, 'error'),
  }
}
