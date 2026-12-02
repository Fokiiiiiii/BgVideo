const { test } = require("node:test");
const assert = require("node:assert/strict");
const fs = require("node:fs");
const path = require("node:path");
const os = require("node:os");
const vm = require("node:vm");

function setup(t, options = {}) {
  const folder = fs.mkdtempSync(path.join(os.tmpdir(), "bgvideo-test-"));
  t.after(() => fs.rmSync(folder, { recursive: true, force: true }));
  const module = { exports: {} };
  let reads = 0;
  let fetches = 0;
  const bdFs = {
    ...fs,
    // BetterDiscord defaults to UTF-8, unlike Node's fs.
    readFileSync(file, encoding = "utf8") {
      reads++;
      return fs.readFileSync(file, encoding);
    },
  };
  const BdApi = {
    Data: { load() {}, save() {} },
    Plugins: { folder },
    Net: { async fetch() { fetches++; return new Response(Uint8Array.from([0, 128, 255, 2])); } },
    UI: { showToast() {} }, DOM: { removeStyle() {}, addStyle() {} },
  };
  const context = {
    module, require: (name) => name === "fs" ? bdFs : name === "path" ? options.pathModule || path : name === "electron" && options.electron ? options.electron : require(name), BdApi,
    URL, Blob, AbortController, Uint8Array, setTimeout: options.setTimeout || setTimeout, clearTimeout: options.clearTimeout || clearTimeout, console,
    document: options.document || { documentElement: { lang: options.lang || "en" }, getElementById() { return null; }, addEventListener() {}, removeEventListener() {} },
    window: options.window || { addEventListener() {}, removeEventListener() {} },
  };
  vm.runInNewContext(fs.readFileSync(path.join(__dirname, "../BgVideo.plugin.js"), "utf8"), context);
  const plugin = new module.exports();
  return { plugin, folder, BdApi, strings: vm.runInNewContext("STRINGS", context), reads: () => reads, fetches: () => fetches };
}

test("Japanese and English cover every displayed string", (t) => {
  const { plugin, strings } = setup(t, { lang: "ja" });
  assert.deepEqual(Object.keys(strings.ja).sort(), Object.keys(strings.en).sort());
  for (const key of Object.keys(strings.en)) {
    assert.equal(typeof strings.en[key], "string", key);
    assert.equal(typeof strings.ja[key], "string", key);
    assert.ok(strings.en[key] && strings.ja[key], key);
  }
  assert.equal(plugin.t("apply"), "適用");
  const { plugin: english } = setup(t, { lang: "en-US" });
  assert.equal(english.t("apply"), "Apply");
  const { plugin: fallback } = setup(t, { lang: "fr" });
  assert.equal(fallback.t("apply"), "Apply");
});

test("recent sources are validated, deduplicated, bounded and persisted", (t) => {
  const { plugin, BdApi, folder } = setup(t);
  let saved;
  BdApi.Data.save = (_name, _key, value) => { saved = value; };
  const source = (i) => "https://example.com/" + i + ".mp4";
  for (let i = 0; i < 7; i++) plugin.rememberSource(source(i));
  assert.deepEqual(Array.from(plugin.settings.recentSources), [6, 5, 4, 3, 2].map(source));
  plugin.rememberSource(source(4));
  assert.deepEqual(Array.from(plugin.settings.recentSources), [4, 6, 5, 3, 2].map(source));
  plugin.rememberSource("javascript:bad.mp4");
  plugin.rememberSource("");
  assert.equal(plugin.settings.recentSources.length, 5);
  const local = path.join(folder, "video.mp4");
  plugin.rememberSource(local);
  assert.equal(saved.recentSources[0], local);
  BdApi.Data.load = () => saved;
  const fresh = new plugin.constructor();
  assert.deepEqual(Array.from(fresh.settings.recentSources), Array.from(saved.recentSources));
  assert.equal(fresh.sanitizeSettings({ recentSources: "bad" }).recentSources.length, 0);
});

