const fs = require('node:fs');
const path = require('node:path');
const os = require('node:os');
const musicPath = path.join(os.homedir(), 'Music', 'Music for Me');
fs.mkdirSync(musicPath, { recursive: true });


const express = require('express');
const app = express();



app.get('/api/songs', function(req, res) {
    const files = fs.readdirSync(musicPath);

    const mp3files = files.filter(file =>
        file.toLowerCase().endsWith('.mp3')
    );

    const songs = mp3files.map(file => ({
        title: path.parse(file).name,
        src: `/music/${encodeURIComponent(file)}`
    }));

    res.json(songs);
});

app.use(express.static(path.join(__dirname, 'frontend')));
app.use('/music', express.static(musicPath));

function startServer(callback) {
    return app.listen(3000, '127.0.0.1', callback);
}

module.exports = { startServer };


