import { App } from "./app/App.js";

const bootstrap = () => {
  const app = new App();
  app.start();
};

if (document.readyState === "loading") {
  document.addEventListener("DOMContentLoaded", bootstrap, { once: true });
} else {
  bootstrap();
}