test("selecting a recent source fills the draft without applying or saving", (t) => {
  const { plugin, BdApi } = setup(t);
  plugin.settings.recentSources = ["https://example.com/one.mp4", "https://example.com/two.webm"];
  let draft;
  let saves = 0;
  BdApi.Data.save = () => saves++;
  BdApi.React = {
    createElement: (type, props, ...children) => ({ type, props, children }),
    useState: (initial) => [initial, (value) => { draft = value; }],
    useRef: () => ({ current: null }),
  };
  BdApi.Components = { Button: { Looks: {}, Colors: {}, Sizes: {} } };
  plugin.useStatus = () => ({ type: "idle", detail: "" });
  const history = plugin.renderSourceEditor().children.find((child) => child.type === "select");
  history.props.onChange({ currentTarget: { value: plugin.settings.recentSources[1] } });
  assert.equal(draft, "https://example.com/two.webm");
  assert.equal(plugin.settings.mediaUrl, "");
  assert.equal(saves, 0);
});

test("absolute paths and file URLs resolve without allowing arbitrary schemes", (t) => {
  const { plugin, folder } = setup(t);
  const file = path.join(folder, "日本語 #1.mp4");
  assert.equal(plugin.resolveMediaSource(file)?.path, file);
  assert.equal(plugin.resolveMediaSource(require("node:url").pathToFileURL(file).href)?.path, file);
  assert.equal(plugin.resolveMediaSource(path.join(folder, "photo.png"))?.type, "image");
  for (const value of ["relative.mp4", "file://other-host/video.mp4", "file:///a.mp4?x=1", "javascript:a.mp4", "https://user:password@example.com/a.mp4", "file:///a.txt", "file:///a.constructor", "https://example.com/a.constructor"]) {
    assert.equal(plugin.resolveMediaSource(value), null, value);
  }
  assert.equal(plugin.resolveMediaSource("https://youtu.be/abcdefghijk")?.type, "youtube");
});

test("Windows drive paths and encoded file URLs resolve on Windows", (t) => {
  const { plugin } = setup(t, { pathModule: path.win32 });
  assert.equal(plugin.resolveMediaSource("C:\\Videos\\背景 #1.mp4")?.path, "C:\\Videos\\背景 #1.mp4");
  assert.equal(plugin.resolveMediaSource("file:///C:/Videos/%E8%83%8C%E6%99%AF%20%231.mp4")?.path, "C:\\Videos\\背景 #1.mp4");
  assert.equal(plugin.resolveMediaSource("C:relative.mp4"), null);
});

test("file selection changes only the draft; cancelling keeps the selected source", (t) => {
  const { plugin, folder, BdApi } = setup(t, { electron: { webUtils: { getPathForFile: (file) => file.path } } });
  const selected = path.join(folder, "chosen.mp4");
  let draft = "";
  BdApi.React = {
    createElement: (type, props, ...children) => ({ type, props, children }),
    useState: (initial) => [initial, (value) => { draft = value; }],
    useRef: () => ({ current: null }),
  };
  BdApi.Components = { Button: { Looks: {}, Colors: {}, Sizes: {} } };
  plugin.useStatus = () => ({ type: "idle", detail: "" });
  const editor = plugin.renderSourceEditor();
  const picker = editor.children.find((child) => child.props?.type === "file");
  picker.props.onChange({ currentTarget: { files: [{ path: selected }], value: "chosen.mp4" } });
  assert.equal(draft, selected);
  assert.equal(plugin.settings.mediaUrl, "");
  picker.props.onChange({ currentTarget: { files: [], value: "" } });
  assert.equal(draft, selected);
});

test("the transparency setting removes its overrides when turned off", (t) => {
  const { plugin, BdApi } = setup(t);
  let css = "";
  BdApi.DOM.addStyle = (_name, value) => { css = value; };
  plugin.onSettingChange("transparentBackground", true);
  assert.ok(css.includes("background:transparent!important"));
  plugin.onSettingChange("transparentBackground", false);
  assert.equal(plugin.settings.transparentBackground, false);
  assert.equal(css.includes("background:transparent!important"), false);
  plugin.onSettingChange("transparentBackground", true);
  assert.ok(css.includes("background:transparent!important"));
});

