# Install BOOKVERSE 3D by Subin Khullar

## Run the complete edition on this computer

1. Extract **BOOKVERSE-3D-by-Subin-Khullar.zip**. Open the extracted folder containing `index.html`.
2. If you have Python 3, open a terminal in that folder and run the command for your platform.

   **Windows**

   ```powershell
   py -3 -m http.server 3000 --bind 127.0.0.1
   ```

   **macOS or Linux**

   ```sh
   python3 -m http.server 3000 --bind 127.0.0.1
   ```

3. Visit [http://localhost:3000/](http://localhost:3000/) in a modern browser. Keep the terminal open during initial setup. In Settings, check for **Offline shell installed**. Reload once and try using the library with the network disabled.
4. When offered, choose the browser's **Install** or **Install app** action. On iOS or iPadOS use Share and **Add to Home Screen** from the HTTPS site on that device. Installation prompts depend on the browser and its policies.
5. Stop the local server with Ctrl + C. Restart it on the same port for fresh installations, updates or missing cached assets.

## HTTPS hosting

Serve the extracted app directory from a dedicated HTTPS origin or subfolder on a static web server that serves JavaScript modules with a JavaScript MIME type, `.webmanifest` as a manifest and supports relative paths. Keep the directory structure intact. No backend or secret keys are necessary. Exclude personal backups from any deployed folder.

Use the same scheme, hostname, port and browser profile each time. Different origins have different IndexedDB libraries. The archive contains no personal records. To move the library, export and restore a JSON backup.

## Single-file edition

The single HTML file is in `dist/BOOKVERSE-3D.html`. It embeds CSS, modules, import worker, images, fonts and audio. Serve it over localhost or HTTPS for reliable browser storage. Some browsers allow opening it directly, while others block local files or restrict their storage. Direct `file://` access cannot install the full PWA. The modular PWA always needs a static server.

## Update or troubleshoot

Back up the library first. Replace the deployed app files together and refresh. Accept the update notice after saving open forms. Settings can refresh the offline cache. Clearing browser site data also removes the library. A browser in private mode may discard data when closed.

© Copyright 2027 Subin Khullar. All rights reserved.
