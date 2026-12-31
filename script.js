const prefersReducedMotion = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
const heroVideo = document.querySelector(".hero__video");
const albumRoot = document.querySelector("[data-album]");
const entryScreen = document.querySelector("[data-entry-screen]");
const entryPlayButton = document.querySelector("[data-entry-play]");
const entryStatus = document.querySelector("[data-entry-status]");
const presentation = document.querySelector("[data-presentation]");
const musicPlayer = document.querySelector(".music-player");
const backgroundMusic = document.querySelector("#background-music");
const musicPlayerToggle = document.querySelector(".music-player__toggle");
const musicPlayerPanel = document.querySelector("#music-player-panel");
const musicPlayToggle = document.querySelector("[data-play-toggle]");
const nextTrackButton = document.querySelector("[data-next-track]");
const brindeTrackButton = document.querySelector("[data-play-brinde]");
const musicTrackName = document.querySelector("[data-track-name]");
const musicStatus = document.querySelector("[data-player-status]");
const progressSlider = document.querySelector("[data-progress]");
const currentTimeLabel = document.querySelector("[data-current-time]");
const durationLabel = document.querySelector("[data-duration]");
const ENTRANCE_REVEAL_DELAY_MS = 1200;
const ENTRANCE_CONFETTI_PARTICLE_COUNT = 84;
const ENTRANCE_CONFETTI_SIDE_COUNT = 20;
const ENTRANCE_CONFETTI_SIDE_DELAY_MS = 180;
const preparedHeroVideoSources = new Map();
const preparedTrackSources = new Map();

function getHeroVideoSources() {
  if (!heroVideo) {
    return [];
  }

  const source = window.matchMedia("(max-width: 48rem)").matches
    ? heroVideo.dataset.mobileSource
    : heroVideo.dataset.desktopSource;
  const fallbackSource = heroVideo.dataset.fallbackSource;

  if (!source) {
    console.error("No está configurada la fuente del video de bienvenida.");
    return [];
  }

  return [...new Set([source, fallbackSource].filter(Boolean))];
}

const heroVideoSources = getHeroVideoSources();

function fetchMediaBlobUrl(source) {
  return fetch(source)
    .then((response) => {
      if (!response.ok) {
        throw new Error(`No se pudo descargar ${source}: HTTP ${response.status}.`);
      }
      return response.blob();
    })
    .then((blob) => URL.createObjectURL(blob));
}

function waitForMediaReady(media) {
  if (media.readyState >= HTMLMediaElement.HAVE_FUTURE_DATA) {
    return Promise.resolve();
  }

  return new Promise((resolve, reject) => {
    function cleanUp() {
      media.removeEventListener("canplay", handleReady);
      media.removeEventListener("error", handleError);
    }

    function handleReady() {
      cleanUp();
      resolve();
    }

    function handleError() {
      cleanUp();
      reject(new Error("El navegador no pudo preparar uno de los medios de entrada."));
    }

    media.addEventListener("canplay", handleReady, { once: true });
    media.addEventListener("error", handleError, { once: true });
  });
}

async function prepareVideoSource(video, source) {
  const blobUrl = await fetchMediaBlobUrl(source);
  video.src = blobUrl;
  video.load();
  await waitForMediaReady(video);
  return blobUrl;
}

function startHeroVideo(sourceIndex = 0) {
  if (!heroVideo || prefersReducedMotion) {
    return;
  }

  const source = heroVideoSources[sourceIndex];
  if (!source) {
    console.error("No se pudo encontrar una fuente compatible para el video de bienvenida.");
    return;
  }

  const preparedSource = preparedHeroVideoSources.get(source) || source;
  if (heroVideo.getAttribute("src") !== preparedSource) {
    heroVideo.src = preparedSource;
    heroVideo.load();
  }

  heroVideo.play().catch((error) => {
    if (error instanceof DOMException && error.name === "AbortError") {
      return;
    }

    if (
      error instanceof DOMException
      && error.name === "NotSupportedError"
      && sourceIndex + 1 < heroVideoSources.length
    ) {
      startHeroVideo(sourceIndex + 1);
      return;
    }

    console.error("No se pudo reproducir el video de bienvenida.", error);
  });
}

