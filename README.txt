HARIKRISHNAN R. & ATHIRA GIREESH — WEDDING INVITATION WEBSITE
=============================================================
Wedding: Friday, 29 January 2027 (Muhurtham 12:14 PM – 12:38 PM), Sunstar Convention Center, Pala

FOLDER
  index.html                         the whole website (HTML + CSS + JS)
  assets/images/                     backgrounds, chapter posters, lotus, link-preview image
  assets/video/                      the 5 videos (lotus-reveal, haldi, mehendi, wedding, reception)
  vidssave.com Mahadev theme music LOW.mp4   background music (unchanged)
  google-apps-script.gs              optional RSVP -> Google Sheet connector

DEPLOY ON VERCEL (no build step)
  Import the folder (or drag-and-drop it) as a project, Framework Preset "Other".

BEFORE SHARING THE LINK
  1. Videos are already in assets/video/ (replace a file with the same name to change it).
  2. Link-preview domain: index.html uses https://harikrishnan-athira-1.vercel.app/ in the
     canonical / og:url / og:image / twitter tags. If your Vercel address is different,
     search index.html for "harikrishnan-athira-1.vercel.app" and replace it (7 places).
  3. RSVP: follow the steps in google-apps-script.gs, then paste the /exec URL into
     RSVP_SHEET_ENDPOINT in index.html. Until then the form shows its thank-you message
     but sends nothing.
  4. Google Maps buttons are venue-name searches. For exact pins, replace the
     google.com/maps/search links in index.html with the shared location links.

EDITING TEXT
  All copy is plain text in index.html. Event dates/venues appear in the four chapter
  sections (#celeb-haldi ... #celeb-reception), the "Travel & Venue" section, the
  countdown (weddingDate in the script) and the page metadata.
