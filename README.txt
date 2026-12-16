UNIVERSUM — A little interactive celestial website

HOW TO OPEN LOCALLY
1. Extract the UNIVERSUM folder from the ZIP.
2. Open index.html in a browser.

SHARED WRITING (GitHub Pages / online)
By default writing is only saved in the visitor's browser.
To let EVERYONE read and write the same text:

1. Create a free account at https://jsonbin.io
2. Click "Create Bin" (you can leave it empty) and copy the Bin ID
3. Go to API Keys and copy your Master Key
4. Open assets/script.js
5. Near the top, replace:
     PASTE_YOUR_BIN_ID_HERE   → your Bin ID
     PASTE_YOUR_API_KEY_HERE  → your Master Key
6. Commit and push to GitHub

After that, the Save buttons store text online so every visitor sees the same content.
(Until you add the keys, it still falls back to local-only saving.)

INTERACTIVE STARFIELD
• Random faint stars fill the background.
• Saved text becomes brighter golden stars.
• Click a bright star → star-shaped bubble shows the text.
• Some bright stars connect into constellation lines.

PAGES
- Home, Memories, Reasons, Letters, Tomorrow, The heart

NOTES
- Works offline (localStorage fallback).
- With JSONBin configured, writing is shared for all visitors.
- Keep your API key private if possible; for a small personal site the risk is low.