test("local files preserve binary bytes and detect file changes", async (t) => {
  const { plugin, folder } = setup(t);
  const file = path.join(folder, "video.mp4");
  const bytes = Uint8Array.from([0, 128, 255, 2]);
  fs.writeFileSync(file, bytes);
  const source = plugin.resolveMediaSource(file);
  const media = await plugin.loadMedia(source, new AbortController().signal);
  assert.deepEqual(new Uint8Array(await media.blob.arrayBuffer()), bytes);
  plugin._mediaBlob = { key: media.key, url: "blob:existing" };
  assert.equal((await plugin.loadMedia(source, new AbortController().signal)).url, "blob:existing");
  fs.writeFileSync(file, Uint8Array.from([3, 4, 5, 6, 7]));
  const changed = await plugin.loadMedia(source, new AbortController().signal);
  assert.notEqual(changed.key, media.key);
  assert.deepEqual(new Uint8Array(await changed.blob.arrayBuffer()), Uint8Array.from([3, 4, 5, 6, 7]));
});

test("remote disk cache survives a new plugin instance and clear invalidates it", async (t) => {
  const { plugin, BdApi, fetches } = setup(t);
  const source = plugin.resolveMediaSource("https://example.com/video.mp4");
  const signal = new AbortController().signal;
  const media = await plugin.loadMedia(source, signal);
  assert.equal(fetches(), 1);
  const next = new plugin.constructor();
  const cached = await next.loadMedia(source, signal);
  assert.equal(fetches(), 1);
  assert.deepEqual(new Uint8Array(await cached.blob.arrayBuffer()), new Uint8Array(await media.blob.arrayBuffer()));
  next.clearMediaCache();
  await next.loadMedia(source, signal);
  assert.equal(fetches(), 2);
  next.settings.cacheMedia = false;
  assert.equal((await next.loadMedia(source, signal)).url, source.url);
  assert.equal(fetches(), 2);
  BdApi.Net.fetch = async () => { throw new Error("offline"); };
  next.settings.cacheMedia = true;
  assert.equal((await next.loadMedia(plugin.resolveMediaSource("https://example.com/other.mp4"), signal)).url, "https://example.com/other.mp4");
});

test("oversized local files fail before reading; oversized downloads use direct URLs", async (t) => {
  const { plugin, folder, BdApi, reads } = setup(t);
  const file = path.join(folder, "large.mp4");
  fs.writeFileSync(file, "");
  fs.truncateSync(file, 200 * 1024 * 1024 + 1);
  await assert.rejects(plugin.loadMedia(plugin.resolveMediaSource(file), new AbortController().signal));
  assert.equal(reads(), 0);
  BdApi.Net.fetch = async () => new Response("", { headers: { "content-length": String(200 * 1024 * 1024 + 1) } });
  const source = plugin.resolveMediaSource("https://example.com/large.mp4");
  assert.equal((await plugin.loadMedia(source, new AbortController().signal)).url, source.url);
});

test("downloads without Content-Length are bounded and the request is aborted", async (t) => {
  const { plugin, BdApi } = setup(t);
  let requestSignal;
  BdApi.Net.fetch = async (_url, options) => {
    requestSignal = options.signal;
    return new Response(new ReadableStream({
      start(controller) { controller.enqueue(new Uint8Array(200 * 1024 * 1024 + 1)); controller.close(); },
    }));
  };
  const caller = new AbortController();
  const source = plugin.resolveMediaSource("https://example.com/large.mp4");
  assert.equal((await plugin.loadMedia(source, caller.signal)).url, source.url);
  assert.equal(requestSignal.aborted, true);
  assert.equal(caller.signal.aborted, false);
  assert.equal(fs.existsSync(plugin.mediaCachePath("media.bin")), false);
});

