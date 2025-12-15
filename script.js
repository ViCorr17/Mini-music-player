const tracks = [
  {
    title: "Midnight Dreams",
    artist: "Luna Echo",
    duration: 234,
    albumArt:
      "https://images.unsplash.com/photo-1493225457124-a3eb161ffa5f?w=400&h=400&fit=crop",
  },
  {
    title: "Ocean Waves",
    artist: "Coastal Beats",
    duration: 198,
    albumArt:
      "https://images.unsplash.com/photo-1459749411175-04bf5292ceea?w=400&h=400&fit=crop",
  },
  {
    title: "City Lights",
    artist: "Neon Pulse",
    duration: 267,
    albumArt:
      "https://images.unsplash.com/photo-1514525253161-7a46d19cd819?w=400&h=400&fit=crop",
  },
];

const albumImage = document.getElementById("album-image");
const albumGlow = document.getElementById("album-glow");
const trackTitle = document.getElementById("track-title");
const trackArtist = document.getElementById("track-artist");
const currentTimeLabel = document.getElementById("current-time");
const totalTimeLabel = document.getElementById("total-time");
const progressBar = document.getElementById("progress-bar");
const progressFill = document.getElementById("progress-fill");
const playBtn = document.getElementById("play-btn");
const playIcon = document.getElementById("play-icon");
const pauseIcon = document.getElementById("pause-icon");
const prevBtn = document.getElementById("prev-btn");
const nextBtn = document.getElementById("next-btn");
const skipBackBtn = document.getElementById("skip-back-10");
const skipForwardBtn = document.getElementById("skip-forward-10");
const muteBtn = document.getElementById("mute-btn");
const volumeOn = document.getElementById("volume-on");
const volumeOff = document.getElementById("volume-off");
const volumeSlider = document.getElementById("volume-slider");
const playerCard = document.getElementById("player-card");

let currentTrackIndex = 0;
let isPlaying = false;
let isMuted = false;
let progress = 0; // percentage 0-100
let rafId = null;
let lastTimestamp = null;
let previousVolume = volumeSlider.value;

function formatTime(seconds) {
  const mins = Math.floor(seconds / 60);
  const secs = Math.floor(seconds % 60);
  return `${mins}:${secs.toString().padStart(2, "0")}`;
}

function renderTrack(index) {
  const track = tracks[index];
  albumImage.src = track.albumArt;
  albumImage.alt = track.title;
  albumGlow.style.backgroundImage = `url(${track.albumArt})`;
  trackTitle.textContent = track.title;
  trackArtist.textContent = track.artist;
  totalTimeLabel.textContent = formatTime(track.duration);
  setProgress(0);
}

function setProgress(value) {
  progress = Math.max(0, Math.min(100, value));
  progressFill.style.width = `${progress}%`;
  const track = tracks[currentTrackIndex];
  const secondsElapsed = (progress / 100) * track.duration;
  currentTimeLabel.textContent = formatTime(secondsElapsed);
}

function togglePlay() {
  isPlaying = !isPlaying;
  playIcon.style.display = isPlaying ? "none" : "block";
  pauseIcon.style.display = isPlaying ? "block" : "none";
  playerCard.classList.toggle("is-playing", isPlaying);
  if (isPlaying) {
    startTimer();
  } else {
    stopTimer();
  }
}

function startTimer() {
  stopTimer();
  lastTimestamp = null;
  const tick = (timestamp) => {
    if (!isPlaying) return;
    if (lastTimestamp === null) lastTimestamp = timestamp;
    const elapsedSeconds = (timestamp - lastTimestamp) / 1000;
    lastTimestamp = timestamp;

    const track = tracks[currentTrackIndex];
    const delta = (elapsedSeconds / track.duration) * 100;
    const nextProgress = progress + delta;

    if (nextProgress >= 100) {
      handleNext(true);
      return;
    }

    setProgress(nextProgress);
    rafId = requestAnimationFrame(tick);
  };
  rafId = requestAnimationFrame(tick);
}

function stopTimer() {
  if (rafId) {
    cancelAnimationFrame(rafId);
    rafId = null;
  }
  lastTimestamp = null;
}

function handlePrev() {
  currentTrackIndex =
    currentTrackIndex === 0 ? tracks.length - 1 : currentTrackIndex - 1;
  renderTrack(currentTrackIndex);
  if (isPlaying) startTimer();
}

function handleNext(keepPlaying = false) {
  currentTrackIndex =
    currentTrackIndex === tracks.length - 1 ? 0 : currentTrackIndex + 1;
  renderTrack(currentTrackIndex);
  if (isPlaying || keepPlaying) {
    isPlaying = true;
    playIcon.style.display = "none";
    pauseIcon.style.display = "block";
    playerCard.classList.add("is-playing");
    startTimer();
  } else {
    stopTimer();
  }
}

function handleProgressClick(event) {
  const rect = progressBar.getBoundingClientRect();
  const percent = ((event.clientX - rect.left) / rect.width) * 100;
  setProgress(percent);
  if (isPlaying) startTimer();
}

function skipSeconds(deltaSeconds) {
  const track = tracks[currentTrackIndex];
  const currentSeconds = (progress / 100) * track.duration;
  const nextSeconds = Math.max(0, Math.min(track.duration, currentSeconds + deltaSeconds));
  const nextPercent = (nextSeconds / track.duration) * 100;
  setProgress(nextPercent);
  if (isPlaying) startTimer();
}

function toggleMute() {
  const currentVolume = volumeSlider.value;
  const shouldUnmute = isMuted || currentVolume === "0";

  if (shouldUnmute) {
    isMuted = false;
    volumeSlider.value = previousVolume || "75";
    volumeOn.style.display = "block";
    volumeOff.style.display = "none";
  } else {
    previousVolume = currentVolume || "75";
    isMuted = true;
    volumeSlider.value = "0";
    volumeOn.style.display = "none";
    volumeOff.style.display = "block";
  }
}

playBtn.addEventListener("click", togglePlay);
prevBtn.addEventListener("click", handlePrev);
nextBtn.addEventListener("click", handleNext);
skipBackBtn.addEventListener("click", () => skipSeconds(-10));
skipForwardBtn.addEventListener("click", () => skipSeconds(10));
progressBar.addEventListener("click", handleProgressClick);
muteBtn.addEventListener("click", toggleMute);

volumeSlider.addEventListener("input", (e) => {
  const value = Number(e.target.value);
  if (value === 0) {
    isMuted = true;
    volumeOn.style.display = "none";
    volumeOff.style.display = "block";
  } else {
    isMuted = false;
    previousVolume = String(value);
    volumeOn.style.display = "block";
    volumeOff.style.display = "none";
  }
});

// Initial render
renderTrack(currentTrackIndex);