function showEntryPreparationError(error) {
  console.error("No se pudo preparar la sorpresa de entrada.", error);
  if (entryStatus instanceof HTMLElement) {
    entryStatus.textContent =
      "No se pudo preparar la sorpresa. Revisá tu conexión y recargá la página para volver a intentar.";
  }
}

async function prepareEntrance() {
  if (
    !(entryPlayButton instanceof HTMLButtonElement)
    || !(entryStatus instanceof HTMLElement)
    || !(backgroundMusic instanceof HTMLAudioElement)
  ) {
    return;
  }

  try {
    const audioTrack = "assets/musica/las cicatrices <3 .m4a";
    const audioReady = fetchMediaBlobUrl(audioTrack).then((blobUrl) => {
      preparedTrackSources.set(audioTrack, blobUrl);
      backgroundMusic.src = blobUrl;
      backgroundMusic.load();
      return waitForMediaReady(backgroundMusic);
    });
    const videoReady = heroVideo && !prefersReducedMotion && heroVideoSources[0]
      ? prepareVideoSource(heroVideo, heroVideoSources[0]).then((blobUrl) => {
        preparedHeroVideoSources.set(heroVideoSources[0], blobUrl);
        heroVideo.classList.add("is-ready");
      })
      : Promise.resolve();
    const fontsReady = document.fonts
      ? Promise.all([
        document.fonts.load('400 64px "Caveat"'),
        document.fonts.load('400 16px "DM Sans"')
      ])
      : Promise.resolve();

    await Promise.all([audioReady, videoReady, fontsReady]);
    if (typeof window.confetti !== "function") {
      throw new Error("No se pudo cargar canvas-confetti desde el CDN.");
    }

    entryStatus.hidden = true;
    entryPlayButton.hidden = false;
  } catch (error) {
    showEntryPreparationError(error);
  }
}

void prepareEntrance();