test("changing source and stopping cancel pending loads and revoke owned Blob URLs", async (t) => {
  const { plugin } = setup(t);
  let finish;
  plugin.loadMedia = () => new Promise((resolve) => { finish = resolve; });
  const loading = plugin.updateMediaSource({ settings: { mediaUrl: "https://example.com/video.mp4" }, notify: false });
  const signal = plugin._loadController.signal;
  plugin.destroyRenderer();
  assert.equal(signal.aborted, true);
  finish({ key: "old", blob: new Blob(["old"]) });
  assert.equal(await loading, false);
  assert.equal(plugin._mediaNode, null);
  const url = URL.createObjectURL(new Blob(["test"]));
  plugin._mediaBlob = { key: "test", url };
  plugin.destroyRenderer();
  assert.equal(plugin._mediaBlob, null);
  await assert.rejects(fetch(url));
});

test("clearing during a download does not refill the cache", async (t) => {
  const { plugin, BdApi } = setup(t);
  let finish;
  BdApi.Net.fetch = () => new Promise((resolve) => { finish = resolve; });
  const loading = plugin.loadMedia(plugin.resolveMediaSource("https://example.com/a.mp4"), new AbortController().signal);
  plugin.clearMediaCache();
  finish(new Response(Uint8Array.from([1, 2, 3])));
  const result = await loading;
  assert.ok(result.blob);
  assert.equal(result.key, null);
  assert.equal(fs.existsSync(plugin.mediaCachePath("media.bin")), false);
});

test("missing and empty local files fail; interrupted disk writes fall back to network", async (t) => {
  const { plugin, folder, fetches } = setup(t);
  await assert.rejects(plugin.loadMedia(plugin.resolveMediaSource(path.join(folder, "missing.mp4")), new AbortController().signal));
  const empty = path.join(folder, "empty.mp4");
  fs.writeFileSync(empty, "");
  await assert.rejects(plugin.loadMedia(plugin.resolveMediaSource(empty), new AbortController().signal));
  fs.mkdirSync(plugin.mediaCachePath(""));
  fs.writeFileSync(plugin.mediaCachePath("source.json"), "null");
  fs.writeFileSync(plugin.mediaCachePath("media.bin"), "partial");
  const media = await plugin.loadMedia(plugin.resolveMediaSource("https://example.com/video.mp4"), new AbortController().signal);
  assert.ok(media.blob);
  assert.equal(fetches(), 1);
});

test("corrupt cached media retries direct playback once and ignores stale nodes", async (t) => {
  const { plugin } = setup(t);
  const node = { src: "blob:invalid" };
  plugin._mediaSource = plugin.resolveMediaSource("https://example.com/a.mp4");
  plugin._mediaNode = node;
  plugin._mediaBlob = { key: plugin._mediaSource.url, url: node.src };
  assert.equal(plugin.retryUncached({}), false);
  assert.equal(plugin.retryUncached(node), true);
  assert.equal(node.src, "https://example.com/a.mp4");
  assert.equal(plugin._mediaBlob, null);
  assert.equal(plugin.retryUncached(node), false);
});


function startupSetup(t, hidden = false) {
  let nextTimer = 0;
  const timers = new Map();
  const listeners = new Map();
  const document = {
    body: {},
    hidden,
    documentElement: { lang: "en" },
    getElementById() { return null; },
    addEventListener(name, callback) { listeners.set(name, callback); },
    removeEventListener(name, callback) { if (listeners.get(name) === callback) listeners.delete(name); },
  };
  const { plugin } = setup(t, {
    document,
    setTimeout(callback) { const id = ++nextTimer; timers.set(id, callback); return id; },
    clearTimeout(id) { timers.delete(id); },
  });
  return {
    plugin, document, timers, listeners,
    runNext() { const entry = timers.entries().next().value; if (!entry) return false; timers.delete(entry[0]); entry[1](); return true; },
  };
}

test("startup waits for body and lets stop cancel the pending DOM-ready launch", (t) => {
  const state = startupSetup(t);
  state.document.body = null;
  let loads = 0;
  state.plugin.updateMediaSource = () => { loads++; };
  state.plugin.start();
  assert.equal(state.timers.size, 0);
  assert.ok(state.listeners.has("DOMContentLoaded"));
  state.plugin.stop();
  state.document.body = {};
  state.listeners.get("DOMContentLoaded")?.();
  assert.equal(state.timers.size, 0);
  assert.equal(loads, 0);
});

