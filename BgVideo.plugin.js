/**
 * @name BgVideo
 * @author Fokiiiiiii
 * @authorLink https://github.com/Fokiiiiiii
 * @description Plays a looping video, image, or YouTube embed behind the Discord interface.
 * @version 1.3.7
 * @source https://github.com/Fokiiiiiii/BgVideo
 * @updateUrl https://raw.githubusercontent.com/Fokiiiiiii/BgVideo/main/BgVideo.plugin.js
 */

const STRINGS = {
  en: {
    mediaUrl: "Background URL or file",
    mediaUrlHint: "Media URL, YouTube link, or local file (up to 200 MiB).",
    recentSources: "Recent backgrounds",
    browse: "Browse",
    localError: "Could not read the local media file. Check the path and permissions.",
    fileTooLarge: "Local files must be 200 MiB or smaller.",
    cacheMedia: "Cache media",
    cacheMediaHint: "Save one download up to 200 MiB. Excludes YouTube.",
    clearCache: "Clear cache",
    cacheCleared: "Cache cleared. The current background keeps playing.",
    cacheError: "Could not clear the media cache.",
    transparentBackground: "Make Discord's background transparent",
    transparentBackgroundHint: "Keep cards and dialogs readable.",
    mediaUrlPlaceholder: "https://example.com/background.mp4",
    apply: "Apply",
    preview: "Preview",
    appearance: "Appearance",
    opacity: "Opacity",
    blur: "Blur",
    blurHint: "Higher values use more GPU.",
    brightness: "Brightness",
    saturate: "Saturation",
    playback: "Playback",
    autoplay: "Autoplay",
    loop: "Loop",
    muted: "Muted",
    advanced: "Advanced",
    reducedMotion: "When reduced motion is on",
    reducedMotionHint: "Follows the system's reduce motion setting.",
    pauseVideo: "Pause video, hide animated images",
    hideMedia: "Hide the background",
    ignoreMotion: "Keep playing",
    pauseWhenHidden: "Pause while Discord is hidden",
    pauseWhenHiddenHint: "Saves CPU and GPU.",
    autoRecover: "Restart stalled videos",
    autoRecoverHint: "Up to 3 restarts per minute.",
    stallThreshold: "Wait before restarting",
    stallThresholdHint: "Seconds before retrying.",
    debug: "Debug logging",
    debugHint: "Writes playback details to the console.",
    reset: "Reset settings",
    resetHint: "Restores every setting, including the background URL.",
    resetButton: "Reset",
    resetConfirm: "Reset every BgVideo setting, including the background URL?",
    cancel: "Cancel",
    statusIdle: "No background",
    statusLoading: "Loading",
    statusReady: "Showing",
    statusError: "Error",
    statusPreview: "Previewing, not saved",
    video: "Video",
    image: "Image",
    youtubeMedia: "YouTube",
    invalidUrl: "Use an http(s) media or YouTube URL, or an absolute path to a supported video or image.",
    noSource: "Enter a URL and press Apply.",
    videoError: "The video failed to load.",
    imageError: "The image failed to load.",
    recoveryFailed: "Playback stalled too many times.",
    applied: "Background applied.",
    removed: "Background removed.",
    resetDone: "Settings reset.",
  },
  ja: {
    mediaUrl: "背景のURL・ファイル",
    mediaUrlHint: "動画・画像・YouTubeのURL、またはローカルファイル（200MiBまで）。",
    recentSources: "最近使った背景",
    browse: "ファイルを選択",
    localError: "ローカルファイルを読み込めません。パスと読み取り権限を確認してください。",
    fileTooLarge: "ローカルファイルは200MiB以下にしてください。",
    cacheMedia: "メディアをキャッシュ",
    cacheMediaHint: "ネットの素材を1件保存（200MiBまで）。YouTubeは対象外。",
    clearCache: "キャッシュを削除",
    cacheCleared: "キャッシュを削除しました。表示中の背景は再生を続けます。",
    cacheError: "キャッシュを削除できませんでした。",
    transparentBackground: "Discordの背景を透明にする",
    transparentBackgroundHint: "カードとダイアログの背景は残します。",
    mediaUrlPlaceholder: "https://example.com/background.mp4",
    apply: "適用",
    preview: "プレビュー",
    appearance: "見た目",
    opacity: "不透明度",
    blur: "ぼかし",
    blurHint: "大きいほどGPUの負荷が増えます。",
    brightness: "明るさ",
    saturate: "彩度",
    playback: "再生",
    autoplay: "自動再生",
    loop: "ループ",
    muted: "ミュート",
    advanced: "詳細",
    reducedMotion: "「視差効果を減らす」がオンのとき",
    reducedMotionHint: "OSの「視差効果を減らす」設定に従います。",
    pauseVideo: "動画を止め、動く画像は隠す",
    hideMedia: "背景を隠す",
    ignoreMotion: "そのまま再生",
    pauseWhenHidden: "Discordが見えていないときは止める",
    pauseWhenHiddenHint: "CPU・GPUの使用を抑えます。",
    autoRecover: "止まった動画を再開する",
    autoRecoverHint: "1分に3回まで再開します。",
    stallThreshold: "再開までの待ち時間",
    stallThresholdHint: "再開までの秒数。",
    debug: "デバッグログ",
    debugHint: "再生の詳細をコンソールに出力します。",
    reset: "設定をリセット",
    resetHint: "背景のURLを含むすべての設定を初期状態に戻します。",
    resetButton: "リセット",
    resetConfirm: "背景のURLを含むすべての設定を初期状態に戻しますか？",
    cancel: "キャンセル",
    statusIdle: "背景なし",
    statusLoading: "読み込み中",
    statusReady: "表示中",
    statusError: "エラー",
    statusPreview: "プレビュー中（未保存）",
    video: "動画",
    image: "画像",
    youtubeMedia: "YouTube",
    invalidUrl: "動画・画像・YouTubeのhttp(s)リンク、または対応する動画・画像ファイルの絶対パスを入力してください。",
    noSource: "URLを入力して「適用」を押してください。",
    videoError: "動画を読み込めませんでした。",
    imageError: "画像を読み込めませんでした。",
    recoveryFailed: "再生が何度も止まったため、再開をやめました。",
    applied: "背景を適用しました。",
    removed: "背景を外しました。",
    resetDone: "設定をリセットしました。",
  },
};

const MEDIA_TYPES = {
  mp4: "video/mp4", webm: "video/webm", ogv: "video/ogg", ogg: "video/ogg",
  png: "image/png", jpg: "image/jpeg", jpeg: "image/jpeg", gif: "image/gif",
  webp: "image/webp", avif: "image/avif", bmp: "image/bmp",
};
const MAX_MEDIA_BYTES = 200 * 1024 * 1024;