function renderAlbum() {
  const setup = window.ubicacionYNumeracion;

  function showAlbumError(message) {
    console.error(message);
    const error = document.createElement("p");
    error.className = "album__status";
    error.setAttribute("role", "status");
    error.textContent = "No se pudo preparar el álbum. Revisá ubicacion-y-numeracion.js.";
    albumRoot.replaceChildren(error);
  }

  if (
    !setup
    || !Array.isArray(setup.secciones)
    || !Array.isArray(setup.contenidos)
    || !Array.isArray(setup.lugares)
  ) {
    showAlbumError("Falta la configuración válida del álbum en ubicacion-y-numeracion.js.");
    return;
  }

  const contents = new Map();
  for (const content of setup.contenidos) {
    if (!content.id || contents.has(content.id) || !content.src || !content.alt) {
      showAlbumError(`Contenido inválido o ID repetido: ${content.id || "(vacío)"}.`);
      return;
    }
    contents.set(content.id, content);
  }

  const sections = new Map(setup.secciones.map((section) => [section.id, section]));
  const assignedContent = new Set();
  const placeIds = new Set();
  const configurationError = setup.lugares.find((place) => {
    const content = contents.get(place.contenido);
    const invalid = (
      !place.id
      || placeIds.has(place.id)
      || !sections.has(place.seccion)
      || !content
      || assignedContent.has(place.contenido)
      || !["foto", "video"].includes(content?.tipo)
      || (place.presentacion === "protagonista" && content?.tipo !== "video")
    );
    placeIds.add(place.id);
    assignedContent.add(place.contenido);
    return invalid;
  });

  if (configurationError) {
    showAlbumError(`Revisá la ubicación ${configurationError.id || "(sin ID)"} en ubicacion-y-numeracion.js.`);
    return;
  }

  function reportMediaError(frame, content) {
    console.error(`No se pudo cargar ${content.id}: ${content.src}`);
    const error = document.createElement("p");
    error.className = "album-media-error";
    error.setAttribute("role", "status");
    error.textContent = `No se pudo cargar ${content.id}.`;
    frame.append(error);
  }

  function addIdentifiers(frame, place, content) {
    if (setup.mostrarNumeracion !== true) {
      return;
    }

    const identifiers = document.createElement("div");
    identifiers.className = "album-identifiers";
    identifiers.setAttribute("aria-hidden", "true");

    const placeLabel = document.createElement("span");
    placeLabel.textContent = place.id;
    const contentLabel = document.createElement("span");
    contentLabel.textContent = content.id;
    identifiers.append(placeLabel, contentLabel);
    frame.append(identifiers);
  }

  function createFigure(place, content, featured = false) {
    const figure = document.createElement("figure");
    figure.className = `gallery-item album-item album-item--${content.tipo}`;
    figure.dataset.placeId = place.id;
    figure.classList.add(`album-item--${place.tamano || "mediano"}`);
    if (content.tratamiento === "especial") {
      figure.classList.add("album-item--especial");
    } else if (content.tratamiento === "huevo") {
      figure.classList.add("album-item--easter-egg");
    } else if (content.tratamiento === "meme") {
      figure.classList.add("album-item--meme");
    }
    figure.setAttribute("data-reveal", "");

    const frame = document.createElement("div");
    frame.className = "memory-frame";
    const media = document.createElement(content.tipo === "foto" ? "img" : "video");
    media.id = `album-media-${place.id}`;
    const isHiddenEgg = content.tratamiento === "huevo";
    const caption = document.createElement("figcaption");
    caption.className = content.caption
      ? `media-caption${content.captionPosition === "above" ? " media-caption--above" : ""}`
      : "album-sr-only";
    caption.textContent = content.caption || `${content.id} en ${place.id}. ${content.alt}.`;
    caption.hidden = isHiddenEgg;

    if (content.tipo === "foto") {
      media.alt = content.alt;
      media.loading = "lazy";
      media.decoding = "async";
      if (isHiddenEgg) {
        media.hidden = true;
        const discoveryButton = document.createElement("button");
        discoveryButton.className = "album-egg-trigger";
        discoveryButton.type = "button";
        discoveryButton.setAttribute("aria-label", `Descubrir el easter egg ${content.id}`);
        discoveryButton.setAttribute("aria-controls", media.id);
        const eggIcon = document.createElement("span");
        eggIcon.setAttribute("aria-hidden", "true");
        eggIcon.textContent = "🥚";
        discoveryButton.append(eggIcon);
        discoveryButton.addEventListener("click", () => {
          media.loading = "eager";
          media.src = content.src;
          media.hidden = false;
          media.tabIndex = 0;
          discoveryButton.hidden = true;
          figure.classList.add("is-discovered");
          caption.hidden = false;
          media.focus({ preventScroll: true });
        });
        frame.append(discoveryButton);
      } else {
        media.src = content.src;
      }
      media.addEventListener("error", () => reportMediaError(frame, content), { once: true });
    } else {
      media.src = content.src;
      media.controls = true;
      media.playsInline = true;
      media.loop = true;
      media.muted = true;
      media.defaultMuted = true;
      media.preload = featured ? "metadata" : "none";
      media.dataset.contentId = content.id;
      media.setAttribute("aria-label", content.alt);
      media.addEventListener("error", () => reportMediaError(frame, content), { once: true });
    }
    frame.append(media);
    addIdentifiers(frame, place, content);

    if (content.captionPosition === "above") {
      figure.append(caption, frame);
    } else {
      figure.append(frame, caption);
    }
    return figure;
  }

  const fragment = document.createDocumentFragment();
  const albumInterludes = new Map(
    [...albumRoot.querySelectorAll("template[data-album-interlude-before]")]
      .map((template) => [template.dataset.albumInterludeBefore, template])
  );
  if (setup.mostrarNumeracion === true) {
    const legend = document.createElement("p");
    legend.className = "album__legend";
    legend.textContent = "Numeración de revisión: P = lugar del álbum · F = foto · V = video.";
    fragment.append(legend);
  }

  let currentSectionId = "";
  let currentSection = null;
  let currentGrid = null;

  function startSection(sectionId) {
    const section = sections.get(sectionId);
    currentSectionId = sectionId;
    currentSection = document.createElement("section");
    currentSection.className = "gallery-section album-section";
    currentSection.id = `album-section-${sectionId}`;
    currentSection.dataset.sectionId = sectionId;
    currentSection.setAttribute("aria-labelledby", `album-title-${sectionId}`);

    const sectionBackgrounds = Array.isArray(section.fondos) ? section.fondos : [];
    if (sectionBackgrounds.length > 0) {
      const backgroundGroup = document.createElement("div");
      backgroundGroup.className = "album-section__backdrops";
      backgroundGroup.dataset.backgroundContainer = "";
      backgroundGroup.dataset.backgroundCount = String(sectionBackgrounds.length);
      backgroundGroup.setAttribute("aria-hidden", "true");
      sectionBackgrounds.forEach((source) => {
        const track = document.createElement("div");
        track.className = "album-section__backdrop-track";
        const background = document.createElement("div");
        background.className = "album-section__backdrop";
        background.dataset.backgroundSource = source;
        track.append(background);
        backgroundGroup.append(track);
      });
      currentSection.append(backgroundGroup);
    }

    const heading = document.createElement("div");
    heading.className = sectionId === "memes" ? "gallery-heading" : "album-sr-only";
    if (sectionId === "memes") {
      heading.setAttribute("data-reveal", "");
    }
    const title = document.createElement("h2");
    title.id = `album-title-${sectionId}`;
    title.textContent = section.titulo;
    heading.append(title);
    currentSection.append(heading);
    fragment.append(currentSection);
    currentGrid = null;
  }

  setup.lugares.forEach((place) => {
    if (place.seccion !== currentSectionId) {
      startSection(place.seccion);
    }
    const interlude = albumInterludes.get(place.id);
    if (interlude) {
      currentGrid = null;
      currentSection.append(interlude.content.cloneNode(true));
    }
    const content = contents.get(place.contenido);

    if (place.presentacion === "protagonista") {
      currentGrid = null;
      const feature = document.createElement("section");
      feature.className = "album-feature";
      feature.setAttribute("aria-labelledby", `album-feature-title-${place.id}`);
      feature.setAttribute("data-reveal", "");
      const featureTitle = document.createElement("h3");
      featureTitle.id = `album-feature-title-${place.id}`;
      featureTitle.className = "album-sr-only";
      featureTitle.textContent = content.alt;
      feature.append(featureTitle, createFigure(place, content, true));
      currentSection.append(feature);
      return;
    }

    if (!currentGrid) {
      currentGrid = document.createElement("div");
      currentGrid.className = "photo-grid";
      currentSection.append(currentGrid);
    }
    currentGrid.append(createFigure(place, content));
  });

  albumRoot.classList.toggle("album--numerado", setup.mostrarNumeracion === true);
  albumRoot.replaceChildren(fragment);

  function loadBackgrounds(container) {
    container.querySelectorAll("[data-background-source]").forEach((layer) => {
      const source = layer.dataset.backgroundSource;
      const image = new Image();
      image.addEventListener("load", () => {
        layer.style.setProperty("--section-background-image", `url("${source}")`);
      }, { once: true });
      image.addEventListener("error", () => {
        console.error(`No se pudo cargar el fondo: ${source}`);
      }, { once: true });
      image.src = source;
    });
  }

  const backgroundContainers = document.querySelectorAll("[data-background-container]");
  if ("IntersectionObserver" in window) {
    const backgroundObserver = new IntersectionObserver((entries, observer) => {
      entries.forEach((entry) => {
        if (!entry.isIntersecting) {
          return;
        }

        loadBackgrounds(entry.target);
        observer.unobserve(entry.target);
      });
    }, { rootMargin: "900px 0px" });
    backgroundContainers.forEach((container) => backgroundObserver.observe(container));
  } else if (window.matchMedia("(min-width: 48.01rem)").matches) {
    backgroundContainers.forEach(loadBackgrounds);
  }
}

