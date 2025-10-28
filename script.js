// ========================================
// SECRET DIARY APP - ENHANCED VERSION
// ========================================

// Configuration
const CONFIG = {
    PASSWORD: 'mysecret',
    STORAGE_KEY: 'diaryEntries',
    AUTH_KEY: 'diaryAuth',
    THEME_KEY: 'diaryTheme'
};

// Therapeutic Quotes Database
const THERAPEUTIC_QUOTES = [
    "You are braver than you believe, stronger than you seem, and smarter than you think.",
    "Your story is not over yet. Every day is a new page to write.",
    "Be gentle with yourself. You're doing the best you can.",
    "It's okay to not be okay. Your feelings are valid.",
    "Progress is progress, no matter how small.",
    "You deserve the same kindness you give to others.",
    "Healing is not linear. Some days will be harder than others, and that's okay.",
    "Your mental health is a priority. It's okay to take a break.",
    "You are worthy of love, happiness, and peace.",
    "Every storm runs out of rain. This too shall pass.",
    "Self-care isn't selfish. You can't pour from an empty cup.",
    "You've survived 100% of your worst days. You're doing great.",
    "Your feelings matter. Your story matters. You matter.",
    "Be proud of how hard you're trying.",
    "Small steps are still steps forward.",
    "You are enough, exactly as you are.",
    "It's okay to rest. You don't have to be productive all the time.",
    "Your journey is unique. Don't compare your chapter 1 to someone else's chapter 20.",
    "Difficult roads often lead to beautiful destinations.",
    "You are not alone in this. It's okay to ask for help.",
    "Embrace the glorious mess that you are.",
    "You don't have to be positive all the time. It's perfectly okay to feel sad, angry, annoyed, frustrated, scared and anxious.",
    "Talk to yourself like you would to someone you love.",
    "You've made it through every bad day you've ever had. You're doing just fine.",
    "The greatest glory in living lies not in never falling, but in rising every time we fall."
];

// Mood Emojis Map
const MOOD_EMOJIS = {
    happy: '😊',
    grateful: '🙏',
    calm: '😌',
    excited: '🤩',
    thoughtful: '🤔',
    sad: '😢',
    anxious: '😰',
    angry: '😠'
};

// State Management
let currentEntries = [];
let editingEntryId = null;
let selectedMood = null;
let searchQuery = '';

// ========================================
// INITIALIZATION
// ========================================

document.addEventListener('DOMContentLoaded', () => {
    initializeApp();
    attachEventListeners();
    initializeTheme();
});

function initializeApp() {
    // Load entries from localStorage FIRST (before rendering any page)
    loadEntries();
    
    // Display quote on login page
    displayLoginQuote();
    
    // Check if user is already authenticated
    const isAuthenticated = sessionStorage.getItem(CONFIG.AUTH_KEY);
    
    if (isAuthenticated === 'true') {
        loadDashboard();
    } else {
        showPage('loginPage');
    }
}

function initializeTheme() {
    const savedTheme = localStorage.getItem(CONFIG.THEME_KEY);
    if (savedTheme === 'dark') {
        document.body.classList.add('dark-mode');
        updateThemeIcon();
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
    document.getElementById('darkModeToggle').addEventListener('click', toggleDarkMode);
    document.getElementById('searchInput').addEventListener('input', handleSearch);
    document.getElementById('exportBtn').addEventListener('click', exportDiary);
    
    // Entry Form
    document.getElementById('backBtn').addEventListener('click', () => {
        editingEntryId = null;
        selectedMood = null;
        loadDashboard();
    });
    document.getElementById('saveEntryBtn').addEventListener('click', saveEntry);
    document.getElementById('cancelEntryBtn').addEventListener('click', () => {
        editingEntryId = null;
        selectedMood = null;
        loadDashboard();
    });
    
    // Mood selector buttons
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.addEventListener('click', () => selectMood(btn.dataset.mood));
    });
    
    // Entry text for character/word count
    document.getElementById('entryText').addEventListener('input', updateEntryStats);
}

// ========================================
// QUOTES FUNCTIONALITY
// ========================================

function getQuoteOfTheDay() {
    const today = new Date();
    const dayOfYear = Math.floor((today - new Date(today.getFullYear(), 0, 0)) / 1000 / 60 / 60 / 24);
    const quoteIndex = dayOfYear % THERAPEUTIC_QUOTES.length;
    return THERAPEUTIC_QUOTES[quoteIndex];
}

function getRandomQuote() {
    return THERAPEUTIC_QUOTES[Math.floor(Math.random() * THERAPEUTIC_QUOTES.length)];
}

function displayLoginQuote() {
    const loginQuoteElement = document.getElementById('loginQuote');
    if (loginQuoteElement) {
        loginQuoteElement.textContent = getRandomQuote();
    }
}

function displayDailyQuote() {
    const dailyQuoteElement = document.getElementById('dailyQuote');
    if (dailyQuoteElement) {
        dailyQuoteElement.textContent = getQuoteOfTheDay();
    }
}

