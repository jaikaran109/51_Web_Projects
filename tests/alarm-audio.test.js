const assert = require("node:assert/strict");
const test = require("node:test");
const { create } = require("../09-Digital-Clock/alarm-audio.js");

function makeAudioContext(state = "suspended") {
  const listeners = new Map();
  const context = {
    state,
    currentTime: 12,
    destination: {},
    resumeCalls: 0,
    suspendCalls: 0,
    oscillators: [],
    addEventListener(event, listener) {
      const registered = listeners.get(event) || [];
      registered.push(listener);
      listeners.set(event, registered);
    },
    setState(nextState) {
      this.state = nextState;
      for (const listener of listeners.get("statechange") || []) {
        listener({ target: this });
      }
    },
    async resume() {
      this.resumeCalls += 1;
      this.setState("running");
    },
    async suspend() {
      this.suspendCalls += 1;
      this.setState("suspended");
    },
    createOscillator() {
      const oscillator = {
        type: "",
        frequency: { value: 0 },
        connections: [],
        started: false,
        stoppedAt: null,
        connect(target) {
          this.connections.push(target);
        },
        start() {
          this.started = true;
        },
        stop(time) {
          this.stoppedAt = time;
        },
      };
      this.oscillators.push(oscillator);
      return oscillator;
    },
    createGain() {
      return {
        gain: { value: 0 },
        connections: [],
        connect(target) {
          this.connections.push(target);
        },
      };
    },
  };

  return context;
}

function makeController(context) {
  const callbacks = new Map();
  const cleared = [];
  const stateChanges = [];
  let nextId = 1;
  const AudioContext = context
    ? class {
        constructor() {
          return context;
        }
      }
    : undefined;
  const audio = create({
    AudioContext,
    onStateChange(change) {
      stateChanges.push(change);
    },
    setInterval(callback, delay) {
      const id = nextId++;
      callbacks.set(id, { callback, delay });
      return id;
    },
    clearInterval(id) {
      cleared.push(id);
      callbacks.delete(id);
    },
  });

  return { audio, callbacks, cleared, stateChanges };
}

test("does not ring before audio is enabled by a user gesture", () => {
  const { audio } = makeController(makeAudioContext());

  assert.equal(audio.isEnabled(), false);
  assert.equal(audio.isUserEnabled(), false);
  assert.equal(audio.start(), false);
  assert.equal(audio.isRinging(), false);
});

test("resumes audio before starting one recurring alarm tone", async () => {
  const context = makeAudioContext();
  const { audio, callbacks } = makeController(context);

  await audio.enable();

  assert.equal(context.resumeCalls, 1);
  assert.equal(audio.isEnabled(), true);
  assert.equal(audio.isUserEnabled(), true);
  assert.equal(audio.start(), true);
  assert.equal(audio.start(), true);
  assert.equal(callbacks.size, 1);
  assert.equal([...callbacks.values()][0].delay, 500);

  [...callbacks.values()][0].callback();

  assert.equal(context.oscillators.length, 1);
  assert.equal(context.oscillators[0].type, "sine");
  assert.equal(context.oscillators[0].frequency.value, 800);
  assert.equal(context.oscillators[0].started, true);
  assert.equal(context.oscillators[0].stoppedAt, 12.2);
});

test("stop clears the interval and allows a later restart", async () => {
  const { audio, callbacks, cleared } = makeController(makeAudioContext());

  await audio.enable();
  audio.start();
  audio.stop();

  assert.equal(audio.isRinging(), false);
  assert.equal(callbacks.size, 0);
  assert.deepEqual(cleared, [1]);

  assert.equal(audio.start(), true);
  assert.equal(callbacks.size, 1);
});

test("disable stops ringing and suspends the audio context", async () => {
  const context = makeAudioContext();
  const { audio, callbacks, cleared, stateChanges } = makeController(context);

  await audio.enable();
  audio.start();
  await audio.disable();

  assert.equal(audio.isEnabled(), false);
  assert.equal(audio.isUserEnabled(), false);
  assert.equal(stateChanges.some((change) => change.state === "suspended" && change.userEnabled === false), true);
  assert.equal(audio.isRinging(), false);
  assert.equal(callbacks.size, 0);
  assert.deepEqual(cleared, [1]);
  assert.equal(context.suspendCalls, 1);
});

test("reports unsupported browsers without creating an audio context", async () => {
  const { audio } = makeController(null);

  await assert.rejects(audio.enable(), /Web Audio is not supported/);
  assert.equal(audio.isEnabled(), false);
});

test("keeps an active alarm scheduled through interruption and resumes playback", async () => {
  const context = makeAudioContext();
  const { audio, callbacks, cleared, stateChanges } = makeController(context);

  await audio.enable();
  audio.start();
  const tick = [...callbacks.values()][0].callback;

  context.setState("interrupted");
  tick();

  assert.equal(audio.isEnabled(), false);
  assert.equal(audio.isRinging(), true);
  assert.equal(context.oscillators.length, 0);
  assert.equal(callbacks.size, 1);
  assert.deepEqual(cleared, []);
  assert.equal(stateChanges.at(-1).state, "interrupted");
  assert.equal(stateChanges.at(-1).enabled, false);
  assert.equal(stateChanges.at(-1).userEnabled, true);
  assert.equal(audio.isUserEnabled(), true);

  context.setState("running");
  tick();

  assert.equal(audio.isEnabled(), true);
  assert.equal(audio.isRinging(), true);
  assert.equal(context.oscillators.length, 1);
  assert.equal(callbacks.size, 1);
  assert.equal(stateChanges.at(-1).state, "running");
});


test("allows intentional disable while audio is interrupted", async () => {
  const context = makeAudioContext();
  const { audio, callbacks, cleared, stateChanges } = makeController(context);

  await audio.enable();
  audio.start();
  context.setState("interrupted");

  assert.equal(audio.isEnabled(), false);
  assert.equal(audio.isUserEnabled(), true);
  assert.equal(audio.isRinging(), true);

  await audio.disable();

  assert.equal(audio.isEnabled(), false);
  assert.equal(audio.isUserEnabled(), false);
  assert.equal(audio.isRinging(), false);
  assert.equal(callbacks.size, 0);
  assert.deepEqual(cleared, [1]);
  assert.equal(stateChanges.at(-1).reason, "disabled");
  assert.equal(stateChanges.at(-1).userEnabled, false);
});

test("reports playback failures and exposes the sound control for retry", async () => {
  const context = makeAudioContext();
  const { audio, callbacks, stateChanges } = makeController(context);

  await audio.enable();
  audio.start();
  context.createOscillator = () => {
    throw new Error("oscillator creation failed");
  };
  [...callbacks.values()][0].callback();

  assert.equal(audio.isRinging(), false);
  assert.equal(audio.isEnabled(), false);
  assert.equal(callbacks.size, 0);
  assert.equal(stateChanges.at(-1).reason, "playback-error");
  assert.match(stateChanges.at(-1).error, /oscillator creation failed/);
});

test("closes active ringing when the audio context is closed", async () => {
  const context = makeAudioContext();
  const { audio, callbacks, cleared } = makeController(context);

  await audio.enable();
  audio.start();
  context.setState("closed");

  assert.equal(audio.isEnabled(), false);
  assert.equal(audio.isRinging(), false);
  assert.equal(callbacks.size, 0);
  assert.deepEqual(cleared, [1]);
});
