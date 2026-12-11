(function (global) {
  function create(options = {}) {
    const AudioContextClass = options.AudioContext;
    const schedule = options.setInterval || global.setInterval.bind(global);
    const cancel = options.clearInterval || global.clearInterval.bind(global);
    const onStateChange = options.onStateChange;
    let context = null;
    let ringInterval = null;
    let userEnabled = false;

    function notify(reason, error) {
      if (typeof onStateChange !== "function") return;

      onStateChange({
        state: context ? context.state : "unavailable",
        enabled: isEnabled(),
        userEnabled: isUserEnabled(),
        ringing: isRinging(),
        reason,
        error: error ? error.message : null,
      });
    }

    function handleContextStateChange() {
      if (!context) return;

      if (context.state === "closed") {
        userEnabled = false;
        stop();
      }

      notify("statechange");
    }

    function createContext() {
      context = new AudioContextClass();

      if (typeof context.addEventListener === "function") {
        context.addEventListener("statechange", handleContextStateChange);
      } else {
        context.onstatechange = handleContextStateChange;
      }
    }

    async function enable() {
      if (typeof AudioContextClass !== "function") {
        throw new Error("Web Audio is not supported in this browser.");
      }

      try {
        if (!context || context.state === "closed") {
          createContext();
        }

        if (context.state !== "running") {
          await context.resume();
        }

        if (context.state !== "running") {
          throw new Error("The browser did not allow alarm audio to start.");
        }

        userEnabled = true;
        notify("enabled");
        return true;
      } catch (error) {
        userEnabled = false;
        notify("enable-error", error);
        throw error;
      }
    }

    function start() {
      if (!context || !userEnabled || context.state === "closed") return false;
      if (ringInterval !== null) return true;

      ringInterval = schedule(() => {
        if (!context || context.state !== "running") return;

        try {
          const oscillator = context.createOscillator();
          const gain = context.createGain();
          oscillator.type = "sine";
          oscillator.frequency.value = 800;
          gain.gain.value = 0.1;
          oscillator.connect(gain);
          gain.connect(context.destination);
          oscillator.start();
          oscillator.stop(context.currentTime + 0.2);
        } catch (error) {
          if (context && context.state !== "running") return;
          stop();
          userEnabled = false;
          notify("playback-error", error);
        }
      }, 500);

      return true;
    }

    function stop() {
      if (ringInterval === null) return;
      cancel(ringInterval);
      ringInterval = null;
    }

    async function disable() {
      userEnabled = false;
      stop();

      if (context && context.state === "running") {
        await context.suspend();
      }

      notify("disabled");
      return true;
    }

    function isEnabled() {
      return Boolean(userEnabled && context && context.state === "running");
    }

    function isUserEnabled() {
      return userEnabled;
    }

    function isRinging() {
      return ringInterval !== null;
    }

    return { enable, start, stop, disable, isEnabled, isUserEnabled, isRinging };
  }

  const api = { create };

  if (typeof module === "object" && module.exports) {
    module.exports = api;
  } else {
    global.AlarmAudio = api;
  }
})(typeof window !== "undefined" ? window : globalThis);