// ========================================
// DARK MODE
// ========================================

function toggleDarkMode() {
    document.body.classList.toggle('dark-mode');
    const isDark = document.body.classList.contains('dark-mode');
    localStorage.setItem(CONFIG.THEME_KEY, isDark ? 'dark' : 'light');
    updateThemeIcon();
}

function updateThemeIcon() {
    const themeIcon = document.querySelector('.theme-icon');
    if (themeIcon) {
        themeIcon.textContent = document.body.classList.contains('dark-mode') ? '☀️' : '🌙';
    }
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
    searchQuery = '';
    showPage('loginPage');
    displayLoginQuote();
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
    displayDailyQuote();
    updateStatistics();
    renderEntries();
    document.getElementById('searchInput').value = '';
    searchQuery = '';
    showPage('dashboardPage');
}

function showNewEntryForm() {
    editingEntryId = null;
    selectedMood = null;
    document.getElementById('entryTitle').textContent = 'New Entry';
    document.getElementById('entryDate').textContent = formatDateTime(new Date());
    document.getElementById('entryText').value = '';
    clearMoodSelection();
    updateEntryStats();
    showPage('entryPage');
}

function showEditEntryForm(entryId) {
    const entry = currentEntries.find(e => e.id === entryId);
    
    if (entry) {
        editingEntryId = entryId;
        selectedMood = entry.mood || null;
        document.getElementById('entryTitle').textContent = 'Edit Entry';
        document.getElementById('entryDate').textContent = entry.date;
        document.getElementById('entryText').value = entry.text;
        
        // Set mood selection
        clearMoodSelection();
        if (entry.mood) {
            const moodBtn = document.querySelector(`[data-mood="${entry.mood}"]`);
            if (moodBtn) moodBtn.classList.add('selected');
        }
        
        updateEntryStats();
        showPage('entryPage');
    }
}

// ========================================
// MOOD TRACKING
// ========================================

function selectMood(mood) {
    selectedMood = mood;
    
    // Update UI
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
    
    const selectedBtn = document.querySelector(`[data-mood="${mood}"]`);
    if (selectedBtn) {
        selectedBtn.classList.add('selected');
    }
}

function clearMoodSelection() {
    document.querySelectorAll('.mood-btn').forEach(btn => {
        btn.classList.remove('selected');
    });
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
    
    const now = new Date();
    
    if (editingEntryId) {
        // Update existing entry
        const entry = currentEntries.find(e => e.id === editingEntryId);
        if (entry) {
            entry.text = text;
            entry.date = formatDateTime(now);
            entry.timestamp = now.getTime(); // Update timestamp
            entry.mood = selectedMood;
            entry.wordCount = countWords(text); // Update word count
        }
    } else {
        // Create new entry
        const newEntry = {
            id: generateId(),
            date: formatDateTime(now),
            timestamp: now.getTime(), // Add machine-readable timestamp
            text: text,
            mood: selectedMood,
            favorite: false,
            wordCount: countWords(text)
        };
        currentEntries.unshift(newEntry);
    }
    
    saveEntriesToStorage();
    editingEntryId = null;
    selectedMood = null;
    loadDashboard();
}

function deleteEntry(entryId) {
    if (confirm('Are you sure you want to delete this entry? This cannot be undone.')) {
        currentEntries = currentEntries.filter(e => e.id !== entryId);
        saveEntriesToStorage();
        renderEntries();
        updateStatistics();
    }
}

function toggleFavorite(entryId) {
    const entry = currentEntries.find(e => e.id === entryId);
    if (entry) {
        entry.favorite = !entry.favorite;
        saveEntriesToStorage();
        renderEntries();
        updateStatistics();
    }
}

// ========================================
// SEARCH FUNCTIONALITY
// ========================================

function handleSearch(e) {
    searchQuery = e.target.value.toLowerCase();
    renderEntries();
}

function filterEntries() {
    if (!searchQuery) return currentEntries;
    
    return currentEntries.filter(entry => 
        entry.text.toLowerCase().includes(searchQuery) ||
        entry.date.toLowerCase().includes(searchQuery)
    );
}

// ========================================
// STATISTICS
// ========================================

function updateStatistics() {
    // Total entries
    document.getElementById('totalEntries').textContent = currentEntries.length;
    
    // Total words
    const totalWords = currentEntries.reduce((sum, entry) => sum + (entry.wordCount || countWords(entry.text)), 0);
    document.getElementById('totalWords').textContent = totalWords.toLocaleString();
    
    // Writing streak
    const streak = calculateWritingStreak();
    document.getElementById('writingStreak').textContent = streak;
    
    // Favorite count
    const favoriteCount = currentEntries.filter(e => e.favorite).length;
    document.getElementById('favoriteCount').textContent = favoriteCount;
}

