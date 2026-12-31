(() => {
  const timeEl = document.getElementById("time");
  const dateEl = document.getElementById("date");
  const wakeButton = document.getElementById("wakeButton");

  const timeFormatter = new Intl.DateTimeFormat(undefined, {
    hour: "2-digit", minute: "2-digit", hourCycle: "h23"
  });
  const dateFormatter = new Intl.DateTimeFormat(undefined, {
    weekday: "long", month: "long", day: "numeric"
  });

  function render() {
    const now = new Date();
    timeEl.textContent = timeFormatter.format(now);
    dateEl.textContent = dateFormatter.format(now);
  }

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
  let wakeRequestedByUser = false;

  function showStatus(message, state) {
    wakeButton.textContent = message;
    wakeButton.classList.toggle("active", state === "active");
    wakeButton.classList.toggle("error", state === "error");
  }

  async function requestWakeLock() {
    if (document.visibilityState !== "visible") return false;

    if (!("wakeLock" in navigator)) {
      showStatus("Screen Wake Lock isn't supported by this browser", "error");
      return false;
    }

    try {
      if (wakeLock && !wakeLock.released) {
        showStatus("Screen awake · tap to retry", "active");
        return true;
      }

      wakeLock = await navigator.wakeLock.request("screen");
      showStatus("Screen awake · tap to retry", "active");

      wakeLock.addEventListener("release", () => {
        wakeLock = null;
        if (document.visibilityState === "visible") {
          showStatus("Tap to keep screen awake", "");
        }
      });
      return true;
    } catch (error) {
      wakeLock = null;
      const detail = `${error.name || "Error"}${error.message ? ": " + error.message : ""}`;
      showStatus(detail, "error");
      console.error("Screen Wake Lock failed:", error);
      return false;
    }
  }

  // A direct tap provides a clear user action to initiate/retry the request.
  wakeButton.addEventListener("click", async () => {
    wakeRequestedByUser = true;
    showStatus("Requesting screen wake lock…", "");
    await requestWakeLock();
  });

  // Wake locks are released when the document becomes hidden.
  // Retry when it returns to the foreground if the user previously enabled it.
  document.addEventListener("visibilitychange", () => {
    if (document.visibilityState === "visible") {
      scheduleNextMinute();
      if (wakeRequestedByUser) requestWakeLock();
    } else {
      clearTimeout(minuteTimer);
    }
  });

  window.addEventListener("pageshow", () => {
    if (wakeRequestedByUser) requestWakeLock();
  });

  if ("serviceWorker" in navigator && location.protocol !== "file:") {
    window.addEventListener("load", () => {
      navigator.serviceWorker.register("./service-worker.js").catch(err => {
        console.warn("Service worker registration failed:", err);
      });
    });
  }
})();
