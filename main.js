// Electron main process: starts the backend and manages the desktop window.
const { app, BrowserWindow, dialog } = require('electron');
const path = require('node:path');
const { startServer, HOST, PORT } = require('./backend');

let mainWindow;

/**
 * Create the compact, always-on-top music player window.
 * The renderer displays our existing HTML, CSS and JavaScript.
 */
function createMainWindow() {
    mainWindow = new BrowserWindow({
        width: 400,
        height: 520,
        alwaysOnTop: true,
        autoHideMenuBar: true,
        titleBarStyle: 'hidden',
        titleBarOverlay: {
            color: '#f4f0fa',
            symbolColor: '#604e77',
            height: 32
        },
        icon: path.join(__dirname, 'frontend', 'icon.ico'),
        resizable: false,
        webPreferences: {
            // Keep Node.js isolated from the webpage for security.
            contextIsolation: true,
            nodeIntegration: false,
            sandbox: true
        }
    });

    // Load the frontend from the local server instead of a browser tab.
    mainWindow.loadURL(`http://${HOST}:${PORT}`);

    mainWindow.on('closed', function () {
        mainWindow = null;
    });
}

// Wait for Electron and the backend to be ready before opening the window.
app.whenReady().then(function () {
    startServer(function (error) {
        if (error) {
            dialog.showErrorBox('Music for Me', 'Could not start the local server. Close any other running instance and try again.');
            console.error(error);
            app.quit();
            return;
        }

        createMainWindow();
    });
});

// Closing the last window also stops the app and its backend.
app.on('window-all-closed', function () {
    app.quit();
});