function prepareUpcomingAlbumPhotos() {
  if (!(albumRoot instanceof HTMLElement) || !("IntersectionObserver" in window)) {
    return;
  }

  const albumPhotos = albumRoot.querySelectorAll(
    'img[loading="lazy"][src]:not([hidden])'
  );
  const rootMargin = window.matchMedia("(max-width: 48rem)").matches
    ? "1200px 0px"
    : "2200px 0px";
  const photoObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      entry.target.loading = "eager";
      observer.unobserve(entry.target);
    });
  }, { rootMargin, threshold: 0 });

  albumPhotos.forEach((photo) => photoObserver.observe(photo));
}

if (albumRoot instanceof HTMLElement) {
  renderAlbum();
} else {
  console.error("No se encontró el contenedor del álbum en index.html.");
}

if (
  entryScreen instanceof HTMLElement
  && entryPlayButton instanceof HTMLButtonElement
  && presentation instanceof HTMLElement
  && musicPlayer instanceof HTMLElement
  && backgroundMusic instanceof HTMLAudioElement
  && musicPlayerToggle instanceof HTMLButtonElement
  && musicPlayerPanel instanceof HTMLElement
  && musicPlayToggle instanceof HTMLButtonElement
  && nextTrackButton instanceof HTMLButtonElement
  && brindeTrackButton instanceof HTMLButtonElement
  && musicTrackName instanceof HTMLElement
  && musicStatus instanceof HTMLElement
  && progressSlider instanceof HTMLInputElement
  && currentTimeLabel instanceof HTMLElement
  && durationLabel instanceof HTMLElement
) {
  presentation.hidden = true;
  musicPlayer.hidden = true;

  const tracks = [
    {
      title: "las cicatrices <3",
      source: "assets/musica/las cicatrices <3 .m4a",
      durationSeconds: 238.606803
    },
    {
      title: "labandaaAAaAaA",
      source: "assets/musica/labandaaAAaAaA.m4a",
      durationSeconds: 270.116281
    },
    {
      title: "poorrqueee quieeeroooooo deecirteeee",
      source: "assets/musica/poorrqueee quieeeroooooo deecirteeee.m4a",
      durationSeconds: 178.258141
    },
    {
      title: "la verda es que no ha sido fasil jiji",
      source: "assets/musica/la verda es que no ha sido fasil jiji.m4a",
      durationSeconds: 291.478639
    },
    {
      title: "vivamoselmomentooooo vivimoselmomentoooo🤪",
      source: "assets/musica/vivamoselmomentooooo vivimoselmomentoooo🤪.m4a",
      durationSeconds: 290.108662
    },
    {
      title: "brinde por vos 💜",
      source: "assets/musica/brinde por vos 💜.m4a",
      durationSeconds: 277.059048
    },
    {
      title: "Ella es una actriiiiiiiiii 🎶",
      source: "assets/musica/Ella es una actriiiiiiiiii 🎶.m4a",
      durationSeconds: 220.077279
    },
    {
      title: "ya puedo sentiiiiiiiiirr AaaAaAaAAaa",
      source: "assets/musica/ya puedo sentiiiiiiiiirr AaaAaAaAAaa.m4a",
      durationSeconds: 250.0078
    },
    {
      title: "Es tu voooo es tu magiaaa y tu lokuraAaAAAAAA",
      source: "assets/musica/Es tu voooo es tu magiaaa y tu lokuraAaAAAAAA.m4a",
      durationSeconds: 236.006168
    }
  ];
  const brindeTrackIndex = tracks.findIndex(
    (track) => track.source === "assets/musica/brinde por vos 💜.m4a"
  );
  let currentTrackIndex = 0;
  let shuffledTrackIndices = [];
  let trackPositionSeconds = 0;
  let playbackStartedAt = null;
  let trackCompletionTimer = 0;
  let playbackSequence = 0;
  let completedPlaybackSequence = -1;

  function getCurrentTrackPosition() {
    if (playbackStartedAt === null) {
      return trackPositionSeconds;
    }

    return Math.min(
      tracks[currentTrackIndex].durationSeconds,
      trackPositionSeconds + (performance.now() - playbackStartedAt) / 1000
    );
  }

  function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) {
      return "0:00";
    }

    const wholeSeconds = Math.floor(seconds);
    const minutes = Math.floor(wholeSeconds / 60);
    const remainingSeconds = String(wholeSeconds % 60).padStart(2, "0");
    return `${minutes}:${remainingSeconds}`;
  }

  function updateTrackProgress() {
    const duration = tracks[currentTrackIndex].durationSeconds;
    const currentTime = getCurrentTrackPosition();
    const hasDuration = Number.isFinite(duration) && duration > 0;
    const progress = hasDuration ? currentTime / duration : 0;

    progressSlider.disabled = !hasDuration;
    progressSlider.value = String(Math.round(progress * Number(progressSlider.max)));
    progressSlider.style.setProperty("--progress", `${progress * 100}%`);
    currentTimeLabel.textContent = formatTime(currentTime);
    durationLabel.textContent = hasDuration ? formatTime(duration) : "0:00";
    progressSlider.setAttribute(
      "aria-valuetext",
      `${formatTime(currentTime)} de ${formatTime(hasDuration ? duration : 0)}`
    );
  }

  function clearTrackCompletionTimer() {
    window.clearTimeout(trackCompletionTimer);
    trackCompletionTimer = 0;
  }

  function pausePlaybackClock() {
    if (playbackStartedAt !== null) {
      trackPositionSeconds = getCurrentTrackPosition();
      playbackStartedAt = null;
    }
    clearTrackCompletionTimer();
    updateTrackProgress();
  }

  function completeCurrentTrack() {
    if (completedPlaybackSequence === playbackSequence) {
      return;
    }

    completedPlaybackSequence = playbackSequence;
    pausePlaybackClock();
    playNextTrack();
  }

  function startPlaybackClock() {
    if (playbackStartedAt === null) {
      playbackStartedAt = performance.now();
    }
    clearTrackCompletionTimer();
    updateTrackProgress();
    trackCompletionTimer = window.setTimeout(
      completeCurrentTrack,
      Math.max(0, (tracks[currentTrackIndex].durationSeconds - getCurrentTrackPosition()) * 1000)
    );
  }

  function updatePlaybackControl() {
    const isPlaying = !backgroundMusic.paused
      && !backgroundMusic.ended
      && backgroundMusic.readyState >= HTMLMediaElement.HAVE_CURRENT_DATA;
    musicPlayToggle.textContent = isPlaying ? "Pausita" : "Playsito";
    musicPlayToggle.setAttribute(
      "aria-label",
      isPlaying ? "Pausita" : "Playsito"
    );
  }

  function refillShuffleQueue() {
    shuffledTrackIndices = tracks
      .map((_, index) => index)
      .filter((index) => index !== currentTrackIndex);

    for (let index = shuffledTrackIndices.length - 1; index > 0; index -= 1) {
      const randomIndex = Math.floor(Math.random() * (index + 1));
      [shuffledTrackIndices[index], shuffledTrackIndices[randomIndex]] = [
        shuffledTrackIndices[randomIndex],
        shuffledTrackIndices[index]
      ];
    }
  }

  function playTrack(index) {
    backgroundMusic.pause();
    clearTrackCompletionTimer();
    playbackSequence += 1;
    completedPlaybackSequence = -1;
    trackPositionSeconds = 0;
    playbackStartedAt = null;
    currentTrackIndex = index;
    shuffledTrackIndices = shuffledTrackIndices.filter((trackIndex) => trackIndex !== index);
    const source = preparedTrackSources.get(tracks[index].source) || tracks[index].source;
    if (backgroundMusic.getAttribute("src") !== source) {
      backgroundMusic.src = source;
      backgroundMusic.load();
    }
    musicTrackName.textContent = tracks[index].title;
    updateTrackProgress();
    void playMusic();
  }

  function playNextTrack() {
    if (shuffledTrackIndices.length === 0) {
      refillShuffleQueue();
    }

    const nextTrackIndex = shuffledTrackIndices.shift();
    if (nextTrackIndex !== undefined) {
      playTrack(nextTrackIndex);
    }
  }

  async function playMusic() {
    try {
      await backgroundMusic.play();
      musicStatus.textContent = "";
    } catch (error) {
      if (error instanceof DOMException && error.name === "NotAllowedError") {
        musicStatus.textContent =
          "Tu navegador no permitió iniciar la música. Abrí los controles para volver a intentarlo.";
        return;
      }

      if (error instanceof DOMException && error.name === "AbortError") {
        return;
      }

      console.error("No se pudo reproducir la música de fondo.", error);
      musicStatus.textContent = "No se pudo reproducir esta canción.";
    }

    updatePlaybackControl();
  }

  entryPlayButton.addEventListener("click", async () => {
    entryPlayButton.disabled = true;
    entryStatus.textContent = "Ya casi…";
    entryStatus.hidden = false;
    playTrack(currentTrackIndex);
    startHeroVideo();
    await new Promise((resolve) => {
      window.setTimeout(resolve, prefersReducedMotion ? 0 : ENTRANCE_REVEAL_DELAY_MS);
    });

    entryStatus.hidden = true;
    presentation.hidden = false;
    musicPlayer.hidden = false;
    document.body.classList.add("has-entered");
    window.addEventListener("scroll", prepareUpcomingAlbumPhotos, {
      once: true,
      passive: true
    });
    presentation.classList.add("is-entering");
    presentation.querySelector("#hero-title")?.focus({ preventScroll: true });
    celebrateEntrance();
  });

  musicPlayerToggle.addEventListener("click", () => {
    const isExpanded = musicPlayerToggle.getAttribute("aria-expanded") === "true";
    musicPlayerToggle.setAttribute("aria-expanded", String(!isExpanded));
    musicPlayerPanel.hidden = isExpanded;
  });

  musicPlayToggle.addEventListener("click", () => {
    if (backgroundMusic.paused || backgroundMusic.ended) {
      void playMusic();
    } else {
      backgroundMusic.pause();
    }
    updatePlaybackControl();
  });

  nextTrackButton.addEventListener("click", () => {
    playNextTrack();
  });

  brindeTrackButton.addEventListener("click", () => {
    if (brindeTrackIndex < 0) {
      console.error("No se encontró la pista local «brinde por vos» en la lista.");
      musicStatus.textContent = "No se encontró la canción «brinde por vos».";
      return;
    }

    playTrack(brindeTrackIndex);
  });

  progressSlider.addEventListener("input", () => {
    const wasPlaying = playbackStartedAt !== null;
    trackPositionSeconds = (
      Number(progressSlider.value) / Number(progressSlider.max)
    ) * tracks[currentTrackIndex].durationSeconds;
    playbackStartedAt = wasPlaying ? performance.now() : null;
    backgroundMusic.currentTime = trackPositionSeconds;
    updateTrackProgress();
    if (wasPlaying) {
      startPlaybackClock();
    }
  });

  backgroundMusic.addEventListener("play", updatePlaybackControl);
  backgroundMusic.addEventListener("playing", () => {
    musicStatus.textContent = "";
    startPlaybackClock();
    updatePlaybackControl();
  });
  backgroundMusic.addEventListener("loadeddata", updatePlaybackControl);
  backgroundMusic.addEventListener("pause", () => {
    pausePlaybackClock();
    updatePlaybackControl();
  });
  backgroundMusic.addEventListener("waiting", pausePlaybackClock);
  backgroundMusic.addEventListener("stalled", pausePlaybackClock);
  backgroundMusic.addEventListener("timeupdate", updateTrackProgress);
  backgroundMusic.addEventListener("ended", () => {
    if (backgroundMusic.ended) {
      completeCurrentTrack();
    }
  });
  backgroundMusic.addEventListener("error", () => {
    console.error("No se pudo cargar el archivo de música de fondo.");
    musicStatus.textContent = "No se pudo cargar esta canción.";
    updatePlaybackControl();
  });

  nextTrackButton.disabled = tracks.length < 2;
  musicTrackName.textContent = tracks[currentTrackIndex].title;
  updatePlaybackControl();
}

