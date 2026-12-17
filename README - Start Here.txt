ANIMEHUB - OFFLINE EDITION
==========================

HOW TO OPEN THE SITE ON A WINDOWS LAPTOP
----------------------------------------
1. Plug in the USB drive.
2. Open the "Anime" folder.
3. Double-click "START AnimeHub.bat".
   The site opens in your default browser. No installation, no PHP and no
   MySQL needed. The anime catalog is built into the USB, so browsing works
   offline; an internet connection is needed only to stream the videos.

   Alternative: double-click "Open AnimeHub.html" - it works in any browser
   on Windows, Linux or macOS.

LOGIN DETAILS
-------------
Admin panel : username  1234   password  1234
Demo user   : email     test@example.com   password  test123

You can also create your own account with the Sign Up page.

WHERE IS MY DATA SAVED?
-----------------------
Your changes (new anime, users, edits) are stored in the browser on that
laptop. They do NOT automatically move with the USB drive.

To move your changes to another laptop:
- Log in as admin, open the Admin Dashboard.
- Click "Export data" and save animehub-data.json in this Anime folder.
- On the other laptop, log in as admin and click "Import data", then pick
  that JSON file.

The "Reset demo data" button restores the original content.

MIRURO (ANIME TITLES + STREAMING)
---------------------------------
- The Home, Anime List and Dashboard pages show a searchable catalog of
  10,000 real Miruro anime titles (baked into the USB, no API needed).
- Type in the search box to filter titles, or change A-Z / Z-A sorting.
- Click any title and its watch page opens directly on Miruro, where the
  video streams. An internet connection is required for streaming.
- "Open Miruro" in the navigation opens the Miruro home page.

This site does not store any files on its server. All contents are provided
by non-affiliated third parties.

FILES
-----
START AnimeHub.bat     Windows launcher (double-click this)
Open AnimeHub.html     Universal browser launcher
AnimeHub-Offline\      The website itself (index.html + assets)
AnimeHub-2\            The original PHP/MySQL source project (unchanged)
