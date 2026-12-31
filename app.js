(() => {
  const timeEl = document.getElementById("time");
  const dateEl = document.getElementById("date");
  const wakeStatus = document.getElementById("wakeStatus");

  // 24-hour clock, using the iPhone's local time and locale.
  const timeFormatter = new Intl.DateTimeFormat(undefined, {
    hour: "2-digit",
    minute: "2-digit",
    hourCycle: "h23"
  });
  const dateFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: "long",
    month: "long",
    day: "numeric"
  });

  function render() {
    const now = new Date();
    timeEl.textContent = timeFormatter.format(now);
    dateEl.textContent = dateFormatter.format(now);
  }

  // Update on minute boundaries: no continuous animation or busy polling.
  let minuteTimer;
  function scheduleNextMinute() {
    clearTimeout(minuteTimer);
    render();
    const now = new Date();
    const delay = 60000 - (now.getSeconds() * 1000 + now.getMilliseconds());
    minuteTimer = setTimeout(scheduleNextMinute, delay + 30);
  }
  scheduleNextMinute();

  let wakeLock = null;
  async function requestWakeLock() {
    if (document.visibilityState !== "visible") return;
    if (!("wakeLock" in navigator)) {
      wakeStatus.textContent = "Screen wake lock not available in this browser";
      return;
    }
    try {
      if (wakeLock && !wakeLock.released) return;
      wakeLock = await navigator.wakeLock.request("screen");
      wakeStatus.textContent = "";
      wakeLock.addEventListener("release", () => {
        wakeLock = null;
        if (document.visibilityState === "visible") {
          wakeStatus.textContent = "Screen wake lock released";
        }
      });
    } catch (error) {
      wakeStatus.textContent = "Unable to keep screen awake";
      console.warn("Wake lock request failed:", error);
    }
  }

  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      scheduleNextMinute();
      requestWakeLock();
    } else {
      clearTimeout(minuteTimer);
    }
  });

  // Reacquire after the app returns to the foreground.
  window.addEventListener("pageshow", requestWakeLock);
  window.addEventListener("focus", requestWakeLock);
  requestWakeLock();

  // Register the service worker for install/offline shell caching.
  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").catch(err => {
        console.warn("Service worker registration failed:", err);
      });
    });
  }
})();
