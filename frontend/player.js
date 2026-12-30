// Frontend: connects the interface to the HTML audio player and backend API.

// DOM references: store interface elements once so they can be reused.
const player = document.getElementById('player');
const playButton = document.getElementById('playButton');
const prevButton = document.getElementById('prevButton');
const nextButton = document.getElementById('nextButton');
const volumeSlider = document.getElementById('volumeSlider');
const progressSlider = document.getElementById('progress');
const currentTimeLabel = document.getElementById('currentTime');
const durationLabel = document.getElementById('duration');
const songTitle = document.getElementById('songTitle');
const mascot = document.querySelector('.mascot');

// Application state: songs come from the backend, not a hard-coded list.
let songs = [];
let currentIndex = 0;

/**
 * Convert a time in seconds into a readable mm:ss format.
 * Example: 125 seconds becomes "2:05".
 */
function formatTime(seconds) {
    if (!Number.isFinite(seconds) || seconds < 0) {
        return '0:00';
    }

    const minutes = Math.floor(seconds / 60);
    const remainingSeconds = Math.floor(seconds % 60);
    return `${minutes}:${String(remainingSeconds).padStart(2, '0')}`;
}

/**
 * Load a song by its zero-based position in the playlist.
 * Loading a new song resets the progress and updates the song title.
 */
function loadSong(index) {
    if (index < 0 || index >= songs.length) {
        return;
    }

    currentIndex = index;
    const song = songs[currentIndex];

    player.src = song.src;
    songTitle.textContent = song.title;
    progressSlider.value = 0;
    currentTimeLabel.textContent = '0:00';
    durationLabel.textContent = '0:00';
    player.load();
}

// Start playback and handle errors without breaking the rest of the interface.
function playCurrentSong() {
    if (songs.length === 0) {
        return;
    }

    player.play().catch(function (error) {
        console.error('Could not play the song:', error);
    });
}

// The same button starts or pauses playback, depending on the actual audio state.
function togglePlayback() {
    if (player.paused) {
        playCurrentSong();
    } else {
        player.pause();
    }
}

/**
 * Move forward or backward through the playlist.
 * The modulo operator makes the index wrap around at both ends.
 */
function changeSong(offset) {
    if (songs.length === 0) {
        return;
    }

    const nextIndex = (currentIndex + offset + songs.length) % songs.length;
    loadSong(nextIndex);
    playCurrentSong();
}

function nextSong() {
    changeSong(1);
}

function previousSong() {
    changeSong(-1);
}

// Keep button text and the mascot animation in sync with audio events.
function onPlaybackStarted() {
    playButton.textContent = 'Pause';
    mascot.classList.add('playing');
}

function onPlaybackPaused() {
    playButton.textContent = 'Play';
    mascot.classList.remove('playing');
}

// Convert playback time to a percentage for the progress slider.
function updateProgress() {
    if (Number.isFinite(player.duration) && player.duration > 0) {
        progressSlider.value = (player.currentTime / player.duration) * 100;
    }

    currentTimeLabel.textContent = formatTime(player.currentTime);
}

// Convert the slider percentage back into seconds to seek within the song.
function seekToPosition() {
    if (Number.isFinite(player.duration) && player.duration > 0) {
        player.currentTime = (Number(progressSlider.value) / 100) * player.duration;
    }
}

// Audio volume ranges from 0 to 1; the slider ranges from 0 to 100.
function updateVolume() {
    player.volume = Number(volumeSlider.value) / 100;
}

// The song duration becomes available when its metadata is loaded.
function updateDuration() {
    durationLabel.textContent = formatTime(player.duration);
}

/**
 * Request the latest playlist from the backend.
 * Wait for the JSON response before loading the first song.
 */
async function fetchSongs() {
    try {
        const response = await fetch('/api/songs');

        if (!response.ok) {
            throw new Error(`HTTP ${response.status}`);
        }

        songs = await response.json();

        if (songs.length === 0) {
            songTitle.textContent = 'No songs found';
            return;
        }

        loadSong(0);
    } catch (error) {
        console.error('Could not load the playlist:', error);
        songTitle.textContent = 'Unable to load songs';
    }
}

// Register UI events once. Each event calls a small, named function.
playButton.addEventListener('click', togglePlayback);
nextButton.addEventListener('click', nextSong);
prevButton.addEventListener('click', previousSong);
volumeSlider.addEventListener('input', updateVolume);
progressSlider.addEventListener('input', seekToPosition);

// Register audio events to update the interface and continue the playlist.
player.addEventListener('play', onPlaybackStarted);
player.addEventListener('pause', onPlaybackPaused);
player.addEventListener('timeupdate', updateProgress);
player.addEventListener('loadedmetadata', updateDuration);
player.addEventListener('ended', nextSong);

// Initialize the app with the saved music library.
fetchSongs();
