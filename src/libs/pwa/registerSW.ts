import { registerSW } from 'virtual:pwa-register';

export const initPWA = () => {
  const updateSW = registerSW({
    immediate: true,
    onNeedRefresh() {
      console.log("Hay nueva versión disponible");
    },
    onOfflineReady() {
      console.log("Listo para funcionar offline");
    },
  });

  return updateSW;
};