module.exports = class BgVideo {
  constructor() {
    this.PLUGIN_NAME = "BgVideo";
    this.PANEL_STYLE_ID = this.PLUGIN_NAME + "-panel";

    this.defaults = {
      mediaUrl: "",
      objectFit: "cover",
      objectPosition: "center",
      opacity: 0.3,
      blur: 1.2,
      saturate: 1.08,
      brightness: 0.88,
      youtubeAutoplay: true,
      youtubeMuted: true,
      youtubeLoop: true,
      reducedMotionBehavior: "pauseVideo",
      autoRecoverPlayback: true,
      stallThresholdSeconds: 5,
      pauseWhenHidden: true,
      cacheMedia: true,
      transparentBackground: true,
      recentSources: [],
      debug: false,
    };

    this.settings = this.loadSettings();

    this._mediaNode = null;
    this._mediaSource = null;
    this._mediaBlob = null;
    this._loadController = null;
    this._renderGeneration = 0;
    this._startupToken = null;
    this._startupTimer = null;
    this._startupReadyHandler = null;
    this._cacheRevision = 0;
    this._renderSettings = null;
    this._cssText = "";
    this._panelCssMounted = false;
    this._toastCooldowns = new Set();
    this._persistTimer = null;
    this._recoveryTimer = null;
    this._playbackWatchdogNode = null;
    this._recoveryTimerForce = false;
    this._recoveryAttempts = 0;
    this._recoveryWindowStartedAt = 0;
    this._recoveryPosition = null;
    this._recoveryRestoreVideo = null;
    this._recoveryRestoreHandler = null;
    this._recoveryReloading = false;
    this._systemResumeDisposer = null;
    this._pausedForVisibility = false;
    this._motionHidden = false;
    this._visibilityHidden = false;
    this._visibilityNode = null;
    this._pausedForReducedMotion = false;
    this._status = { type: "idle", detail: "" };
    this._statusListeners = new Set();
    this._started = false;
    this._motionQuery = null;
    this._onMotionChange = null;

    this._onVisibilityOrFocus = this._onVisibilityOrFocus.bind(this);
    this._onSystemResume = this.onSystemResume.bind(this);
    this.SourceEditor = () => this.renderSourceEditor();
  }

  getLang() {
    const locale = (typeof document !== "undefined" && document.documentElement?.lang)
      || (typeof navigator !== "undefined" && navigator.language)
      || "en";
    return String(locale).toLowerCase().startsWith("ja") ? "ja" : "en";
  }

  t(key) {
    const dict = STRINGS[this.getLang()] || STRINGS.en;
    return dict[key] || STRINGS.en[key] || key;
  }

  loadSettings() {
    const saved = BdApi.Data.load(this.PLUGIN_NAME, "settings");
    const settings = this.sanitizeSettings(this.migrateSettings(saved));
    if (JSON.stringify(saved) !== JSON.stringify(settings)) {
      BdApi.Data.save(this.PLUGIN_NAME, "settings", settings);
    }
    return settings;
  }

  migrateSettings(saved) {
    const next = saved && typeof saved === "object" ? { ...saved } : {};
    if (next.url && !next.mediaUrl) next.mediaUrl = next.url;
    if (next.respectReducedMotion !== undefined && next.reducedMotionBehavior === undefined) {
      next.reducedMotionBehavior = next.respectReducedMotion ? "pauseVideo" : "ignore";
    }
    if (next.recentSources === undefined) next.recentSources = next.mediaUrl ? [next.mediaUrl] : [];
    return next;
  }

  sanitizeSettings(input) {
    const source = input && typeof input === "object" ? input : {};
    const defaults = this.defaults;
    const value = (key) => (Object.prototype.hasOwnProperty.call(source, key) ? source[key] : defaults[key]);
    const clamp = (key, min, max) => {
      const number = Number(value(key));
      return Number.isFinite(number) ? Math.max(min, Math.min(max, number)) : defaults[key];
    };
    const boolean = (key) => (typeof value(key) === "boolean" ? value(key) : defaults[key]);
    const oneOf = (key, allowed) => (allowed.includes(value(key)) ? value(key) : defaults[key]);

    return {
      mediaUrl: this.normalizeMediaUrl(value("mediaUrl")),
      objectFit: oneOf("objectFit", ["cover", "contain", "fill"]),
      objectPosition: oneOf("objectPosition", ["center", "top", "bottom"]),
      opacity: clamp("opacity", 0, 1),
      blur: clamp("blur", 0, 20),
      saturate: clamp("saturate", 0, 3),
      brightness: clamp("brightness", 0, 2),
      youtubeAutoplay: boolean("youtubeAutoplay"),
      youtubeMuted: boolean("youtubeMuted"),
      youtubeLoop: boolean("youtubeLoop"),
      reducedMotionBehavior: oneOf("reducedMotionBehavior", ["pauseVideo", "hideMedia", "ignore"]),
      autoRecoverPlayback: boolean("autoRecoverPlayback"),
      stallThresholdSeconds: clamp("stallThresholdSeconds", 1, 30),
      pauseWhenHidden: boolean("pauseWhenHidden"),
      cacheMedia: boolean("cacheMedia"),
      transparentBackground: boolean("transparentBackground"),
      recentSources: Array.isArray(value("recentSources"))
        ? [...new Set(value("recentSources").filter((url) => typeof url === "string").map((url) => this.normalizeMediaUrl(url)).filter((url) => this.resolveMediaSource(url)))].slice(0, 5)
        : [],
      debug: boolean("debug"),
    };
  }

  saveSettings(next) {
    if (!next || typeof next !== "object") return false;
    const candidate = this.sanitizeSettings({ ...this.settings, ...next });
    const changed = JSON.stringify(candidate) !== JSON.stringify(this.settings);
    if (!changed) return false;
    this.settings = candidate;
    this._renderSettings = null;
    this.persistSettings();
    this.applyPlaybackSettings();
    this.applyReducedMotion();
    this.applyVisibilityState();
    return true;
  }

  rememberSource(url) {
    if (!this.resolveMediaSource(url)) return;
    this.settings = this.sanitizeSettings({ ...this.settings, recentSources: [url, ...this.settings.recentSources] });
    this.persistSettings();
  }

  log(...args) {
    if (!this.settings.debug) return;
    console.log("[" + this.PLUGIN_NAME + "]", ...args);
  }

  toast(message, type = "info") {
    if (this._toastCooldowns.has(message)) return;
    this._toastCooldowns.add(message);
    setTimeout(() => this._toastCooldowns.delete(message), 3000);
    BdApi.UI.showToast(this.PLUGIN_NAME + ": " + message, { type });
  }

  setStatus(type, detail = "") {
    this._status = { type, detail };
    for (const listener of Array.from(this._statusListeners)) listener();
  }

  statusText(status) {
    const labels = { idle: "statusIdle", loading: "statusLoading", ready: "statusReady", error: "statusError", preview: "statusPreview" };
    const label = this.t(labels[status.type] || "statusIdle");
    return status.detail ? label + " · " + status.detail : label;
  }

  useStatus() {
    const React = BdApi.React;
    const [status, setStatusState] = React.useState(this._status);
    React.useEffect(() => {
      const listener = () => setStatusState(this._status);
      this._statusListeners.add(listener);
      listener();
      return () => {
        this._statusListeners.delete(listener);
      };
    }, []);
    return status;
  }

  parseHttpUrl(input) {
    if (typeof input !== "string") return null;
    try {
      const url = new URL(input.trim());
      if (!["http:", "https:"].includes(url.protocol)) return null;
      if (url.username || url.password) return null;
      return url;
    } catch {
      return null;
    }
  }

  isYouTubeHost(hostname) {
    const host = String(hostname || "").toLowerCase().replace(/^www\./, "");
    return [
      "youtube.com",
      "m.youtube.com",
      "music.youtube.com",
      "youtu.be",
      "youtube-nocookie.com",
    ].includes(host);
  }

  normalizeMediaUrl(input) {
    return typeof input === "string" ? input.trim() : "";
  }

  normalizeYouTubeId(value) {
    return typeof value === "string" && /^[A-Za-z0-9_-]{11}$/.test(value) ? value : null;
  }

  parseYouTubeVideoId(url) {
    if (!url || !this.isYouTubeHost(url.hostname)) return null;

    let candidate = url.searchParams.get("v");
    if (!candidate && url.hostname.replace(/^www\./, "") === "youtu.be") {
      candidate = url.pathname.split("/").filter(Boolean)[0];
    }
    if (!candidate) {
      const match = url.pathname.match(/^\/(?:embed|v|shorts|live)\/([^/]+)/i);
      candidate = match ? match[1] : null;
    }
    return this.normalizeYouTubeId(candidate);
  }

  parseYouTubePlaylistId(url) {
    if (!url || !this.isYouTubeHost(url.hostname)) return null;
    const playlistId = url.searchParams.get("list");
    return playlistId && /^[A-Za-z0-9_-]+$/.test(playlistId) ? playlistId : null;
  }

  getMediaExtension(url) {
    const match = url?.pathname?.match(/\.([a-z0-9]+)$/i);
    return match ? match[1].toLowerCase() : "";
  }

  resolveMediaSource(input) {
    const url = this.normalizeMediaUrl(input);
    if (!url) return null;

    let localPath = url;
    if (/^file:/i.test(url)) {
      try {
        const file = new URL(url);
        if (file.protocol !== "file:" || (file.hostname && file.hostname !== "localhost") || file.search || file.hash) return null;
        localPath = decodeURIComponent(file.pathname);
        if (require("path").sep === "\\") localPath = localPath.replace(/^\/([A-Za-z]:)/, "$1").replace(/\//g, "\\");
      } catch { return null; }
    }
    if (require("path").isAbsolute(localPath)) {
      const extension = require("path").extname(localPath).slice(1).toLowerCase();
      const mime = MEDIA_TYPES[extension];
      return typeof mime === "string" ? { type: mime.split("/")[0], url, path: localPath, mime } : null;
    }

    const parsed = this.parseHttpUrl(url);
    if (!parsed) return null;

    const videoId = this.parseYouTubeVideoId(parsed);
    const playlistId = this.parseYouTubePlaylistId(parsed);
    if (this.isYouTubeHost(parsed.hostname) && (videoId || playlistId)) {
      return { type: "youtube", url, videoId, playlistId };
    }
    const extension = this.getMediaExtension(parsed);
    const mime = MEDIA_TYPES[extension];
    if (typeof mime === "string") return { type: mime.split("/")[0], url, mime };
    return null;
  }

  mediaCachePath(name) {
    return require("path").join(BdApi.Plugins.folder, "BgVideo-cache", name);
  }

  releaseMediaBlob() {
    if (this._mediaBlob) URL.revokeObjectURL(this._mediaBlob.url);
    this._mediaBlob = null;
  }

  clearMediaCache() {
    this._cacheRevision++;
    const fs = require("fs");
    for (const name of ["source.json", "media.bin", "source.json.tmp", "media.bin.tmp"]) {
      const file = this.mediaCachePath(name);
      if (fs.existsSync(file)) fs.unlinkSync(file);
    }
    // Keep the active URL alive until its renderer is removed, but do not reuse it.
    if (this._mediaBlob) this._mediaBlob.key = null;
  }

  async loadMedia(source, signal) {
    const fs = require("fs");
    const fsp = fs.promises;
    const statFile = (file) => (fsp ? fsp.stat(file) : fs.statSync(file));
    // BetterDiscord's fs defaults to UTF-8; null preserves the binary bytes.
    const readFileBin = (file) => (fsp ? fsp.readFile(file, null) : fs.readFileSync(file, null));
    const readFileText = (file) => (fsp ? fsp.readFile(file, "utf8") : fs.readFileSync(file, "utf8"));
    const unlinkQuietly = async (file) => {
      try {
        if (fsp) await fsp.unlink(file);
        else if (fs.existsSync(file)) fs.unlinkSync(file);
      } catch {}
    };
    const cacheRevision = this._cacheRevision;

    if (source.path) {
      const stat = await statFile(source.path);
      if (signal.aborted) return { url: source.url };
      if (!stat.isFile() || !stat.size) throw new Error(this.t("localError"));
      if (stat.size > MAX_MEDIA_BYTES) throw new Error(this.t("fileTooLarge"));
      const key = source.path + ":" + stat.size + ":" + stat.mtimeMs;
      if (this.settings.cacheMedia && this._mediaBlob?.key === key) return this._mediaBlob;
      this.releaseMediaBlob();
      const bytes = await readFileBin(source.path);
      if (signal.aborted) return { url: source.url };
      if (!ArrayBuffer.isView(bytes) || bytes.byteLength !== stat.size) throw new Error(this.t("localError"));
      return { key, blob: new Blob([bytes], { type: source.mime }) };
    }

    if (this.settings.cacheMedia && this._mediaBlob?.key === source.url) return this._mediaBlob;
    this.releaseMediaBlob();
    if (!this.settings.cacheMedia) return { url: source.url };

    const sourcePath = this.mediaCachePath("source.json");
    const mediaPath = this.mediaCachePath("media.bin");
    if (fs.existsSync(sourcePath) && fs.existsSync(mediaPath)) {
      try {
        const metadata = JSON.parse(await readFileText(sourcePath));
        const stat = await statFile(mediaPath);
        if (signal.aborted) return { url: source.url };
        if (metadata && metadata.url === source.url && stat.size === metadata.size && stat.size > 0 && stat.size <= MAX_MEDIA_BYTES) {
          const bytes = await readFileBin(mediaPath);
          if (signal.aborted) return { url: source.url };
          if (ArrayBuffer.isView(bytes) && bytes.byteLength === stat.size) {
            return { key: source.url, blob: new Blob([bytes], { type: source.mime }) };
          }
        }
      } catch (error) { this.log("No usable disk cache", error); }
    }

    const download = new AbortController();
    const abortDownload = () => download.abort();
    signal.addEventListener("abort", abortDownload, { once: true });
    if (signal.aborted) download.abort();
    try {
      const response = await BdApi.Net.fetch(source.url, { signal: download.signal, timeout: 30000 });
      if (!response.ok) throw new Error("HTTP " + response.status);
      if (Number(response.headers.get("content-length")) > MAX_MEDIA_BYTES || /^text\//i.test(response.headers.get("content-type") || "")) {
        download.abort();
        await response.body?.cancel();
        return { url: source.url };
      }
      const reader = response.body.getReader();
      const chunks = [];
      let size = 0;
      try {
        while (true) {
          const { done, value } = await reader.read();
          if (done) break;
          size += value.byteLength;
          if (signal.aborted || size > MAX_MEDIA_BYTES) {
            download.abort();
            await reader.cancel();
            return { url: source.url };
          }
          chunks.push(value);
        }
      } finally { reader.releaseLock(); }
      if (signal.aborted || !size) return { url: source.url };
      const blob = new Blob(chunks, { type: source.mime });
      if (!this.settings.cacheMedia || cacheRevision !== this._cacheRevision) return { key: null, blob };
      const tmpMedia = this.mediaCachePath("media.bin.tmp");
      const tmpSource = this.mediaCachePath("source.json.tmp");
      try {
        if (fsp) {
          await fsp.mkdir(this.mediaCachePath(""), { recursive: true });
          const handle = await fsp.open(tmpMedia, "w");
          try {
            for (const chunk of chunks) {
              if (signal.aborted || cacheRevision !== this._cacheRevision) break;
              await handle.write(chunk);
            }
          } finally {
            await handle.close();
          }
          if (signal.aborted || !this.settings.cacheMedia || cacheRevision !== this._cacheRevision) {
            await unlinkQuietly(tmpMedia);
            return signal.aborted ? { url: source.url } : { key: null, blob };
          }
          await fsp.writeFile(tmpSource, JSON.stringify({ url: source.url, size }));
          await fsp.rename(tmpMedia, this.mediaCachePath("media.bin"));
          await fsp.rename(tmpSource, this.mediaCachePath("source.json"));
        } else {
          const bytes = new Uint8Array(await blob.arrayBuffer());
          if (signal.aborted) return { url: source.url };
          fs.mkdirSync(this.mediaCachePath(""), { recursive: true });
          fs.writeFileSync(this.mediaCachePath("source.json"), "null");
          fs.writeFileSync(this.mediaCachePath("media.bin"), bytes);
          fs.writeFileSync(this.mediaCachePath("source.json"), JSON.stringify({ url: source.url, size }));
        }
      } catch (error) {
        await unlinkQuietly(tmpMedia);
        await unlinkQuietly(tmpSource);
        this.log("Could not save disk cache", error);
      }
      return { key: source.url, blob };
    } catch (error) {
      this.log("Cache download failed; using direct media URL", error);
      return { url: source.url };
    } finally {
      signal.removeEventListener("abort", abortDownload);
      download.abort();
    }
  }

  validateMediaUrl(input) {
    return !!this.resolveMediaSource(input);
  }

  attachReducedMotionHandler() {
    if (this._motionQuery || typeof window.matchMedia !== "function") return;
    try {
      this._motionQuery = window.matchMedia("(prefers-reduced-motion: reduce)");
      this._onMotionChange = () => this.applyReducedMotion();
      if (this._motionQuery.addEventListener) {
        this._motionQuery.addEventListener("change", this._onMotionChange);
      } else if (this._motionQuery.addListener) {
        this._motionQuery.addListener(this._onMotionChange);
      }
    } catch (error) {
      this.log("Reduced motion listener failed", error);
    }
  }

  detachReducedMotionHandler() {
    if (!this._motionQuery || !this._onMotionChange) return;
    try {
      if (this._motionQuery.removeEventListener) {
        this._motionQuery.removeEventListener("change", this._onMotionChange);
      } else if (this._motionQuery.removeListener) {
        this._motionQuery.removeListener(this._onMotionChange);
      }
    } catch (error) {
      this.log("Reduced motion listener cleanup failed", error);
    }
    this._motionQuery = null;
    this._onMotionChange = null;
  }

  shouldReduceMotion() {
    if (this.settings.reducedMotionBehavior === "ignore") return false;
    return !!this._motionQuery?.matches;
  }

  syncNodeVisibility() {
    if (!this._mediaNode) return;
    this._mediaNode.style.display = this._motionHidden ? "none" : "";
  }

  applyReducedMotion() {
    const node = this._mediaNode;
    if (!node) return;

    const reduced = this.shouldReduceMotion();
    const behavior = this.settings.reducedMotionBehavior;
    this._motionHidden = false;

    if (reduced && behavior !== "ignore") {
      if (behavior === "hideMedia" || node.tagName !== "VIDEO") {
        this._motionHidden = true;
      }
      if (node.tagName === "VIDEO") {
        this._pausedForReducedMotion = !node.paused || node.autoplay;
        try { node.pause(); } catch {}
      }
    } else if (
      !reduced &&
      !this._visibilityHidden &&
      (this._pausedForReducedMotion || this._pausedForVisibility) &&
      node.tagName === "VIDEO" &&
      this.settings.youtubeAutoplay
    ) {
      this.resumeVideo(node);
    }
    this.syncNodeVisibility();
  }

  applyVisibilityState() {
    const settings = this._renderSettings || this.settings;
    const hidden = !!document.hidden && settings.pauseWhenHidden;
    const node = this._mediaNode;
    const wasHidden = this._visibilityHidden;
    const nodeChanged = node !== this._visibilityNode;
    this._visibilityHidden = hidden;
    this._visibilityNode = node;
    if (node?.tagName === "VIDEO") {
      if (hidden) {
        if (nodeChanged || !wasHidden) {
          this._pausedForVisibility = !!settings.youtubeAutoplay;
        }
        this.clearRecoveryTimer();
        node.autoplay = false;
        try { node.pause(); } catch {}
      } else {
        node.autoplay = !!settings.youtubeAutoplay;
        if (this._pausedForVisibility || this._pausedForReducedMotion) {
          if (!this.shouldReduceMotion() && settings.youtubeAutoplay) {
            if (settings.autoRecoverPlayback) {
              this._playbackWatchdogNode = node;
              this.scheduleVideoRecovery(node, true);
            }
            this.resumeVideo(node);
          }
        }
      }
    }
    this.syncNodeVisibility();
  }

  playVideo(node) {
    if (!node || node.tagName !== "VIDEO") return Promise.resolve(false);
    try {
      const result = node.play();
      if (typeof result?.then === "function") {
        return result.then(
          () => true,
          (error) => {
            this.log("Video play was blocked", error);
            return false;
          },
        );
      }
      return Promise.resolve(true);
    } catch (error) {
      this.log("Video play failed", error);
      return Promise.resolve(false);
    }
  }

  resumeVideo(node) {
    return this.playVideo(node).then((played) => {
      if (!played) {
        if (node === this._mediaNode && !this._visibilityHidden && !this.shouldReduceMotion()) {
          this.scheduleVideoRecovery(node, true);
        }
        return false;
      }
      if (node !== this._mediaNode) return false;
      if (!this._visibilityHidden && !this.shouldReduceMotion()) {
        this._pausedForVisibility = false;
        this._pausedForReducedMotion = false;
      }
      return true;
    });
  }

  clearRecoveryTimer() {
    if (this._recoveryTimer) clearTimeout(this._recoveryTimer);
    this._recoveryTimer = null;
    this._recoveryTimerForce = false;
    this._recoveryReloading = false;
    const video = this._recoveryRestoreVideo;
    const handler = this._recoveryRestoreHandler;
    if (video && handler) video.removeEventListener("loadedmetadata", handler);
    this._recoveryRestoreVideo = null;
    this._recoveryRestoreHandler = null;
  }

  destroyRenderer(keepBlob = false) {
    this._loadController?.abort();
    this._loadController = null;
    this.clearRecoveryTimer();
    this._recoveryAttempts = 0;
    this._recoveryWindowStartedAt = 0;
    this._recoveryPosition = null;
    this._pausedForVisibility = false;
    this._pausedForReducedMotion = false;
    this._motionHidden = false;
    this._visibilityNode = null;
    const node = this._mediaNode;
    this._mediaNode = null;
    this._mediaSource = null;
    this._playbackWatchdogNode = null;
    if (node?.tagName === "VIDEO") {
      try { node.pause(); } catch {}
      node.removeAttribute("src");
      try { node.load(); } catch {}
    }
    node?.remove?.();
    if (!keepBlob) this.releaseMediaBlob();
  }

  createMediaContainer() {
    const mount = document.body || document.documentElement;
    let wrapper = document.getElementById("bgVideo-wrapper");
    if (!wrapper) {
      wrapper = document.createElement("div");
      wrapper.id = "bgVideo-wrapper";
      wrapper.setAttribute("data-bgv-owned", "true");
    }
    if (wrapper.parentElement !== mount) mount.prepend(wrapper);
    return wrapper;
  }

  async updateMediaSource(options = {}) {
    this._renderGeneration += 1;
    const settings = this.sanitizeSettings(options.settings || this.settings);
    const sourceUrl = settings.mediaUrl;

    if (!sourceUrl) {
      this.destroyRenderer();
      BdApi.DOM.removeStyle(this.PLUGIN_NAME);
      this._cssText = "";
      this._renderSettings = settings;
      this.setStatus("idle", this.t("noSource"));
      return false;
    }

    const source = this.resolveMediaSource(sourceUrl);
    if (!source) {
      this.setStatus("error", this.t("invalidUrl"));
      if (options.notify !== false) this.toast(this.t("invalidUrl"), "error");
      return false;
    }

    this.destroyRenderer(true);
    const controller = new AbortController();
    this._loadController = controller;
    this._renderSettings = settings;
    this.setStatus("loading", this.mediaTypeLabel(source.type));
    this.applyVisualSettings(settings);
    let media;
    try {
      if (source.type === "youtube") this.releaseMediaBlob();
      else media = await this.loadMedia(source, controller.signal);
    } catch (error) {
      if (controller.signal.aborted) return false;
      const message = error.message === this.t("fileTooLarge") ? error.message : this.t("localError");
      this.setStatus("error", message);
      if (options.notify !== false) this.toast(message, "error");
      return false;
    }
    if (controller.signal.aborted) return false;
    if (media?.blob) {
      this._mediaBlob = { key: media.key, url: URL.createObjectURL(media.blob) };
      media = this._mediaBlob;
    }
    const wrapper = this.createMediaContainer();
    let node;

    if (source.type === "youtube") {
      node = this.createYouTubeRenderer(source, settings);
    } else if (source.type === "video") {
      node = this.createVideoRenderer(media.url, settings);
    } else {
      node = this.createImageRenderer(media.url);
    }

    this._mediaNode = node;
    this._mediaSource = source;
    wrapper.appendChild(node);
    this.applyVisualSettings(settings);
    this.applyPlaybackSettings();
    this.applyReducedMotion();
    this.applyVisibilityState();
    if (node.tagName === "VIDEO" && node.autoplay && !this._visibilityHidden && settings.autoRecoverPlayback) {
      this._playbackWatchdogNode = node;
      this.scheduleVideoRecovery(node, true);
    }
    this._reassertNoControls();

    if (options.preview) this.setStatus("preview", this.mediaTypeLabel(source.type));
    this.log("Loaded " + source.type + " source");
    return true;
  }

  mediaTypeLabel(type) {
    return type === "youtube" ? this.t("youtubeMedia") : type === "image" ? this.t("image") : this.t("video");
  }

  retryUncached(node) {
    if (node !== this._mediaNode || !this._mediaBlob || this._mediaSource?.path) return false;
    try { this.clearMediaCache(); } catch (error) { this.log("Could not invalidate disk cache", error); }
    node.src = this._mediaSource.url;
    this.releaseMediaBlob();
    this.setStatus("loading", this.mediaTypeLabel(this._mediaSource.type));
    return true;
  }

  createVideoRenderer(src, settings) {
    const video = document.createElement("video");
    video.id = "bgVideo-media";
    video.autoplay = !!settings.youtubeAutoplay && !(document.hidden && settings.pauseWhenHidden);
    video.loop = !!settings.youtubeLoop;
    video.muted = !!settings.youtubeMuted;
    video.playsInline = true;
    video.preload = "metadata";
    video.controls = false;
    video.removeAttribute("controls");
    video.disablePictureInPicture = true;
    video.disableRemotePlayback = true;
    video.setAttribute("controlsList", "nodownload nofullscreen noremoteplayback");
    video.tabIndex = -1;
    video.setAttribute("aria-hidden", "true");
    video.src = src;

    video.addEventListener("loadeddata", () => {
      if (video !== this._mediaNode) return;
      if (!this._recoveryReloading && this._playbackWatchdogNode !== video) {
        this.clearRecoveryTimer();
        this._recoveryPosition = null;
      }
      this.setStatus("ready", this.mediaTypeLabel("video"));
    });
    video.addEventListener("playing", () => {
      if (video !== this._mediaNode) return;
      this._playbackWatchdogNode = null;
      this.clearRecoveryTimer();
      this._recoveryPosition = null;
      this.setStatus("ready", this.mediaTypeLabel("video"));
    });
    video.addEventListener("ended", () => {
      if (video === this._mediaNode) this.clearRecoveryTimer();
    });
    video.addEventListener("pause", () => {
      if (
        video !== this._mediaNode ||
        !video.autoplay ||
        video.ended ||
        this._visibilityHidden ||
        this._pausedForVisibility ||
        this._pausedForReducedMotion ||
        this.shouldReduceMotion()
      ) return;
      this.scheduleVideoRecovery(video, true);
    });
    video.addEventListener("waiting", () => this.scheduleVideoRecovery(video));
    video.addEventListener("stalled", () => this.scheduleVideoRecovery(video));
    video.addEventListener("error", () => {
      if (video !== this._mediaNode || this.retryUncached(video)) return;
      this.setStatus("error", this.t("videoError"));
      this.scheduleVideoRecovery(video, true);
    });
    return video;
  }

  createImageRenderer(src) {
    const image = document.createElement("img");
    image.id = "bgVideo-media";
    image.src = src;
    image.decoding = "async";
    image.draggable = false;
    image.tabIndex = -1;
    image.setAttribute("aria-hidden", "true");
    image.addEventListener("load", () => {
      if (image === this._mediaNode) this.setStatus("ready", this.mediaTypeLabel("image"));
    });
    image.addEventListener("error", () => {
      if (image !== this._mediaNode || this.retryUncached(image)) return;
      this.setStatus("error", this.t("imageError"));
      this.toast(this.t("imageError"), "error");
    });
    return image;
  }

  createYouTubeRenderer(source, settings) {
    const iframe = document.createElement("iframe");
    iframe.id = "bgVideo-media";
    iframe.setAttribute("frameborder", "0");
    iframe.setAttribute("allow", "autoplay; encrypted-media");
    iframe.setAttribute("referrerpolicy", "strict-origin-when-cross-origin");
    iframe.tabIndex = -1;
    iframe.setAttribute("aria-hidden", "true");
    iframe.style.pointerEvents = "none";

    const params = new URLSearchParams();
    params.set("autoplay", settings.youtubeAutoplay ? "1" : "0");
    params.set("mute", settings.youtubeMuted ? "1" : "0");
    params.set("loop", settings.youtubeLoop ? "1" : "0");
    params.set("controls", "0");
    params.set("playsinline", "1");
    params.set("rel", "0");
    params.set("iv_load_policy", "3");
    params.set("disablekb", "1");
    params.set("fs", "0");

    let path = source.playlistId ? "videoseries" : (source.videoId ? source.videoId : "videoseries");
    if (source.playlistId) {
      params.set("list", source.playlistId);
    } else if (settings.youtubeLoop && source.videoId) {
      params.set("playlist", source.videoId);
    }
    iframe.src = "https://www.youtube.com/embed/" + path + "?" + params.toString();
    iframe.addEventListener("load", () => {
      if (iframe === this._mediaNode) this.setStatus("ready", this.mediaTypeLabel("youtube"));
    });
    return iframe;
  }

  hasVideoProgressed(video, previousTime) {
    if (video.paused || !Number.isFinite(video.currentTime) || !Number.isFinite(previousTime)) return false;
    if (video.currentTime > previousTime + 0.05) return true;
    return !!video.loop &&
      Number.isFinite(video.duration) &&
      previousTime > video.duration - 1 &&
      previousTime - video.currentTime > 0.5 &&
      video.currentTime < 1;
  }

  scheduleVideoRecovery(video, force = false) {
    if (
      !this.settings.autoRecoverPlayback ||
      this._visibilityHidden ||
      this.shouldReduceMotion() ||
      video !== this._mediaNode ||
      !video.autoplay ||
      video.ended ||
      (!force && video.paused)
    ) return;
    if (this._recoveryTimer) {
      if (!force || this._recoveryTimerForce) return;
      clearTimeout(this._recoveryTimer);
      this._recoveryTimer = null;
    }
    const position = Number.isFinite(video.currentTime) ? video.currentTime : 0;
    this._recoveryTimerForce = force;
    this._recoveryTimer = setTimeout(() => {
      this._recoveryTimer = null;
      this._recoveryTimerForce = false;
      if (
        !this._started ||
        !this.settings.autoRecoverPlayback ||
        this._visibilityHidden ||
        this.shouldReduceMotion() ||
        video !== this._mediaNode ||
        !video.autoplay ||
        video.ended
      ) return;
      if (this.hasVideoProgressed(video, position)) {
        this._recoveryPosition = null;
        this._playbackWatchdogNode = null;
        return;
      }
      this.recoverVideo(video, force);
    }, this.settings.stallThresholdSeconds * 1000);
  }

  recoverVideo(video, force = false) {
    if (
      !this.settings.autoRecoverPlayback ||
      this._visibilityHidden ||
      this.shouldReduceMotion() ||
      video !== this._mediaNode ||
      !video.autoplay ||
      video.ended ||
      (!force && video.paused)
    ) return;
    const now = Date.now();
    if (!this._recoveryWindowStartedAt || now - this._recoveryWindowStartedAt > 60000) {
      this._recoveryWindowStartedAt = now;
      this._recoveryAttempts = 0;
      this._recoveryPosition = null;
    }
    if (this._recoveryAttempts >= 3) {
      this.clearRecoveryTimer();
      this._recoveryPosition = null;
      this._playbackWatchdogNode = null;
      this.setStatus("error", this.t("recoveryFailed"));
      this.toast(this.t("recoveryFailed"), "error");
      return;
    }

    if (!Number.isFinite(this._recoveryPosition)) {
      this._recoveryPosition = Number.isFinite(video.currentTime) ? video.currentTime : 0;
    }
    const position = this._recoveryPosition;
    this.clearRecoveryTimer();
    this._recoveryReloading = true;
    this._recoveryAttempts += 1;
    this.log("Recovering stalled video, attempt " + this._recoveryAttempts);
    if (video.autoplay && !this.shouldReduceMotion()) this._pausedForVisibility = true;
    const restore = () => {
      if (this._recoveryRestoreHandler !== restore) return;
      this._recoveryRestoreVideo = null;
      this._recoveryRestoreHandler = null;
      if (
        !this._started ||
        video !== this._mediaNode ||
        this._visibilityHidden ||
        this.shouldReduceMotion() ||
        !video.autoplay ||
        video.ended
      ) return;
      try { video.currentTime = position; } catch {}
      this.resumeVideo(video);
    };
    this._recoveryRestoreVideo = video;
    this._recoveryRestoreHandler = restore;
    video.addEventListener("loadedmetadata", restore, { once: true });
    try { video.load(); } catch {}
    this._recoveryTimerForce = true;
    this._recoveryTimer = setTimeout(() => {
      this._recoveryTimer = null;
      this._recoveryTimerForce = false;
      if (
        !this._started ||
        video !== this._mediaNode ||
        this._visibilityHidden ||
        this.shouldReduceMotion() ||
        !video.autoplay ||
        video.ended
      ) {
        this.clearRecoveryTimer();
        return;
      }
      if (this.hasVideoProgressed(video, position)) {
        this.clearRecoveryTimer();
        this._recoveryPosition = null;
        this._playbackWatchdogNode = null;
        return;
      }
      this.recoverVideo(video, true);
    }, Math.min(30000, this.settings.stallThresholdSeconds * 1000 * this._recoveryAttempts));
  }

  applyPlaybackSettings() {
    const node = this._mediaNode;
    const settings = this._renderSettings || this.settings;
    if (!node) return;
    if (node.tagName === "VIDEO") {
      const hidden = !!document.hidden && settings.pauseWhenHidden;
      node.autoplay = !!settings.youtubeAutoplay && !hidden;
      node.loop = !!settings.youtubeLoop;
      node.muted = !!settings.youtubeMuted;
      if (node.autoplay && !this.shouldReduceMotion() && !hidden && !this._visibilityHidden) this.resumeVideo(node);
    } else if (node.tagName === "IFRAME" && this._mediaSource?.type === "youtube") {
      const desired = this.createYouTubeRenderer(this._mediaSource, settings);
      if (node.src !== desired.src) node.src = desired.src;
    }
  }

  buildCss(settings = this._renderSettings || this.settings) {
    const iframeCover = settings.objectFit === "cover"
      ? "inset:auto;left:50%;top:50%;width:max(100vw,177.78vh);height:max(100vh,56.25vw);transform:translate(-50%,-50%);"
      : "";
    const surfaces = "#app-mount :is(" + [
      "[class^=app_]", "[class^=bg_]", "[class^=chat_]", "[class^=chatContent_]", "[class^=title_]",
      "[class^=sidebar_]", "[class^=sidebarList_]", "[class^=panels_]", "[class^=guilds_]", "[class^=members_]", "[class^=membersWrap_]",
      "[class^=privateChannels_]", "[class^=privateChannels_] [class^=scroller_]",
      "[class^=peopleColumn_]", "[class^=peopleList_]", "[class^=nowPlayingColumn_]", "[class^=tabBody_]",
      "[class^=homeContainer_]", "[class^=applicationStore_]",
      "[class^=userPanelOuter_]", "[class^=userPanelInner_]", "[class^=userPanel_]", "[class^=profilePanel_]",
      "[class^=container_][class*=themed_]", "[class^=chat_] > [class^=header_]",
      "[class*=themed_] > [class^=upperContainer_] > [class^=children_]",
      "[class^=container_][class*=header_]:has(>[class^=reactButtons_])",
      "nav[class^=container_]", "main[class^=container_]",
      "[class^=container_]:has(>[class^=membersWrap_])", "[class^=container_]:has(>[class^=tabBody_])",
      "[class^=scrollerInner_] > [class^=wrapper_]", "[class^=scrollerInner_] > [class^=wrapper_] > [class^=wrapper_]",
    ].join(",") + "):not([role=dialog], [role=dialog] *, .bd-modal-root, .bd-modal-root *)";
    return [
      "#bgVideo-wrapper{position:fixed;inset:0;width:100vw;height:100vh;pointer-events:none!important;z-index:0!important;overflow:hidden;contain:strict;isolation:isolate;}",
      "#bgVideo-media{position:absolute;inset:0;display:block;width:100%;height:100%;object-fit:" + settings.objectFit + ";object-position:" + settings.objectPosition + ";pointer-events:none!important;visibility:visible!important;}",
      "iframe#bgVideo-media{" + iframeCover + "}",
      "video#bgVideo-media::-webkit-media-controls,video#bgVideo-media::-webkit-media-controls-enclosure,video#bgVideo-media::-webkit-media-controls-panel,video#bgVideo-media::-webkit-media-controls-play-button,video#bgVideo-media::-webkit-media-controls-start-playback-button{display:none!important;opacity:0!important;pointer-events:none!important;-webkit-appearance:none!important;}",
      "#app-mount{position:relative!important;z-index:1!important;}",
      ...(settings.transparentBackground ? [
        "html,body,#app-mount{background:transparent!important;background-image:none!important;}",
        surfaces + "," + surfaces + "::before," + surfaces + "::after{background:transparent!important;background-image:none!important;}",
      ] : []),
    ].join("");
  }

  applyVisualSettings(settings = this._renderSettings || this.settings) {
    const css = this.buildCss(settings);
    if (css !== this._cssText) {
      BdApi.DOM.removeStyle(this.PLUGIN_NAME);
      BdApi.DOM.addStyle(this.PLUGIN_NAME, css);
      this._cssText = css;
    }
    if (this._mediaNode) {
      this._mediaNode.style.objectFit = settings.objectFit;
      this._mediaNode.style.objectPosition = settings.objectPosition;
    }
    this.applyFilters(settings);
  }

  buildFilter(settings) {
    const parts = [];
    if (settings.blur > 0) parts.push("blur(" + settings.blur + "px)");
    if (settings.saturate !== 1) parts.push("saturate(" + settings.saturate + ")");
    if (settings.brightness !== 1) parts.push("brightness(" + settings.brightness + ")");
    return parts.length ? parts.join(" ") : "none";
  }

  applyFilters(settings = this.settings) {
    const wrapper = document.getElementById("bgVideo-wrapper");
    if (!wrapper) return;
    wrapper.style.opacity = String(settings.opacity);
    wrapper.style.filter = this.buildFilter(settings);
  }

  _debouncedPersist() {
    if (this._persistTimer) clearTimeout(this._persistTimer);
    this._persistTimer = setTimeout(() => {
      this._persistTimer = null;
      BdApi.Data.save(this.PLUGIN_NAME, "settings", this.settings);
    }, 250);
  }

  persistSettings() {
    if (this._persistTimer) clearTimeout(this._persistTimer);
    this._persistTimer = null;
    BdApi.Data.save(this.PLUGIN_NAME, "settings", this.settings);
  }

  flushPersist() {
    if (this._persistTimer) this.persistSettings();
  }

  _onVisibilityOrFocus() {
    this.applyVisibilityState();
    this._reassertNoControls();
  }

  _reassertNoControls() {
    const node = this._mediaNode;
    if (!node) return;
    if (node.tagName === "VIDEO") {
      node.controls = false;
      node.removeAttribute("controls");
    }
    if (node.tagName === "IFRAME") node.style.pointerEvents = "none";
    const wrapper = document.getElementById("bgVideo-wrapper");
    if (wrapper) wrapper.style.pointerEvents = "none";
  }

  subscribeSystemResume() {
    const monitor = window.DiscordNative?.powerMonitor;
    if (!monitor || typeof monitor.on !== "function") return;
    try {
      const dispose = monitor.on("resume", this._onSystemResume);
      this._systemResumeDisposer = typeof dispose === "function" ? dispose : null;
    } catch {}
  }

  onSystemResume() {
    const video = this._mediaNode;
    this.applyVisibilityState();
    if (
      !this._started ||
      video !== this._mediaNode ||
      video?.tagName !== "VIDEO" ||
      !this.settings.autoRecoverPlayback ||
      this._visibilityHidden ||
      this.shouldReduceMotion() ||
      !video.autoplay ||
      video.ended
    ) return;
    this.scheduleVideoRecovery(video, true);
  }

  start() {
    if (this._started) return;
    this._started = true;
    this.attachReducedMotionHandler();
    document.addEventListener("visibilitychange", this._onVisibilityOrFocus);
    window.addEventListener("focus", this._onVisibilityOrFocus);
    this.subscribeSystemResume();
    const token = {};
    this._startupToken = token;
    const queuedGeneration = this._renderGeneration;
    const launch = () => {
      if (!this._started || token !== this._startupToken) return;
      this._startupReadyHandler = null;
      this._startupTimer = setTimeout(() => {
        this._startupTimer = null;
        if (!this._started || token !== this._startupToken || queuedGeneration !== this._renderGeneration || !document.body) return;
        const render = this.updateMediaSource();
        const generation = this._renderGeneration;
        Promise.resolve(render).catch((error) => {
          if (!this._started || token !== this._startupToken || generation !== this._renderGeneration) return;
          this.destroyRenderer();
          const wrapper = document.getElementById("bgVideo-wrapper");
          if (wrapper?.getAttribute("data-bgv-owned") === "true") wrapper.remove();
          BdApi.DOM.removeStyle(this.PLUGIN_NAME);
          this._cssText = "";
          this.setStatus("error", this.t("localError"));
        });
      }, 0);
    };
    if (document.body) launch();
    else {
      this._startupReadyHandler = launch;
      document.addEventListener("DOMContentLoaded", launch, { once: true });
    }
  }

  stop() {
    this._started = false;
    this._startupToken = null;
    if (this._startupTimer !== null) clearTimeout(this._startupTimer);
    this._startupTimer = null;
    if (this._startupReadyHandler) {
      document.removeEventListener("DOMContentLoaded", this._startupReadyHandler);
      this._startupReadyHandler = null;
    }
    if (this._systemResumeDisposer) {
      try { this._systemResumeDisposer(); } catch {}
      this._systemResumeDisposer = null;
    }
    document.removeEventListener("visibilitychange", this._onVisibilityOrFocus);
    window.removeEventListener("focus", this._onVisibilityOrFocus);
    this.detachReducedMotionHandler();
    this.flushPersist();
    this.destroyRenderer();
    const wrapper = document.getElementById("bgVideo-wrapper");
    if (wrapper?.getAttribute("data-bgv-owned") === "true") wrapper.remove();
    BdApi.DOM.removeStyle(this.PLUGIN_NAME);
    BdApi.DOM.removeStyle(this.PANEL_STYLE_ID);
    this._cssText = "";
    this._panelCssMounted = false;
    this._statusListeners.clear();
  }

  getSettingsPanel() {
    if (!this._panelCssMounted) {
      BdApi.DOM.addStyle(this.PANEL_STYLE_ID, [
        ".bgv-source{display:flex;flex-direction:column;gap:8px;margin-top:8px}",
        ".bgv-source-row{display:flex;align-items:center;gap:8px}",
        ".bgv-history{width:100%;min-width:0;padding:8px;border-radius:6px;border:1px solid var(--background-modifier-accent);background:var(--background-secondary);color:var(--text-normal)}",
        ".bgv-btn{width:auto!important;min-width:60px!important;padding:0 14px!important;flex-shrink:0}",
        ".bgv-status{flex:1;min-width:0;overflow:hidden;white-space:nowrap;text-overflow:ellipsis;font-size:13px;color:var(--text-muted)}",
        ".bgv-status::before{content:\"\";display:inline-block;width:8px;height:8px;margin-right:6px;border-radius:50%;vertical-align:middle;background:var(--text-muted)}",
        ".bgv-status[data-state=ready]::before{background:var(--status-positive,#23a55a)}",
        ".bgv-status[data-state=loading]::before{background:var(--status-warning,#f0b232)}",
        ".bgv-status[data-state=preview]::before{background:var(--brand-500,#5865f2)}",
        ".bgv-status[data-state=error]{color:var(--text-danger,#f23f43)}",
        ".bgv-status[data-state=error]::before{background:var(--status-danger,#f23f43)}",
      ].join(""));
      this._panelCssMounted = true;
    }

    const React = BdApi.React;
    const Panel = () => {
      const [revision, setRevision] = React.useState(0);
      React.useEffect(() => {
        const keepFocus = (event) => {
          if (event.target && event.target.closest && event.target.closest(".bd-addon-modal")) event.stopImmediatePropagation();
        };
        window.addEventListener("focusin", keepFocus, true);
        return () => window.removeEventListener("focusin", keepFocus, true);
      }, []);
      return React.createElement(React.Fragment, { key: revision }, this.buildSettingsPanel(() => setRevision((value) => value + 1)));
    };
    return React.createElement(Panel);
  }

  buildSettingsPanel(remount) {
    const { Button } = BdApi.Components;
    const settings = this.settings;
    const t = (key) => this.t(key);
    const percent = (key) => Math.round(settings[key] * 100);
    const slider = (id, value, min, max, step, units, markers, note) => ({
      type: "slider", id, name: t(id), value, min, max, step, units, markers, ...(note ? { note: t(note) } : {}),
    });
    const toggle = (id, name, note) => ({ type: "switch", id, name: t(name), value: settings[id], ...(note ? { note: t(note) } : {}) });

    return BdApi.UI.buildSettingsPanel({
      settings: [
        { type: "custom", id: "mediaUrl", name: t("mediaUrl"), note: t("mediaUrlHint"), inline: false, children: BdApi.React.createElement(this.SourceEditor) },
        {
          type: "category", id: "appearance", name: t("appearance"), collapsible: false, settings: [
            slider("opacity", percent("opacity"), 0, 100, 1, "%", [0, 25, 50, 75, 100]),
            slider("blur", settings.blur, 0, 20, 0.1, "px", [0, 5, 10, 15, 20], "blurHint"),
            slider("brightness", percent("brightness"), 0, 200, 1, "%", [0, 50, 100, 150, 200]),
            slider("saturate", percent("saturate"), 0, 300, 1, "%", [0, 100, 200, 300]),
            toggle("transparentBackground", "transparentBackground", "transparentBackgroundHint"),
          ],
        },
        {
          type: "category", id: "playback", name: t("playback"), collapsible: false, settings: [
            toggle("youtubeAutoplay", "autoplay"),
            toggle("youtubeLoop", "loop"),
            toggle("youtubeMuted", "muted"),
          ],
        },
        {
          type: "category", id: "advanced", name: t("advanced"), collapsible: true, shown: false, settings: [
            {
              type: "dropdown",
              id: "reducedMotionBehavior",
              name: t("reducedMotion"),
              note: t("reducedMotionHint"),
              value: settings.reducedMotionBehavior,
              options: [
                { label: t("pauseVideo"), value: "pauseVideo" },
                { label: t("hideMedia"), value: "hideMedia" },
                { label: t("ignoreMotion"), value: "ignore" },
              ],
            },
            toggle("pauseWhenHidden", "pauseWhenHidden", "pauseWhenHiddenHint"),
            toggle("autoRecoverPlayback", "autoRecover", "autoRecoverHint"),
            { ...slider("stallThresholdSeconds", settings.stallThresholdSeconds, 1, 30, 1, "s", [1, 10, 20, 30], "stallThresholdHint"), name: t("stallThreshold") },
            toggle("debug", "debug", "debugHint"),
            toggle("cacheMedia", "cacheMedia", "cacheMediaHint"),
            {
              type: "button", id: "clearCache", name: t("clearCache"), children: t("clearCache"),
              className: "bgv-btn", size: Button.Sizes.SMALL, grow: false,
              onClick: () => {
                try { this.clearMediaCache(); this.toast(t("cacheCleared"), "success"); }
                catch { this.toast(t("cacheError"), "error"); }
              },
            },
            {
              type: "button",
              id: "reset",
              name: t("reset"),
              note: t("resetHint"),
              className: "bgv-btn",
              children: t("resetButton"),
              color: Button.Colors.RED,
              size: Button.Sizes.SMALL,
              grow: false,
              onClick: () => this.confirmReset(remount),
            },
          ],
        },
      ],
      onChange: (category, id, value) => this.onSettingChange(id, value),
    });
  }

  onSettingChange(id, value) {
    if (id === "opacity" || id === "brightness" || id === "saturate") this.setLiveSetting(id, value / 100, true);
    else if (id === "blur") this.setLiveSetting(id, value, true);
    else if (id === "stallThresholdSeconds") this.setLiveSetting(id, value, false);
    else if (Object.prototype.hasOwnProperty.call(this.defaults, id)) {
      this.saveSettings({ [id]: value });
      if (id === "transparentBackground") this.applyVisualSettings();
    }
  }

  setLiveSetting(key, value, visual) {
    this.settings = this.sanitizeSettings({ ...this.settings, [key]: value });
    if (visual) this.applyFilters();
    this._debouncedPersist();
  }

  renderSourceEditor() {
    const React = BdApi.React;
    const h = React.createElement;
    const { Button } = BdApi.Components;
    const [draft, setDraft] = React.useState(this.settings.mediaUrl);
    const [recentSources, setRecentSources] = React.useState(this.settings.recentSources);
    const fileInput = React.useRef(null);
    const status = this.useStatus();
    const url = this.normalizeMediaUrl(draft);
    const source = url ? this.resolveMediaSource(url) : null;
    const invalid = !!url && !source;

    const apply = async () => {
      if (invalid) {
        this.toast(this.t("invalidUrl"), "error");
        return;
      }
      this.saveSettings({ mediaUrl: url });
      this._renderSettings = null;
      if (await this.updateMediaSource({ notify: true })) {
        this.rememberSource(url);
        setRecentSources(this.settings.recentSources);
        this.toast(this.t("applied"), "success");
      }
      else if (!url) this.toast(this.t("removed"), "success");
    };
    const preview = () => {
      if (source) this.updateMediaSource({ settings: { ...this.settings, mediaUrl: url }, preview: true, notify: true });
    };
    const text = invalid ? this.t("invalidUrl") : this.statusText(status);

    return h("div", { className: "bgv-source", onPaste: (event) => event.stopPropagation() },
      recentSources.length > 0 && h("select", {
        className: "bgv-history", "aria-label": this.t("recentSources"),
        value: "",
        onChange: (event) => setDraft(event.currentTarget.value),
      },
        h("option", { value: "", disabled: true }, this.t("recentSources")),
        ...recentSources.map((url) => h("option", { key: url, value: url }, url)),
      ),
      h("input", {
        type: "file", ref: fileInput, hidden: true,
        accept: Object.keys(MEDIA_TYPES).map((extension) => "." + extension).join(","),
        onChange: (event) => {
          const file = event.currentTarget.files[0];
          event.currentTarget.value = "";
          if (!file) return;
          try {
            const path = require("electron").webUtils.getPathForFile(file);
            if (!path || !this.resolveMediaSource(path)) throw new Error("Unsupported file");
            setDraft(path);
          } catch { this.toast(this.t("localError"), "error"); }
        },
      }),
      h("input", {
        className: "bd-text-input",
        type: "text",
        "aria-label": this.t("mediaUrl"),
        value: draft,
        onChange: (event) => setDraft(event.currentTarget.value),
        placeholder: this.t("mediaUrlPlaceholder"),
        onKeyDown: (event) => {
          event.stopPropagation();
          if (event.key !== "Enter") return;
          event.preventDefault();
          apply();
        },
      }),
      h("div", { className: "bgv-source-row" },
        h("div", { className: "bgv-status", "data-state": invalid ? "error" : status.type, title: text }, text),
        h(Button, {
          className: "bgv-btn",
          look: Button.Looks.OUTLINED,
          color: Button.Colors.PRIMARY,
          size: Button.Sizes.SMALL,
          grow: false,
          disabled: !source,
          onClick: preview,
        }, this.t("preview")),
        h(Button, { className: "bgv-btn", size: Button.Sizes.SMALL, grow: false, disabled: invalid, onClick: apply }, this.t("apply")),
      ),
      h(Button, { className: "bgv-btn", style: { alignSelf: "flex-start" }, size: Button.Sizes.SMALL, grow: false, onClick: () => fileInput.current?.click() }, this.t("browse")),
    );
  }

  confirmReset(remount) {
    BdApi.UI.showConfirmationModal(this.t("reset"), this.t("resetConfirm"), {
      danger: true,
      confirmText: this.t("resetButton"),
      cancelText: this.t("cancel"),
      onConfirm: async () => {
        this.settings = this.sanitizeSettings(this.defaults);
        this.persistSettings();
        this._renderSettings = null;
        await this.updateMediaSource();
        remount();
        this.toast(this.t("resetDone"), "success");
      },
    });
  }
};