const albumVideos = albumRoot?.querySelectorAll(".album-item--video video") || [];

if (prefersReducedMotion) {
  albumVideos.forEach((video) => video.pause());
} else if ("IntersectionObserver" in window) {
  const videoObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (!entry.isIntersecting) {
        return;
      }

      observer.unobserve(entry.target);
      entry.target.autoplay = true;
      entry.target.play().catch((error) => {
        if (error instanceof DOMException && error.name === "AbortError") {
          return;
        }

        const video = entry.target;
        const contentId = video.dataset.contentId || "video";
        console.error(`No se pudo iniciar automáticamente ${contentId}.`, error);
        const status = document.createElement("p");
        status.className = "album-media-error";
        status.setAttribute("role", "status");
        status.textContent = `No se pudo iniciar ${contentId} automáticamente. Podés usar los controles para reproducirlo.`;
        video.closest(".memory-frame")?.append(status);
      });
    });
  }, { threshold: 0.15 });

  albumVideos.forEach((video) => videoObserver.observe(video));
} else if (albumVideos.length > 0) {
  console.error("La reproducción automática de videos requiere IntersectionObserver.");
  albumVideos.forEach((video) => {
    const status = document.createElement("p");
    status.className = "album-media-error";
    status.setAttribute("role", "status");
    status.textContent = "La reproducción automática no está disponible en este navegador; podés usar los controles.";
    video.closest(".memory-frame")?.append(status);
  });
}

