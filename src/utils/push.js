export async function getPushId() {
  const isLocal = window.location.hostname.includes("localhost");

  if (isLocal) {
    const fakeId = "local-" + Math.random().toString(36).substring(2, 12);
    console.log("🔵 Push ID simulado:", fakeId);
    return fakeId;
  }

  return new Promise((resolve) => {
    const script = document.createElement("script");
    script.src = "https://cdn.pushpad.xyz/sdk/web/v1/pushpad.js";
    script.onload = () => {
      Pushpad("init", { projectId: import.meta.env.VITE_PUSHPAD_PROJECT_ID });
      Pushpad("subscribe", (id) => {
        console.log("Push ID real:", id);
        resolve(id);
      });
    };
    script.onerror = () => {
      console.error("❌ Error cargando Pushpad");
      resolve(null);
    };
    document.body.appendChild(script);
  });
}