test("explicit media updates supersede the queued startup render", async (t) => {
  const state = startupSetup(t);
  let loads = 0;
  const update = state.plugin.updateMediaSource.bind(state.plugin);
  state.plugin.updateMediaSource = (options) => { loads++; return update(options); };
  state.plugin.start();
  await state.plugin.updateMediaSource();
  state.runNext();
  assert.equal(loads, 1);
  state.plugin.stop();
});

test("startup launches once after the body becomes available", (t) => {
  const state = startupSetup(t);
  state.document.body = null;
  let loads = 0;
  state.plugin.updateMediaSource = () => { loads++; };
  state.plugin.start();
  state.document.body = {};
  state.listeners.get("DOMContentLoaded")();
  assert.equal(loads, 0);
  state.runNext();
  assert.equal(loads, 1);
  state.plugin.stop();
});

test("startup defer is cancellable and restart launches exactly once", (t) => {
  const state = startupSetup(t);
  let loads = 0;
  state.plugin.updateMediaSource = () => { loads++; };
  state.plugin.start();
  state.plugin.start();
  assert.equal(state.timers.size, 1);
  state.plugin.stop();
  state.plugin.start();
  assert.equal(state.timers.size, 1);
  state.runNext();
  assert.equal(loads, 1);
});

test("startup rejection is contained and does not clean up a newer renderer", async (t) => {
  const state = startupSetup(t);
  let rejectLoad;
  state.plugin.updateMediaSource = () => new Promise((_resolve, reject) => { rejectLoad = reject; });
  const newer = { tagName: "VIDEO", pause() {}, removeAttribute() {}, load() {}, remove() {} };
  state.plugin.start();
  state.runNext();
  state.plugin._renderGeneration++;
  state.plugin._mediaNode = newer;
  rejectLoad(new Error("render failed"));
  await Promise.resolve();
  await Promise.resolve();
  assert.equal(state.plugin._mediaNode, newer);
  state.plugin.stop();
});

test("hidden startup does not autoplay before visibility is restored", (t) => {
  const state = startupSetup(t, true);
  const video = {
    autoplay: true, paused: true, tagName: "VIDEO", style: {},
    setAttribute() {}, removeAttribute() {}, addEventListener() {}, pause() {},
  };
  state.document.createElement = () => video;
  const node = state.plugin.createVideoRenderer("mock.mp4", state.plugin.sanitizeSettings({ youtubeAutoplay: true, youtubeLoop: true, youtubeMuted: true }));
  assert.equal(node.autoplay, false);
  state.plugin._mediaNode = node;
  state.plugin.shouldReduceMotion = () => false;
  let resumes = 0;
  state.plugin.resumeVideo = () => { resumes++; };
  state.plugin.applyVisibilityState();
  assert.equal(resumes, 0);
  state.document.hidden = false;
  state.plugin.applyVisibilityState();
  assert.equal(resumes, 1);
  state.plugin.stop();
});

