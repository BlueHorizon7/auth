const API_URL = 'http://localhost:4000/api/auth';

// Save token in localStorage
function saveTokens(accessToken, refreshToken) {
    localStorage.setItem('accessToken', accessToken);
    localStorage.setItem('refreshToken', refreshToken);
}

// Get token
function getAccessToken() {
    return localStorage.getItem('accessToken');
}

// Refresh token
async function refreshAccessToken() {
    const refreshToken = localStorage.getItem('refreshToken');
    if (!refreshToken) return null;

    try {
        const res = await fetch(`${API_URL}/refresh`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ token: refreshToken })
        });

        const data = await res.json();
        if (res.ok && data.accessToken) {
            localStorage.setItem('accessToken', data.accessToken);
            return data.accessToken;
        } else {
            logout();
            return null;
        }
    } catch (err) {
        console.error(err);
        logout();
        return null;
    }
}

// Logout
function logout() {
    localStorage.removeItem('accessToken');
    localStorage.removeItem('refreshToken');
    window.location.href = 'login.html';
}

// Fetch with auto-refresh
async function authFetch(url, options = {}) {
    let token = getAccessToken();
    if (!options.headers) options.headers = {};
    options.headers['Authorization'] = `Bearer ${token}`;

    let res = await fetch(url, options);

    if (res.status === 401) { // token expired
        token = await refreshAccessToken();
        if (!token) return res; // failed to refresh

        options.headers['Authorization'] = `Bearer ${token}`;
        res = await fetch(url, options);
    }

    return res;
}