const revealItems = document.querySelectorAll("[data-reveal]");

if ("IntersectionObserver" in window) {
  const revealObserver = new IntersectionObserver((entries, observer) => {
    entries.forEach((entry) => {
      if (entry.isIntersecting) {
        entry.target.classList.add("is-visible");
        observer.unobserve(entry.target);
      }
    });
  }, { threshold: 0.15 });

  revealItems.forEach((item) => revealObserver.observe(item));
} else {
  revealItems.forEach((item) => item.classList.add("is-visible"));
}

const feedback = document.querySelector(".closing__feedback");
const celebrateButton = document.querySelector(".celebrate-button");

function celebrate() {
  if (typeof window.confetti !== "function") {
    console.error("No se pudo cargar canvas-confetti desde el CDN.");
    if (feedback) {
      feedback.textContent = "No se pudo cargar el confeti, pero la celebración sigue.";
    }
    return;
  }

  window.confetti({
    particleCount: prefersReducedMotion ? 24 : 65,
    spread: 65,
    origin: { y: 0.72 },
    disableForReducedMotion: true
  });

  if (feedback) {
    feedback.textContent = "¡Sí, a festejar! ♥";
  }
}

function celebrateEntrance() {
  if (
    ENTRANCE_CONFETTI_PARTICLE_COUNT === 0
    && ENTRANCE_CONFETTI_SIDE_COUNT === 0
  ) {
    return;
  }

  if (typeof window.confetti !== "function") {
    console.error("No se pudo cargar canvas-confetti desde el CDN.");
    return;
  }

  const shapes = ["square", "circle", "star"];
  const options = {
    spread: 78,
    startVelocity: 30,
    shapes,
    disableForReducedMotion: true
  };

  if (ENTRANCE_CONFETTI_PARTICLE_COUNT > 0) {
    window.confetti({
      ...options,
      particleCount: ENTRANCE_CONFETTI_PARTICLE_COUNT,
      origin: { x: 0.5, y: 0.68 }
    });
  }

  if (ENTRANCE_CONFETTI_SIDE_COUNT > 0) {
    window.setTimeout(() => {
      window.confetti({
        ...options,
        particleCount: ENTRANCE_CONFETTI_SIDE_COUNT,
        angle: 60,
        spread: 55,
        origin: { x: 0, y: 0.72 }
      });
      window.confetti({
        ...options,
        particleCount: ENTRANCE_CONFETTI_SIDE_COUNT,
        angle: 120,
        spread: 55,
        origin: { x: 1, y: 0.72 }
      });
    }, ENTRANCE_CONFETTI_SIDE_DELAY_MS);
  }
}

if (celebrateButton) {
  celebrateButton.addEventListener("click", celebrate);
}