function recoverySetup(t, options = {}) {
  let nextTimer = 0;
  let video;
  const timers = new Map();
  const { plugin } = setup(t, {
    setTimeout: (callback) => {
      const id = ++nextTimer;
      timers.set(id, callback);
      return id;
    },
    clearTimeout: (id) => timers.delete(id),
    document: { documentElement: { lang: "en" }, getElementById() { return null; }, addEventListener() {}, removeEventListener() {}, createElement() { return video; } },
    window: options.window,
  });
  const listeners = new Map();
  video = {
    tagName: "VIDEO",
    currentTime: 12,
    paused: false,
    ended: false,
    autoplay: options.autoplay ?? true,
    muted: true,
    loop: true,
    volume: 0.4,
    playbackRate: 1.25,
    style: {},
    duration: 30,
    loadCount: 0,
    playCount: 0,
    addEventListener(name, callback, listenerOptions = {}) {
      if (!listeners.has(name)) listeners.set(name, new Set());
      const entry = { callback, once: !!listenerOptions.once };
      listeners.get(name).add(entry);
    },
    removeEventListener(name, callback) {
      for (const entry of listeners.get(name) || []) {
        if (entry.callback === callback) listeners.get(name).delete(entry);
      }
    },
    dispatch(name) {
      for (const entry of Array.from(listeners.get(name) || [])) {
        entry.callback({ type: name, currentTarget: this });
        if (entry.once) listeners.get(name).delete(entry);
      }
    },
    active(name) { return (listeners.get(name) || new Set()).size; },
    load() { this.loadCount++; },
    removeAttribute() {},
    setAttribute() {},
    pause() { this.paused = true; },
  };
  video.load = function() { this.loadCount++; if (options.resetOnLoad) this.currentTime = 0; };
  plugin._started = true;
  plugin._mediaNode = video;
  plugin.createVideoRenderer("mock.mp4", { youtubeAutoplay: video.autoplay, youtubeLoop: video.loop, youtubeMuted: video.muted });
  plugin.shouldReduceMotion = () => false;
  plugin.resumeVideo = async (node) => { node.playCount++; return true; };
  plugin.setStatus = () => {};
  plugin.toast = () => {};
  return {
    plugin, video, timers,
    runNext() {
      const entry = timers.entries().next().value;
      if (!entry) return false;
      timers.delete(entry[0]);
      entry[1]();
      return true;
    },
  };
}

test("playback recovery ignores progress and remains bounded across playing events", (t) => {
  const progressing = recoverySetup(t);
  progressing.plugin.scheduleVideoRecovery(progressing.video);
  progressing.video.currentTime += 1;
  progressing.runNext();
  assert.equal(progressing.video.loadCount, 0);

  const looping = recoverySetup(t);
  looping.video.duration = 10;
  looping.video.loop = true;
  looping.video.currentTime = 9.8;
  looping.plugin.scheduleVideoRecovery(looping.video);
  looping.video.currentTime = 0.2;
  looping.runNext();
  assert.equal(looping.video.loadCount, 0);

  const upgraded = recoverySetup(t);
  upgraded.plugin.scheduleVideoRecovery(upgraded.video);
  upgraded.video.paused = true;
  upgraded.plugin.scheduleVideoRecovery(upgraded.video, true);
  upgraded.runNext();
  assert.equal(upgraded.video.loadCount, 1);

  const recovering = recoverySetup(t);
  for (let i = 0; i < 4; i++) {
    recovering.plugin.recoverVideo(recovering.video);
    recovering.video.dispatch("playing");
  }
  assert.equal(recovering.video.loadCount, 3);
  assert.equal(recovering.plugin._recoveryAttempts, 3);
});

