const { app, BrowserWindow } = require('electron');
const { startServer } = require('./backend');
const path = require('node:path');


app.whenReady().then(function() {
    startServer(function() {
        const win = new BrowserWindow({
            width: 400,
            height: 520,
            alwaysOnTop: true,
            autoHideMenuBar: true,
            titleBarStyle: 'hidden',
            titleBarOverlay: {
            color: '#f4f0fa',
            symbolColor: '#604e77',
            height: 32,
            icon: path.join(__dirname, 'frontend', 'icon.ico'),
},
resizable: false
        });

        win.loadURL('http://127.0.0.1:3000');
    });
});

app.on('window-all-closed', () => app.quit());