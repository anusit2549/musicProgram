// Backend: provides the local music library and serves the player interface.
const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const express = require('express');

const HOST = '127.0.0.1';
const PORT = 3000;
const frontendPath = path.join(__dirname, 'frontend');

// Store songs outside the application so they survive updates and reinstalls.
const musicPath = path.join(os.homedir(), 'Music', 'Music for Me');
fs.mkdirSync(musicPath, { recursive: true });

const app = express();

/**
 * Read the current music folder and build a playlist for the frontend.
 * The filename becomes the display title; the encoded URL is used for playback.
 */
function getSongs() {
    const entries = fs.readdirSync(musicPath, { withFileTypes: true });

    return entries
        .filter(entry => entry.isFile() && entry.name.toLowerCase().endsWith('.mp3'))
        .map(entry => ({
            title: path.parse(entry.name).name,
            src: `/music/${encodeURIComponent(entry.name)}`
        }));
}

// API endpoint: scan the folder again on every request to include new songs.
app.get('/api/songs', function (req, res) {
    try {
        res.json(getSongs());
    } catch (error) {
        console.error('Could not read the music library:', error);
        res.status(500).json({ error: 'Could not read the music library.' });
    }
});

// Serve the frontend files and local MP3s from the same server.
app.use(express.static(frontendPath));
app.use('/music', express.static(musicPath));

/**
 * Start the server on localhost. Electron calls this when the app is ready.
 * Binding to 127.0.0.1 prevents access from other devices on the network.
 */
function startServer(callback) {
    return app.listen(PORT, HOST, callback);
}

module.exports = { startServer, HOST, PORT };
