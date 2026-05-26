# CheFu Academy Desktop

Standalone Electron shell for CheFu Academy.

## Build Flow

1. Build the web renderer:

   ```bash
   cd ../CheFu-Academy-Web
   npm run build:standalone
   ```

   `npm run build:static` can be used later when every web route supports
   static export. Until then, the desktop app imports the local standalone Next
   server so it still does not depend on the hosted website URL.

2. Import the static renderer into this desktop app:

   ```bash
   cd ../CheFu-Academy-Desktop
   npm run import:web
   ```

3. Run or package the desktop app:

   ```bash
   npm install
   npm start
   npm run build
   ```

The main process loads `out/index.html` with `BrowserWindow.loadFile()` when a
static export is available. If the web app was built as a Next standalone app,
the desktop shell starts that bundled local server instead of loading the hosted
site.
Local `.env` files from the web app are intentionally stripped during import so
secrets are not packaged into the desktop installer.
The renderer runs with `contextIsolation: true`, `nodeIntegration: false`, and a preload bridge at `electron/preload.cjs`.

For development against a running Next dev server, start the web app on port
3000 and launch Electron with `ELECTRON_DEV_SERVER=1 npm start`.