function startupWatchdogSetup(t) {
  let nextTimer = 0;
  let video;
  const timers = new Map();
  const listeners = new Map();
  const document = {
    hidden: false,
    documentElement: { lang: "en" },
    getElementById() { return null; },
    createElement() { return video; },
    addEventListener() {},
    removeEventListener() {},
  };
  const { plugin } = setup(t, {
    document,
    setTimeout(callback) { const id = ++nextTimer; timers.set(id, callback); return id; },
    clearTimeout(id) { timers.delete(id); },
  });
  video = {
    tagName: "VIDEO",
    currentTime: 0,
    paused: false,
    ended: false,
    autoplay: false,
    muted: true,
    loop: true,
    style: {},
    duration: 30,
    loadCount: 0,
    addEventListener(name, callback, options = {}) {
      if (!listeners.has(name)) listeners.set(name, new Set());
      listeners.get(name).add({ callback, once: !!options.once });
    },
    removeEventListener(name, callback) {
      for (const entry of listeners.get(name) || []) {
        if (entry.callback === callback) listeners.get(name).delete(entry);
      }
    },
    dispatch(name) {
      for (const entry of Array.from(listeners.get(name) || [])) {
        entry.callback({ type: name, currentTarget: this });
        if (entry.once) listeners.get(name).delete(entry);
      }
    },
    active(name) { return (listeners.get(name) || new Set()).size; },
    load() { this.loadCount++; },
    pause() { this.paused = true; },
    removeAttribute() {},
    setAttribute() {},
    play() { return new Promise(() => {}); },
  };
  plugin.settings = plugin.sanitizeSettings({
    ...plugin.settings,
    mediaUrl: "https://example.com/startup.mp4",
    youtubeAutoplay: true,
    pauseWhenHidden: true,
    autoRecoverPlayback: true,
    stallThresholdSeconds: 5,
    cacheMedia: false,
  });
  plugin.loadMedia = async () => ({ url: "mock.mp4" });
  plugin.createMediaContainer = () => ({ appendChild() {} });
  plugin.applyVisualSettings = () => {};
  plugin.applyReducedMotion = () => {};
  plugin.syncNodeVisibility = () => {};
  plugin._reassertNoControls = () => {};
  plugin.shouldReduceMotion = () => false;
  plugin.resumeVideo = (node) => plugin.playVideo(node).then(() => true);
  plugin.setStatus = () => {};
  plugin.toast = () => {};
  plugin.log = () => {};
  plugin._started = true;
  return {
    plugin, video, timers,
    async render() { await plugin.updateMediaSource(); },
    runNext() {
      const entry = timers.entries().next().value;
      if (!entry) return false;
      timers.delete(entry[0]);
      entry[1]();
      return true;
    },
  };
}

test("startup watchdog survives loadeddata without playing and clears on playback progress", async (t) => {
  const stalled = startupWatchdogSetup(t);
  await stalled.render();
  assert.equal(stalled.plugin._playbackWatchdogNode, stalled.video);
  stalled.video.dispatch("loadeddata");
  assert.notEqual(stalled.plugin._recoveryTimer, null);
  assert.equal(stalled.runNext(), true);
  assert.equal(stalled.video.loadCount, 1);

  const playing = startupWatchdogSetup(t);
  await playing.render();
  playing.video.dispatch("loadeddata");
  assert.notEqual(playing.plugin._recoveryTimer, null);
  playing.video.dispatch("playing");
  assert.equal(playing.plugin._recoveryTimer, null);
  assert.equal(playing.plugin._playbackWatchdogNode, null);

  const progressed = startupWatchdogSetup(t);
  await progressed.render();
  progressed.video.currentTime = 1;
  assert.equal(progressed.runNext(), true);
  assert.equal(progressed.video.loadCount, 0);
  assert.equal(progressed.plugin._playbackWatchdogNode, null);
});

test("playback recovery cleans metadata listeners and retries when reload emits no events", (t) => {
  const { plugin, video, runNext } = recoverySetup(t, { resetOnLoad: true });
  plugin.recoverVideo(video);
  assert.equal(video.active("loadedmetadata"), 1);
  assert.equal(runNext(), true);
  assert.equal(video.loadCount, 2);
  assert.equal(video.active("loadedmetadata"), 1);
  assert.equal(plugin._recoveryPosition, 12);
  video.dispatch("loadedmetadata");
  assert.equal(video.currentTime, 12);
  plugin.clearRecoveryTimer();
  assert.equal(video.active("loadedmetadata"), 0);

  const exhausted = recoverySetup(t);
  exhausted.plugin.recoverVideo(exhausted.video);
  exhausted.plugin.recoverVideo(exhausted.video);
  exhausted.plugin.recoverVideo(exhausted.video);
  assert.equal(exhausted.video.active("loadedmetadata"), 1);
  exhausted.runNext();
  assert.equal(exhausted.video.active("loadedmetadata"), 0);
  assert.equal(exhausted.timers.size, 0);

  const destroyed = recoverySetup(t);
  destroyed.plugin.recoverVideo(destroyed.video);
  destroyed.plugin.destroyRenderer();
  assert.equal(destroyed.plugin._recoveryPosition, null);
  assert.equal(destroyed.video.active("loadedmetadata"), 0);
});

