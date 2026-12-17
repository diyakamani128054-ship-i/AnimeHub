/* AnimeHub - Offline Edition
   Everything runs in the browser. No server, no installation. */
(function () {
    'use strict';

    var DB_KEY = 'animehub_offline_db_v1';
    var SESSION_KEY = 'animehub_offline_session_v1';
    var SEANIME_KEY = 'animehub_library_url_v1';
    var SEANIME_DEFAULT = 'https://miruro.ro/';

    var memoryStore = {};
    var db = null;
    var flash = null;
    var formState = {};

    /* ---------- storage (falls back if the browser blocks localStorage on file://) ---------- */

    function readStore(key) {
        try {
            var value = localStorage.getItem(key);
            return value === null ? null : value;
        } catch (e) {
            return Object.prototype.hasOwnProperty.call(memoryStore, key) ? memoryStore[key] : null;
        }
    }

    function writeStore(key, value) {
        try {
            localStorage.setItem(key, value);
        } catch (e) {
            memoryStore[key] = value;
        }
    }

    function removeStore(key) {
        try {
            localStorage.removeItem(key);
        } catch (e) {
            delete memoryStore[key];
        }
    }

    /* ---------- seed data (same content as database/animehub_db.sql) ---------- */

    function seedData() {
        return {
            admin: [
                { id: 1, username: '1234', password: '1234' }
            ],
            users: [
                { id: 1, name: 'Test User', email: 'test@example.com', password: 'test123', created_at: '2026-11-13 10:00:00' }
            ],
            anime: [
                { id: 1, title: 'Naruto', genre: 'Action, Adventure', description: 'Naruto Uzumaki, a young ninja who seeks recognition from his peers and dreams of becoming the Hokage, the leader of his village.', image: 'default.jpg', created_at: '2026-11-13 11:00:00' },
                { id: 2, title: 'Attack on Titan', genre: 'Action, Dark Fantasy', description: 'In a world where humanity lives inside cities surrounded by enormous walls due to the Titans, gigantic humanoid creatures, a young boy vows to destroy them all.', image: 'default.jpg', created_at: '2026-11-14 11:00:00' },
                { id: 3, title: 'Death Note', genre: 'Thriller, Supernatural', description: 'A high school student discovers a supernatural notebook that allows him to kill anyone by writing their name in it while picturing their face.', image: 'default.jpg', created_at: '2026-11-15 11:00:00' },
                { id: 4, title: 'My Hero Academia', genre: 'Action, Superhero', description: "A boy born without superpowers in a world where they are the norm dreams of becoming the greatest hero. He is scouted by the world's best hero who shares his powers with him.", image: 'default.jpg', created_at: '2026-11-16 11:00:00' },
                { id: 5, title: 'Demon Slayer', genre: 'Action, Supernatural', description: 'A young boy becomes a demon slayer after his family is slaughtered and his younger sister is turned into a demon. He sets out to find a cure for her.', image: 'default.jpg', created_at: '2026-11-17 11:00:00' },
                { id: 6, title: 'One Piece', genre: 'Action, Adventure', description: 'Monkey D. Luffy sets out on a journey to find the legendary treasure One Piece and become the King of the Pirates.', image: 'default.jpg', created_at: '2026-11-18 11:00:00' }
            ]
        };
    }

    function loadDB() {
        var raw = readStore(DB_KEY);
        if (raw) {
            try {
                var parsed = JSON.parse(raw);
                if (parsed && Array.isArray(parsed.anime) && Array.isArray(parsed.users) && Array.isArray(parsed.admin)) {
                    // Always keep the current admin credentials, even for data saved by an older version
                    parsed.admin = [{ id: 1, username: '1234', password: '1234' }];
                    writeStore(DB_KEY, JSON.stringify(parsed));
                    return parsed;
                }
            } catch (e) { /* fall through to fresh seed */ }
        }
        var fresh = seedData();
        writeStore(DB_KEY, JSON.stringify(fresh));
        return fresh;
    }

    function saveDB() {
        writeStore(DB_KEY, JSON.stringify(db));
    }

    function getSession() {
        var raw = readStore(SESSION_KEY);
        if (!raw) return null;
        try { return JSON.parse(raw); } catch (e) { return null; }
    }

    function setSession(session) { writeStore(SESSION_KEY, JSON.stringify(session)); }
    function clearSession() { removeStore(SESSION_KEY); }

    function getMiruroURL() {
        var url = readStore(SEANIME_KEY);
        if (!url || !/^https?:\/\//i.test(url) || url.indexOf('localhost:43211') !== -1) return SEANIME_DEFAULT;
        return url;
    }

    function setMiruroURL(url) { writeStore(SEANIME_KEY, url); }

    /* ---------- helpers ---------- */

    function esc(value) {
        return String(value === null || value === undefined ? '' : value).replace(/[&<>"']/g, function (c) {
            return { '&': '&amp;', '<': '&lt;', '>': '&gt;', '"': '&quot;', "'": '&#39;' }[c];
        });
    }

    function pad(n) { return n < 10 ? '0' + n : String(n); }

    function nowStamp() {
        var d = new Date();
        return d.getFullYear() + '-' + pad(d.getMonth() + 1) + '-' + pad(d.getDate()) + ' ' +
               pad(d.getHours()) + ':' + pad(d.getMinutes()) + ':' + pad(d.getSeconds());
    }

    function fmtDate(value) {
        var d = new Date(String(value || '').replace(' ', 'T'));
        if (isNaN(d.getTime())) return String(value || '');
        return d.toLocaleDateString('en-US', { month: 'short', day: '2-digit', year: 'numeric' });
    }

    function nextId(list) {
        return list.reduce(function (max, item) { return Math.max(max, Number(item.id) || 0); }, 0) + 1;
    }

    function sortedAnime() {
        return db.anime.slice().sort(function (a, b) {
            return String(b.created_at).localeCompare(String(a.created_at));
        });
    }

    function sortedUsers() {
        return db.users.slice().sort(function (a, b) {
            return String(b.created_at).localeCompare(String(a.created_at));
        });
    }

    function setFlash(type, text) { flash = { type: type, text: text }; }

    function navigate(path, params) {
        var hash = '#/' + path;
        if (params) hash += '?' + new URLSearchParams(params).toString();
        location.hash = hash;
    }

    function currentRoute() {
        var raw = location.hash.replace(/^#\/?/, '') || 'home';
        var parts = raw.split('?');
        return { path: parts[0] || 'home', params: new URLSearchParams(parts[1] || '') };
    }

    /* ---------- layout ---------- */

    function navHtml(session) {
        var links;
        if (session && session.type === 'admin') {
            links = '<li><a href="#/admin/dashboard">Dashboard</a></li>' +
                    '<li><a href="#/admin/users">Users</a></li>' +
                    '<li><a href="#/admin/anime">Add Anime</a></li>' +
                    '<li><a href="' + esc(getMiruroURL()) + '" target="_blank" rel="noopener">Miruro</a></li>' +
                    '<li><a href="#/admin/logout" class="btn-nav">Logout</a></li>';
        } else if (session && session.type === 'user') {
            links = '<li><a href="#/home">Home</a></li>' +
                    '<li><a href="#/about">About</a></li>' +
                    '<li><a href="#/anime">Anime List</a></li>' +
                    '<li><a href="' + esc(getMiruroURL()) + '" target="_blank" rel="noopener">Miruro</a></li>' +
                    '<li><a href="#/dashboard">Dashboard</a></li>' +
                    '<li><a href="#/logout" class="btn-nav">Logout</a></li>';
        } else {
            links = '<li><a href="#/home">Home</a></li>' +
                    '<li><a href="#/about">About</a></li>' +
                    '<li><a href="#/anime">Anime List</a></li>' +
                    '<li><a href="' + esc(getMiruroURL()) + '" target="_blank" rel="noopener">Miruro</a></li>' +
                    '<li><a href="#/login" class="btn-nav">Login</a></li>' +
                    '<li><a href="#/signup" class="btn-nav btn-signup">Sign Up</a></li>';
        }
        return '<nav class="navbar"><div class="nav-container">' +
            '<a href="#/home" class="nav-logo">🎌 AnimeHub</a>' +
            '<button class="nav-toggle" id="navToggle" aria-label="Toggle navigation">☰</button>' +
            '<ul class="nav-links" id="navLinks">' + links + '</ul>' +
            '</div></nav>';
    }

    function footerHtml() {
        return '<footer class="footer"><div class="footer-container">' +
            '<p>&copy; ' + new Date().getFullYear() + ' AnimeHub. All rights reserved.</p>' +
            '<p>Made with ❤️ for anime fans · Offline Edition</p>' +
            '</div></footer>';
    }

    function alertHtml() {
        if (!flash) return '';
        return '<div class="alert alert-' + (flash.type === 'error' ? 'error' : 'success') + '">' + esc(flash.text) + '</div>';
    }

    function animeCard(item, short) {
        var description = String(item.description || '');
        if (short && description.length > 100) description = description.substring(0, 100) + '...';
        return '<div class="anime-card"><div class="anime-card-image">🎬</div>' +
            '<div class="anime-card-body"><h3>' + esc(item.title) + '</h3>' +
            '<span class="genre">' + esc(item.genre) + '</span>' +
            '<p>' + esc(description) + '</p></div></div>';
    }

    function emptyState(message) {
        return '<div class="empty-state"><div class="icon">📭</div><p>' + esc(message) + '</p></div>';
    }

    /* ---------- Miruro title catalog (static, bundled with the site) ---------- */

    var catalogState = { query: '', shown: 60, sort: 'az' };

    function getCatalog() {
        return (window.MIRURO_CATALOG && Array.isArray(window.MIRURO_CATALOG.titles))
            ? window.MIRURO_CATALOG.titles : [];
    }

    function catalogMatches() {
        var q = catalogState.query.trim().toLowerCase();
        var list = getCatalog().filter(function (item) {
            return !q || String(item.t).toLowerCase().indexOf(q) !== -1;
        });
        if (catalogState.sort === 'za') {
            list = list.slice().sort(function (a, b) {
                return String(b.t).toLowerCase().localeCompare(String(a.t).toLowerCase());
            });
        }
        return list;
    }

    function catalogCard(item) {
        var cover = item.img
            ? '<img src="' + esc(item.img) + '" alt="' + esc(item.t) + '" loading="lazy">'
            : '<span class="catalog-letter">' + esc(String(item.t).charAt(0).toUpperCase()) + '</span>';
        var badge = item.st ? '<span class="catalog-status">' + esc(item.st) + '</span>' : '';
        return '<a class="catalog-card" href="' + esc(item.u) + '" target="_blank" rel="noopener" title="Watch ' + esc(item.t) + ' on Miruro">' +
            '<div class="catalog-cover">' + cover + badge + '</div>' +
            '<div class="catalog-info"><h3>' + esc(item.t) + '</h3><span>Watch on Miruro →</span></div></a>';
    }

    function catalogResultsHtml() {
        var matches = catalogMatches();
        var page = matches.slice(0, catalogState.shown);
        var html = '<p class="catalog-count">Showing ' + page.length + ' of ' + matches.length.toLocaleString() + ' titles' +
            (catalogState.query ? ' for “' + esc(catalogState.query) + '”' : '') + '</p>';
        html += page.length
            ? '<section class="catalog-grid">' + page.map(catalogCard).join('') + '</section>'
            : emptyState('No anime found. Try another search.');
        if (page.length < matches.length) {
            html += '<div class="catalog-more"><button type="button" class="btn btn-primary" id="catalogMoreBtn">Load more titles</button></div>';
        }
        return html;
    }

    function refreshCatalog() {
        var box = document.getElementById('catalogResults');
        if (box) box.innerHTML = catalogResultsHtml();
    }

    function miruroCatalog() {
        return '<section class="catalog-section">' +
            '<div class="admin-bar"><h1>🎬 Miruro Anime Library</h1>' +
            '<a href="' + esc(getMiruroURL()) + '" target="_blank" rel="noopener" class="btn btn-primary">Open Miruro ↗</a></div>' +
            '<p>Browse <strong>' + getCatalog().length.toLocaleString() + '</strong> anime titles. Click any title to watch it directly on Miruro.</p>' +
            '<p class="catalog-disclaimer">This site does not store any files on its server. All contents are provided by non-affiliated third parties.</p>' +
            '<div class="catalog-toolbar">' +
            '<input type="search" id="catalogSearch" placeholder="Search anime titles..." value="' + esc(catalogState.query) + '">' +
            '<select id="catalogSort" aria-label="Sort titles">' +
            '<option value="az"' + (catalogState.sort === 'az' ? ' selected' : '') + '>A – Z</option>' +
            '<option value="za"' + (catalogState.sort === 'za' ? ' selected' : '') + '>Z – A</option></select>' +
            '</div>' +
            '<div id="catalogResults">' + catalogResultsHtml() + '</div>' +
            '</section>';
    }

    /* ---------- pages ---------- */

    function pageHome() {
        return '<section class="hero"><h1>Welcome to AnimeHub 🎌</h1>' +
            '<p>Discover your next favorite show from the Miruro catalog. Browse thousands of real anime titles and stream any of them directly on Miruro.</p>' +
            '<div class="hero-buttons"><a href="#/anime" class="btn btn-primary">Browse Anime Titles</a>' +
            '<a href="' + esc(getMiruroURL()) + '" target="_blank" rel="noopener" class="btn btn-secondary">Open Miruro ↗</a></div></section>' +
            '<div class="section-title"><h2>Why AnimeHub?</h2><p>Discover what makes us special</p></div>' +
            '<section class="features">' +
            '<div class="feature-card"><div class="icon">📚</div><h3>Miruro Catalog</h3><p>Browse thousands of real Miruro anime titles. Click one to watch it on Miruro.</p></div>' +
            '<div class="feature-card"><div class="icon">👤</div><h3>User Accounts</h3><p>Create your account to get a personalized dashboard and track your favorite anime.</p></div>' +
            '<div class="feature-card"><div class="icon">⚡</div><h3>Simple &amp; Fast</h3><p>Clean and easy-to-use interface. Find what you\'re looking for in seconds.</p></div>' +
            '</section>' +
            '<div class="section-title"><h2>Miruro Anime Titles</h2><p>Search the catalog and click any title to stream on Miruro</p></div>' +
            miruroCatalog();
    }

    function pageAbout() {
        return '<div class="page-header"><h1>About AnimeHub</h1><p>Learn more about our project</p></div>' +
            '<section class="about-section"><h2>What is AnimeHub?</h2>' +
            '<p>AnimeHub is a simple anime information website built as a college project. It allows users to browse anime titles, create accounts, and explore various anime series with their descriptions and genres.</p>' +
            '<p>This offline edition runs straight from a USB drive using HTML, CSS and JavaScript. Your local data is stored in this browser, so no server or installation is needed for the site itself.</p>' +
            '<p>The anime titles shown here come from <strong>Miruro</strong>. Clicking a title opens its watch page on Miruro, where the video streams. An internet connection is required.</p>' +
            '<p>This site does not store any files on its server. All contents are provided by non-affiliated third parties.</p>' +
            '<p>The admin panel (username <strong>1234</strong>, password <strong>1234</strong>) lets you manage the local demo data.</p>' +
            '</section>';
    }

    function pageAnime() {
        return '<div class="page-header"><h1>Anime Collection 🎬</h1><p>Search real Miruro titles. Click any title to stream it on Miruro.</p></div>' +
            miruroCatalog();
    }

    function pageLogin() {
        return '<div class="form-container"><h2>User Login</h2>' + alertHtml() +
            '<form id="loginForm">' +
            '<div class="form-group"><label for="email">Email Address</label><input type="email" id="email" placeholder="Enter your email" required value="' + esc(formState.email || '') + '"></div>' +
            '<div class="form-group"><label for="password">Password</label><input type="password" id="password" placeholder="Enter your password" required></div>' +
            '<button type="submit" class="form-btn">Login</button></form>' +
            '<p class="form-footer">Don\'t have an account? <a href="#/signup">Sign up here</a></p>' +
            '<p class="form-footer" style="margin-top: 10px;"><a href="#/admin/login">Admin Login →</a></p></div>';
    }

    function pageSignup() {
        return '<div class="form-container"><h2>Create Account</h2>' + alertHtml() +
            '<form id="signupForm">' +
            '<div class="form-group"><label for="name">Full Name</label><input type="text" id="name" placeholder="Enter your name" required value="' + esc(formState.name || '') + '"></div>' +
            '<div class="form-group"><label for="email">Email Address</label><input type="email" id="email" placeholder="Enter your email" required value="' + esc(formState.email || '') + '"></div>' +
            '<div class="form-group"><label for="password">Password</label><input type="password" id="password" placeholder="At least 6 characters" required></div>' +
            '<div class="form-group"><label for="confirm_password">Confirm Password</label><input type="password" id="confirm_password" placeholder="Re-enter password" required></div>' +
            '<button type="submit" class="form-btn">Sign Up</button></form>' +
            '<p class="form-footer">Already have an account? <a href="#/login">Login here</a></p></div>';
    }

    function pageDashboard(session) {
        return '<div class="dashboard-header"><h1>Welcome, ' + esc(session.name) + '! 👋</h1>' +
            '<p>Here\'s what\'s happening on AnimeHub today.</p></div>' + alertHtml() +
            '<div class="stats-grid">' +
            '<div class="stat-card"><div class="stat-number">' + db.anime.length + '</div><div class="stat-label">Total Anime</div></div>' +
            '<div class="stat-card"><div class="stat-number">' + db.users.length + '</div><div class="stat-label">Registered Users</div></div>' +
            '<div class="stat-card"><div class="stat-number">🎌</div><div class="stat-label">Your Dashboard</div></div>' +
            '</div>' +
            '<div class="section-title"><h2>Miruro Anime Titles</h2><p>Click any title to stream it on Miruro</p></div>' +
            miruroCatalog();
    }

    function pageAdminLogin() {
        return '<div class="form-container"><h2>🔐 Admin Login</h2>' + alertHtml() +
            '<form id="adminLoginForm">' +
            '<div class="form-group"><label for="username">Username</label><input type="text" id="username" placeholder="Enter admin username" required value="' + esc(formState.username || '') + '"></div>' +
            '<div class="form-group"><label for="password">Password</label><input type="password" id="password" placeholder="Enter admin password" required></div>' +
            '<button type="submit" class="form-btn">Login as Admin</button></form>' +
            '<p class="form-footer"><a href="#/login">← Back to User Login</a></p></div>';
    }

    function pageAdminDashboard(session) {
        var recent = sortedUsers().slice(0, 5);
        var rows = recent.length ? recent.map(function (u) {
            return '<tr><td>' + esc(u.id) + '</td><td>' + esc(u.name) + '</td><td>' + esc(u.email) + '</td><td>' + esc(fmtDate(u.created_at)) + '</td></tr>';
        }).join('') : '<tr><td colspan="4" style="text-align:center;padding:30px;">No users registered yet.</td></tr>';

        return '<div class="dashboard-header"><h1>Admin Dashboard 🛠️</h1>' +
            '<p>Welcome back, ' + esc(session.username) + '! Manage your AnimeHub from here.</p></div>' + alertHtml() +
            '<div class="stats-grid">' +
            '<div class="stat-card"><div class="stat-number">' + db.users.length + '</div><div class="stat-label">Total Users</div></div>' +
            '<div class="stat-card"><div class="stat-number">' + db.anime.length + '</div><div class="stat-label">Total Anime</div></div>' +
            '<div class="stat-card"><div class="stat-number">🔐</div><div class="stat-label">Admin Panel</div></div>' +
            '</div>' +
            '<div class="section-title"><h2>Quick Actions</h2></div>' +
            '<div class="features" style="margin-bottom:30px;">' +
            '<a href="#/admin/users" class="feature-card" style="cursor:pointer;"><div class="icon">👥</div><h3>Manage Users</h3><p>View all registered users</p></a>' +
            '<a href="#/admin/anime" class="feature-card" style="cursor:pointer;"><div class="icon">➕</div><h3>Add Anime</h3><p>Add a new anime entry</p></a>' +
            '<a href="#/admin/users" class="feature-card" style="cursor:pointer;"><div class="icon">📋</div><h3>View Reports</h3><p>Check user statistics</p></a>' +
            '</div>' +
            '<div class="section-title"><h2>Recent Users</h2><p>Latest registered users</p></div>' +
            '<div class="table-container"><table class="data-table"><thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Joined</th></tr></thead><tbody>' + rows + '</tbody></table></div>' +
            '<div class="section-title" style="margin-top:40px;"><h2>USB Data Tools</h2><p>Move your changes to another laptop</p></div>' +
            '<section class="about-section">' +
            '<p>Your edits are saved in this browser. Use <strong>Export data</strong> to save them to the USB drive, then <strong>Import data</strong> on the other laptop.</p>' +
            '<div class="hero-buttons" style="justify-content:flex-start;">' +
            '<button type="button" class="btn btn-primary" id="exportDataBtn">⬇️ Export data</button>' +
            '<button type="button" class="btn btn-secondary" id="importDataBtn">⬆️ Import data</button>' +
            '<button type="button" class="btn btn-danger" id="resetDataBtn">♻️ Reset demo data</button>' +
            '</div>' +
            '<input type="file" id="importFile" accept="application/json,.json" style="display:none; margin-top:15px;">' +
            '</section>';
    }

    function pageAdminUsers() {
        var users = sortedUsers();
        var rows = users.length ? users.map(function (u) {
            return '<tr><td>' + esc(u.id) + '</td><td>' + esc(u.name) + '</td><td>' + esc(u.email) + '</td>' +
                '<td>' + esc(fmtDate(u.created_at)) + '</td>' +
                '<td><a href="#/admin/users/delete?id=' + esc(u.id) + '" class="btn btn-danger btn-small" data-confirm="Are you sure you want to delete this user?">Delete</a></td></tr>';
        }).join('') : '<tr><td colspan="5" style="text-align:center;padding:30px;">No users registered yet.</td></tr>';

        return '<div class="admin-bar"><h1>👥 Manage Users</h1><a href="#/admin/dashboard" class="btn btn-secondary btn-small">← Back to Dashboard</a></div>' +
            alertHtml() +
            '<div class="table-container"><table class="data-table"><thead><tr><th>ID</th><th>Name</th><th>Email</th><th>Joined</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    }

    function animeTable() {
        var all = sortedAnime();
        var rows = all.length ? all.map(function (a) {
            return '<tr><td>' + esc(a.id) + '</td><td>' + esc(a.title) + '</td><td>' + esc(a.genre) + '</td>' +
                '<td>' + esc(fmtDate(a.created_at)) + '</td>' +
                '<td class="actions">' +
                '<a href="#/admin/anime/edit?id=' + esc(a.id) + '" class="btn btn-primary btn-small">Edit</a>' +
                '<a href="#/admin/anime/delete?id=' + esc(a.id) + '" class="btn btn-danger btn-small" data-confirm="Are you sure you want to delete this anime?">Delete</a>' +
                '</td></tr>';
        }).join('') : '<tr><td colspan="5" style="text-align:center;padding:30px;">No anime entries yet.</td></tr>';

        return '<div class="section-title" style="margin-top:40px;"><h2>Current Anime Entries</h2></div>' +
            '<div class="table-container"><table class="data-table"><thead><tr><th>ID</th><th>Title</th><th>Genre</th><th>Added</th><th>Actions</th></tr></thead><tbody>' + rows + '</tbody></table></div>';
    }

    function pageAdminAddAnime() {
        return '<div class="admin-bar"><h1>➕ Add New Anime</h1><a href="#/admin/dashboard" class="btn btn-secondary btn-small">← Back to Dashboard</a></div>' +
            alertHtml() +
            '<div class="form-container" style="max-width:600px;"><h2>Anime Details</h2>' +
            '<form id="addAnimeForm">' +
            '<div class="form-group"><label for="title">Anime Title *</label><input type="text" id="title" placeholder="e.g. Naruto" required value="' + esc(formState.title || '') + '"></div>' +
            '<div class="form-group"><label for="genre">Genre *</label><input type="text" id="genre" placeholder="e.g. Action, Adventure" required value="' + esc(formState.genre || '') + '"></div>' +
            '<div class="form-group"><label for="description">Description *</label><textarea id="description" placeholder="Write a short description of the anime" required>' + esc(formState.description || '') + '</textarea></div>' +
            '<div class="form-group"><label for="image">Image Filename (optional)</label><input type="text" id="image" placeholder="e.g. naruto.jpg (default: default.jpg)" value="' + esc(formState.image || '') + '"></div>' +
            '<button type="submit" class="form-btn">Add Anime</button></form></div>' + animeTable();
    }

    function pageAdminEditAnime(params) {
        var id = Number(params.get('id'));
        var item = db.anime.find(function (a) { return Number(a.id) === id; });
        if (!item) { setFlash('error', 'Anime entry not found.'); return pageAdminAddAnime(); }

        var values = {
            title: formState.title !== undefined ? formState.title : item.title,
            genre: formState.genre !== undefined ? formState.genre : item.genre,
            description: formState.description !== undefined ? formState.description : item.description,
            image: formState.image !== undefined ? formState.image : item.image
        };

        return '<div class="admin-bar"><h1>✏️ Edit Anime</h1><a href="#/admin/anime" class="btn btn-secondary btn-small">← Back to Anime List</a></div>' +
            alertHtml() +
            '<div class="form-container" style="max-width:600px;"><h2>Update Anime</h2>' +
            '<form id="editAnimeForm" data-id="' + esc(id) + '">' +
            '<div class="form-group"><label for="title">Anime Title *</label><input type="text" id="title" required value="' + esc(values.title) + '"></div>' +
            '<div class="form-group"><label for="genre">Genre *</label><input type="text" id="genre" required value="' + esc(values.genre) + '"></div>' +
            '<div class="form-group"><label for="description">Description *</label><textarea id="description" required>' + esc(values.description) + '</textarea></div>' +
            '<div class="form-group"><label for="image">Image Filename</label><input type="text" id="image" value="' + esc(values.image) + '"></div>' +
            '<button type="submit" class="form-btn">Update Anime</button></form></div>';
    }

    function pageNotFound() {
        return '<div class="page-header"><h1>Page not found</h1><p><a href="#/home">Go back home</a></p></div>';
    }

    /* ---------- actions ---------- */

    function handleLogin(form) {
        var email = form.querySelector('#email').value.trim();
        var password = form.querySelector('#password').value;
        if (!email || !password) { setFlash('error', 'Please fill in all fields.'); formState = { email: email }; render(); return; }
        var user = db.users.find(function (u) { return String(u.email).toLowerCase() === email.toLowerCase(); });
        if (!user) { setFlash('error', 'No account found with that email.'); formState = { email: email }; render(); return; }
        if (password !== user.password) { setFlash('error', 'Incorrect password. Please try again.'); formState = { email: email }; render(); return; }
        formState = {};
        setSession({ type: 'user', id: user.id, name: user.name, email: user.email });
        setFlash('success', 'Logged in successfully!');
        navigate('dashboard');
    }

    function handleSignup(form) {
        var name = form.querySelector('#name').value.trim();
        var email = form.querySelector('#email').value.trim();
        var password = form.querySelector('#password').value;
        var confirm = form.querySelector('#confirm_password').value;
        formState = { name: name, email: email };

        if (!name || !email || !password || !confirm) { setFlash('error', 'Please fill in all fields.'); render(); return; }
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) { setFlash('error', 'Please enter a valid email address.'); render(); return; }
        if (password !== confirm) { setFlash('error', 'Passwords do not match.'); render(); return; }
        if (password.length < 6) { setFlash('error', 'Password must be at least 6 characters long.'); render(); return; }
        if (db.users.some(function (u) { return String(u.email).toLowerCase() === email.toLowerCase(); })) {
            setFlash('error', 'This email is already registered. Please login instead.'); render(); return;
        }

        db.users.push({ id: nextId(db.users), name: name, email: email, password: password, created_at: nowStamp() });
        saveDB();
        formState = {};
        setFlash('success', 'Account created successfully! You can now login.');
        render();
    }

    function handleAdminLogin(form) {
        var username = form.querySelector('#username').value.trim();
        var password = form.querySelector('#password').value;
        if (!username || !password) { setFlash('error', 'Please fill in all fields.'); formState = { username: username }; render(); return; }
        var admin = db.admin.find(function (a) { return a.username === username; });
        if (!admin) { setFlash('error', 'Admin account not found.'); formState = { username: username }; render(); return; }
        if (password !== admin.password) { setFlash('error', 'Incorrect password.'); formState = { username: username }; render(); return; }
        formState = {};
        setSession({ type: 'admin', id: admin.id, username: admin.username });
        setFlash('success', 'Logged in as admin.');
        navigate('admin/dashboard');
    }

    function handleAddAnime(form) {
        var title = form.querySelector('#title').value.trim();
        var genre = form.querySelector('#genre').value.trim();
        var description = form.querySelector('#description').value.trim();
        var image = form.querySelector('#image').value.trim();
        formState = { title: title, genre: genre, description: description, image: image };

        if (!title || !genre || !description) { setFlash('error', 'Please fill in all required fields.'); render(); return; }
        db.anime.push({
            id: nextId(db.anime), title: title, genre: genre, description: description,
            image: image || 'default.jpg', created_at: nowStamp()
        });
        saveDB();
        formState = {};
        setFlash('success', 'Anime added successfully!');
        render();
    }

    function handleEditAnime(form) {
        var id = Number(form.getAttribute('data-id'));
        var item = db.anime.find(function (a) { return Number(a.id) === id; });
        if (!item) { setFlash('error', 'Anime entry not found.'); navigate('admin/anime'); return; }

        var title = form.querySelector('#title').value.trim();
        var genre = form.querySelector('#genre').value.trim();
        var description = form.querySelector('#description').value.trim();
        var image = form.querySelector('#image').value.trim();
        formState = { title: title, genre: genre, description: description, image: image };

        if (!title || !genre || !description) { setFlash('error', 'Please fill in all required fields.'); render(); return; }
        item.title = title; item.genre = genre; item.description = description; item.image = image || 'default.jpg';
        saveDB();
        formState = {};
        setFlash('success', 'Anime updated successfully!');
        render();
    }

    function handleExport() {
        var blob = new Blob([JSON.stringify(db, null, 2)], { type: 'application/json' });
        var url = URL.createObjectURL(blob);
        var a = document.createElement('a');
        a.href = url;
        a.download = 'animehub-data.json';
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        setTimeout(function () { URL.revokeObjectURL(url); }, 1000);
        setFlash('success', 'Data exported. Save the file in the Anime folder on your USB.');
        render();
    }

    function handleImport(input) {
        var file = input.files && input.files[0];
        if (!file) return;
        var reader = new FileReader();
        reader.onload = function () {
            try {
                var data = JSON.parse(reader.result);
                if (!data || !Array.isArray(data.anime) || !Array.isArray(data.users) || !Array.isArray(data.admin)) {
                    throw new Error('bad file');
                }
                db = {
                    admin: data.admin,
                    users: data.users.map(function (u) {
                        return { id: u.id, name: u.name, email: u.email, password: u.password, created_at: u.created_at || nowStamp() };
                    }),
                    anime: data.anime.map(function (a) {
                        return { id: a.id, title: a.title, genre: a.genre, description: a.description, image: a.image || 'default.jpg', created_at: a.created_at || nowStamp() };
                    })
                };
                saveDB();
                setFlash('success', 'Data imported successfully!');
            } catch (e) {
                setFlash('error', 'That file could not be read as AnimeHub data.');
            }
            render();
        };
        reader.readAsText(file);
    }

    /* ---------- wiring ---------- */

    function attachHandlers(path, params) {
        var toggle = document.getElementById('navToggle');
        var links = document.getElementById('navLinks');
        if (toggle && links) {
            toggle.addEventListener('click', function () { links.classList.toggle('active'); });
            links.addEventListener('click', function (e) {
                if (e.target.closest('a')) links.classList.remove('active');
            });
        }

        var confirmLinks = document.querySelectorAll('[data-confirm]');
        confirmLinks.forEach(function (link) {
            link.addEventListener('click', function (e) {
                if (!window.confirm(link.getAttribute('data-confirm'))) e.preventDefault();
            });
        });

        var form;
        if (path === 'login' && (form = document.getElementById('loginForm'))) {
            form.addEventListener('submit', function (e) { e.preventDefault(); handleLogin(form); });
        } else if (path === 'signup' && (form = document.getElementById('signupForm'))) {
            form.addEventListener('submit', function (e) { e.preventDefault(); handleSignup(form); });
        } else if (path === 'admin/login' && (form = document.getElementById('adminLoginForm'))) {
            form.addEventListener('submit', function (e) { e.preventDefault(); handleAdminLogin(form); });
        } else if (path === 'admin/anime' && (form = document.getElementById('addAnimeForm'))) {
            form.addEventListener('submit', function (e) { e.preventDefault(); handleAddAnime(form); });
        } else if (path === 'admin/anime/edit' && (form = document.getElementById('editAnimeForm'))) {
            form.addEventListener('submit', function (e) { e.preventDefault(); handleEditAnime(form); });
        }

        var catalogSearch = document.getElementById('catalogSearch');
        if (catalogSearch) {
            catalogSearch.addEventListener('input', function () {
                catalogState.query = catalogSearch.value;
                catalogState.shown = 60;
                refreshCatalog();
            });
        }
        var catalogSort = document.getElementById('catalogSort');
        if (catalogSort) {
            catalogSort.addEventListener('change', function () {
                catalogState.sort = catalogSort.value;
                catalogState.shown = 60;
                refreshCatalog();
            });
        }
        var catalogResults = document.getElementById('catalogResults');
        if (catalogResults) {
            catalogResults.addEventListener('click', function (e) {
                if (e.target && e.target.id === 'catalogMoreBtn') {
                    catalogState.shown += 60;
                    refreshCatalog();
                }
            });
        }

        var exportBtn = document.getElementById('exportDataBtn');
        if (exportBtn) exportBtn.addEventListener('click', handleExport);
        var importBtn = document.getElementById('importDataBtn');
        var importInput = document.getElementById('importFile');
        if (importBtn && importInput) {
            importBtn.addEventListener('click', function () { importInput.click(); });
            importInput.addEventListener('change', function () { handleImport(importInput); });
        }
        var resetBtn = document.getElementById('resetDataBtn');
        if (resetBtn) {
            resetBtn.addEventListener('click', function () {
                if (!window.confirm('Reset all data back to the original demo content?')) return;
                db = seedData(); saveDB(); formState = {};
                setFlash('success', 'Demo data restored.'); render();
            });
        }
    }

    function render() {
        var route = currentRoute();
        var path = route.path;
        var session = getSession();
        var content;

        if (path === 'logout') {
            clearSession();
            formState = {};
            setFlash('success', 'You have been logged out.');
            navigate('home');
            return;
        }
        if (path === 'admin/logout') {
            clearSession();
            formState = {};
            setFlash('success', 'You have been logged out.');
            navigate('admin/login');
            return;
        }
        if (path === 'admin/users/delete') {
            var deleteUserId = Number(route.params.get('id'));
            if (session && session.type === 'admin') {
                db.users = db.users.filter(function (u) { return Number(u.id) !== deleteUserId; });
                saveDB();
                setFlash('success', 'User deleted successfully.');
            }
            navigate('admin/users');
            return;
        }
        if (path === 'admin/anime/delete') {
            var deleteAnimeId = Number(route.params.get('id'));
            if (session && session.type === 'admin') {
                db.anime = db.anime.filter(function (a) { return Number(a.id) !== deleteAnimeId; });
                saveDB();
                setFlash('success', 'Anime deleted successfully.');
            }
            navigate('admin/anime');
            return;
        }

        var adminPaths = ['admin/dashboard', 'admin/users', 'admin/anime', 'admin/anime/edit'];
        if (adminPaths.indexOf(path) !== -1 && !(session && session.type === 'admin')) {
            formState = {};
            navigate('admin/login');
            return;
        }
        if (path === 'dashboard' && !(session && session.type === 'user')) {
            formState = {};
            navigate('login');
            return;
        }
        if ((path === 'login' || path === 'signup') && session && session.type === 'user') {
            navigate('dashboard');
            return;
        }
        if (path === 'admin/login' && session && session.type === 'admin') {
            navigate('admin/dashboard');
            return;
        }

        switch (path) {
            case 'home': content = pageHome(); break;
            case 'about': content = pageAbout(); break;
            case 'anime': content = pageAnime(); break;
            case 'login': content = pageLogin(); break;
            case 'signup': content = pageSignup(); break;
            case 'dashboard': content = pageDashboard(session); break;
            case 'admin/login': content = pageAdminLogin(); break;
            case 'admin/dashboard': content = pageAdminDashboard(session); break;
            case 'admin/users': content = pageAdminUsers(); break;
            case 'admin/anime': content = pageAdminAddAnime(); break;
            case 'admin/anime/edit': content = pageAdminEditAnime(route.params); break;
            default: content = pageNotFound();
        }

        document.getElementById('app').innerHTML = navHtml(session) + '<main class="main-content">' + content + '</main>' + footerHtml();
        attachHandlers(path, route.params);

        if (flash) {
            var current = flash;
            flash = null;
            setTimeout(function () {
                var el = document.querySelector('.alert');
                if (el) { el.style.transition = 'opacity 0.5s'; el.style.opacity = '0'; setTimeout(function () { el.remove(); }, 500); }
            }, 4000);
        }
        window.scrollTo(0, 0);
    }

    /* ---------- boot ---------- */

    db = loadDB();
    if (!location.hash) location.hash = '#/home';
    window.addEventListener('hashchange', render);
    render();
})();
