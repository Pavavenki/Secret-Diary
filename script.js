// ========================================
// SECRET DIARY APP - MAIN JAVASCRIPT
// ========================================

// Configuration
const CONFIG = {
    PASSWORD: 'mysecret',
    STORAGE_KEY: 'diaryEntries',
    AUTH_KEY: 'diaryAuth'
};

// State Management
let currentEntries = [];
let editingEntryId = null;

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    attachEventListeners();
});

function initializeApp() {
    // Load entries from localStorage FIRST (before rendering any page)
    loadEntries();
    
    // Check if user is already authenticated
    const isAuthenticated = sessionStorage.getItem(CONFIG.AUTH_KEY);
    
    if (isAuthenticated === 'true') {
        loadDashboard();
    } else {
        showPage('loginPage');
    }
}

// ========================================
// EVENT LISTENERS
// ========================================

function attachEventListeners() {
    // Login Form
    document.getElementById('loginForm').addEventListener('submit', handleLogin);
    
    // Dashboard
    document.getElementById('logoutBtn').addEventListener('click', handleLogout);
    document.getElementById('addEntryBtn').addEventListener('click', showNewEntryForm);
    
    // Entry Form
    document.getElementById('backBtn').addEventListener('click', () => {
        editingEntryId = null;
        loadDashboard();
    });
    document.getElementById('saveEntryBtn').addEventListener('click', saveEntry);
    document.getElementById('cancelEntryBtn').addEventListener('click', () => {
        editingEntryId = null;
        loadDashboard();
    });
}

// ========================================
// AUTHENTICATION
// ========================================

function handleLogin(e) {
    e.preventDefault();
    
    const password = document.getElementById('passwordInput').value;
    const errorElement = document.getElementById('loginError');
    
    if (password === CONFIG.PASSWORD) {
        // Successful login
        sessionStorage.setItem(CONFIG.AUTH_KEY, 'true');
        errorElement.textContent = '';
        document.getElementById('passwordInput').value = '';
        
        // Transition to dashboard
        setTimeout(() => {
            loadDashboard();
        }, 200);
    } else {
        // Failed login
        errorElement.textContent = '❌ Incorrect password. Try again.';
        document.getElementById('passwordInput').value = '';
        
        // Shake animation
        const card = document.querySelector('#loginPage .card');
        card.style.animation = 'shake 0.5s';
        setTimeout(() => {
            card.style.animation = '';
        }, 500);
    }
}

function handleLogout() {
    sessionStorage.removeItem(CONFIG.AUTH_KEY);
    showPage('loginPage');
}

// ========================================
// PAGE NAVIGATION
// ========================================

function showPage(pageId) {
    // Hide all pages
    document.querySelectorAll('.page').forEach(page => {
        page.classList.remove('active');
    });
    
    // Show selected page with fade effect
    setTimeout(() => {
        document.getElementById(pageId).classList.add('active');
    }, 100);
}

function loadDashboard() {
    renderEntries();
    showPage('dashboardPage');
}

function showNewEntryForm() {
    editingEntryId = null;
    document.getElementById('entryTitle').textContent = 'New Entry';
    document.getElementById('entryDate').textContent = formatDateTime(new Date());
    document.getElementById('entryText').value = '';
    showPage('entryPage');
}

function showEditEntryForm(entryId) {
    const entry = currentEntries.find(e => e.id === entryId);
    
    if (entry) {
        editingEntryId = entryId;
        document.getElementById('entryTitle').textContent = 'Edit Entry';
        document.getElementById('entryDate').textContent = entry.date;
        document.getElementById('entryText').value = entry.text;
        showPage('entryPage');
    }
}

// ========================================
// ENTRY MANAGEMENT (CRUD Operations)
// ========================================

function loadEntries() {
    const stored = localStorage.getItem(CONFIG.STORAGE_KEY);
    currentEntries = stored ? JSON.parse(stored) : [];
}

function saveEntriesToStorage() {
    localStorage.setItem(CONFIG.STORAGE_KEY, JSON.stringify(currentEntries));
}

function saveEntry() {
    const text = document.getElementById('entryText').value.trim();
    
    if (!text) {
        alert('Please write something before saving!');
        return;
    }
    
    if (editingEntryId) {
        // Update existing entry
        const entry = currentEntries.find(e => e.id === editingEntryId);
        if (entry) {
            entry.text = text;
            entry.date = formatDateTime(new Date()); // Update timestamp
        }
    } else {
        // Create new entry
        const newEntry = {
            id: generateId(),
            date: formatDateTime(new Date()),
            text: text
        };
        currentEntries.unshift(newEntry); // Add to beginning of array
    }
    
    saveEntriesToStorage();
    editingEntryId = null;
    loadDashboard();
}

function deleteEntry(entryId) {
    if (confirm('Are you sure you want to delete this entry? This cannot be undone.')) {
        currentEntries = currentEntries.filter(e => e.id !== entryId);
        saveEntriesToStorage();
        renderEntries();
    }
}

// ========================================
// UI RENDERING
// ========================================

function renderEntries() {
    const entriesList = document.getElementById('entriesList');
    const entryCount = document.getElementById('entryCount');
    
    // Update count
    entryCount.textContent = currentEntries.length;
    
    if (currentEntries.length === 0) {
        // Show empty state
        entriesList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">📖</div>
                <p>No diary entries yet</p>
                <p class="empty-subtitle">Click "Add New Entry" to start writing</p>
            </div>
        `;
    } else {
        // Render entries
        entriesList.innerHTML = currentEntries.map(entry => `
            <div class="entry-item">
                <div class="entry-item-header">
                    <span class="entry-date">${entry.date}</span>
                    <div class="entry-actions-inline">
                        <button class="btn btn-primary btn-small" onclick="showEditEntryForm('${entry.id}')">
                            ✏️ Edit
                        </button>
                        <button class="btn btn-secondary btn-small" onclick="deleteEntry('${entry.id}')">
                            🗑️ Delete
                        </button>
                    </div>
                </div>
                <div class="entry-preview">${escapeHtml(entry.text)}</div>
            </div>
        `).join('');
    }
}

// ========================================
// UTILITY FUNCTIONS
// ========================================

function generateId() {
    return Date.now().toString(36) + Math.random().toString(36).substr(2);
}

function formatDateTime(date) {
    const options = {
        weekday: 'long',
        year: 'numeric',
        month: 'long',
        day: 'numeric',
        hour: '2-digit',
        minute: '2-digit'
    };
    return date.toLocaleDateString('en-US', options);
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Add shake animation for login error
const style = document.createElement('style');
style.textContent = `
    @keyframes shake {
        0%, 100% { transform: translateX(0); }
        10%, 30%, 50%, 70%, 90% { transform: translateX(-10px); }
        20%, 40%, 60%, 80% { transform: translateX(10px); }
    }
`;
document.head.appendChild(style);