test("playback recovery restores position and preserves media settings", async (t) => {
  const { plugin, video } = recoverySetup(t);
  plugin.recoverVideo(video);
  video.currentTime = 0;
  video.dispatch("loadedmetadata");
  await Promise.resolve();
  assert.equal(video.currentTime, 12);
  assert.equal(video.playCount, 1);
  assert.deepEqual([video.autoplay, video.muted, video.loop, video.volume, video.playbackRate], [true, true, true, 0.4, 1.25]);
});

test("playback recovery does not restart ended, disabled, hidden, or stale media", (t) => {
  for (const options of [{ autoplay: false }, { ended: true }]) {
    const { plugin, video, timers } = recoverySetup(t, options);
    if (options.ended) video.ended = true;
    plugin.scheduleVideoRecovery(video);
    plugin.recoverVideo(video);
    assert.equal(timers.size, 0);
    assert.equal(video.loadCount, 0);
  }
  const hidden = recoverySetup(t);
  hidden.plugin._visibilityHidden = true;
  hidden.plugin.scheduleVideoRecovery(hidden.video);
  assert.equal(hidden.timers.size, 0);
  const stale = recoverySetup(t);
  stale.plugin._mediaNode = {};
  stale.plugin.recoverVideo(stale.video);
  assert.equal(stale.video.loadCount, 0);
});

test("system resume schedules a bounded check and disposes its native listener", (t) => {
  let onResume;
  let disposed = 0;
  const window = {
    addEventListener() {},
    removeEventListener() {},
    DiscordNative: {
      powerMonitor: {
        on(event, callback) {
          assert.equal(event, "resume");
          onResume = callback;
          return () => disposed++;
        },
      },
    },
  };
  const { plugin, video, runNext } = recoverySetup(t, { window });
  plugin._started = false;
  plugin.updateMediaSource = () => {};
  plugin.start();
  onResume();
  video.currentTime += 1;
  runNext();
  assert.equal(video.loadCount, 0);
  onResume();
  runNext();
  assert.equal(video.loadCount, 1);
  plugin.stop();
  assert.equal(disposed, 1);
});

test("async cache writes atomically without leaving temp files and wrapper isolates layout", async (t) => {
  const { plugin } = setup(t);
  const source = plugin.resolveMediaSource("https://example.com/atomic.mp4");
  const media = await plugin.loadMedia(source, new AbortController().signal);
  assert.ok(media.blob);
  assert.equal(fs.existsSync(plugin.mediaCachePath("media.bin")), true);
  assert.equal(fs.existsSync(plugin.mediaCachePath("source.json")), true);
  assert.equal(fs.existsSync(plugin.mediaCachePath("media.bin.tmp")), false);
  assert.equal(fs.existsSync(plugin.mediaCachePath("source.json.tmp")), false);
  const css = plugin.buildCss();
  assert.ok(css.includes("contain:strict;isolation:isolate;"));
});

test("playback recovery applies progressive backoff capped at 30 seconds", (t) => {
  const delays = [];
  let nextTimer = 0;
  const timers = new Map();
  let video;
  const { plugin } = setup(t, {
    setTimeout(callback, delay) {
      const id = ++nextTimer;
      timers.set(id, callback);
      delays.push(delay);
      return id;
    },
    clearTimeout(id) { timers.delete(id); },
    document: { documentElement: { lang: "en" }, getElementById() { return null; }, addEventListener() {}, removeEventListener() {}, createElement() { return video; } },
  });
  video = {
    tagName: "VIDEO", currentTime: 5, paused: false, ended: false, autoplay: true, muted: true, loop: true,
    style: {}, duration: 30, load() {}, pause() {}, addEventListener() {}, removeEventListener() {}, setAttribute() {}, removeAttribute() {},
  };
  plugin._started = true;
  plugin._mediaNode = video;
  plugin.settings.stallThresholdSeconds = 12;
  plugin.shouldReduceMotion = () => false;
  plugin.setStatus = () => {};
  plugin.toast = () => {};
  plugin.recoverVideo(video);
  plugin.recoverVideo(video);
  plugin.recoverVideo(video);
  assert.deepEqual(delays, [12000, 24000, 30000]);
});
