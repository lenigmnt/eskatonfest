import { onMounted, onUnmounted } from "vue";

/** Démarre avec le composant et libère systématiquement le timer au démontage. */
export function useInterval(callback: () => void, delay: number) {
  let timer: ReturnType<typeof setInterval> | undefined;
  onMounted(() => {
    callback();
    timer = setInterval(callback, delay);
  });
  onUnmounted(() => clearInterval(timer));
}