function calculateWritingStreak() {
    if (currentEntries.length === 0) return 0;
    
    // Use timestamp field for accurate date parsing, fallback to parsing date string
    const sortedDates = currentEntries
        .map(e => {
            let dateObj;
            if (e.timestamp) {
                // Use timestamp if available (new entries)
                dateObj = new Date(e.timestamp);
            } else {
                // Parse the formatted date string for old entries
                dateObj = new Date(e.date);
            }
            // Return toDateString if valid, skip if invalid
            return !isNaN(dateObj.getTime()) ? dateObj.toDateString() : null;
        })
        .filter(date => date !== null) // Remove invalid dates
        .filter((date, index, self) => self.indexOf(date) === index) // Remove duplicates
        .sort((a, b) => new Date(b) - new Date(a)); // Sort descending
    
    if (sortedDates.length === 0) return 0;
    
    let streak = 0;
    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();
    
    // Streak must start today or yesterday
    if (sortedDates[0] !== today && sortedDates[0] !== yesterday) {
        return 0;
    }
    
    let currentDate = new Date(sortedDates[0]);
    for (let i = 0; i < sortedDates.length; i++) {
        const entryDate = new Date(sortedDates[i]);
        const diffDays = Math.floor((currentDate - entryDate) / 86400000);
        
        if (diffDays <= 1) {
            streak++;
            currentDate = entryDate;
        } else {
            break;
        }
    }
    
    return streak;
}

function updateEntryStats() {
    const text = document.getElementById('entryText').value;
    const charCount = text.length;
    const wordCount = countWords(text);
    
    document.getElementById('charCount').textContent = `${charCount} characters`;
    document.getElementById('wordCount').textContent = `${wordCount} words`;
}

// ========================================
// EXPORT FUNCTIONALITY
// ========================================

function exportDiary() {
    if (currentEntries.length === 0) {
        alert('No entries to export!');
        return;
    }
    
    let exportText = '═══════════════════════════════════════\n';
    exportText += '        MY SECRET DIARY EXPORT\n';
    exportText += '═══════════════════════════════════════\n\n';
    exportText += `Total Entries: ${currentEntries.length}\n`;
    exportText += `Exported: ${formatDateTime(new Date())}\n\n`;
    exportText += '═══════════════════════════════════════\n\n';
    
    currentEntries.forEach((entry, index) => {
        exportText += `ENTRY ${currentEntries.length - index}\n`;
        exportText += `Date: ${entry.date}\n`;
        if (entry.mood) {
            exportText += `Mood: ${MOOD_EMOJIS[entry.mood]} ${entry.mood}\n`;
        }
        if (entry.favorite) {
            exportText += `⭐ FAVORITE\n`;
        }
        exportText += `\n${entry.text}\n`;
        exportText += '\n───────────────────────────────────────\n\n';
    });
    
    // Create download
    const blob = new Blob([exportText], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = `my-diary-${new Date().toISOString().split('T')[0]}.txt`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
}

// ========================================
// UI RENDERING
// ========================================

function renderEntries() {
    const entriesList = document.getElementById('entriesList');
    const entriesToDisplay = filterEntries();
    
    if (entriesToDisplay.length === 0) {
        // Show empty state
        const emptyMessage = searchQuery 
            ? 'No entries match your search' 
            : 'No diary entries yet';
        const emptySubtitle = searchQuery 
            ? 'Try a different search term' 
            : 'Start your journaling journey today';
            
        entriesList.innerHTML = `
            <div class="empty-state">
                <div class="empty-icon">${searchQuery ? '🔍' : '📖'}</div>
                <p>${emptyMessage}</p>
                <p class="empty-subtitle">${emptySubtitle}</p>
            </div>
        `;
    } else {
        // Render entries
        entriesList.innerHTML = entriesToDisplay.map(entry => `
            <div class="entry-item ${entry.favorite ? 'favorite' : ''}">
                <div class="entry-item-header">
                    <div class="entry-date-mood">
                        <span class="entry-date">${entry.date}</span>
                        ${entry.mood ? `<span class="entry-mood" title="${entry.mood}">${MOOD_EMOJIS[entry.mood]}</span>` : ''}
                    </div>
                    <div class="entry-actions-inline">
                        <button class="btn btn-primary btn-small" onclick="toggleFavorite('${entry.id}')">
                            ${entry.favorite ? '⭐' : '☆'}
                        </button>
                        <button class="btn btn-primary btn-small" onclick="showEditEntryForm('${entry.id}')">
                            ✏️ Edit
                        </button>
                        <button class="btn btn-secondary btn-small" onclick="deleteEntry('${entry.id}')">
                            🗑️ Delete
                        </button>
                    </div>
                </div>
                <div class="entry-preview">${escapeHtml(entry.text)}</div>
                ${entry.favorite ? '<div class="entry-tags"><span class="favorite-badge">⭐ Favorite</span></div>' : ''}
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

function countWords(text) {
    return text.trim().split(/\s+/).filter(word => word.length > 0).length;
}
