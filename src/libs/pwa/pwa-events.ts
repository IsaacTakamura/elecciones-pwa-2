export const listenPWAEvents = () => {
  window.addEventListener("online", () => console.log("Online"));
  window.addEventListener("offline", () => console.log("Offline"));
};
