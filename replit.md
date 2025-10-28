# Secret Diary App

## Overview
A beautiful, password-protected secret diary application built with pure HTML, CSS, and JavaScript. All diary entries are stored locally using localStorage, ensuring privacy and persistence across browser sessions.

## Features
- **Password Protection**: Secure login page with "mysecret" as the default password
- **Dashboard**: Clean interface showing all diary entries with date/time stamps
- **CRUD Operations**: Add, view, edit, and delete diary entries
- **localStorage Persistence**: All entries are saved locally and persist after page reload
- **Elegant UI**: Soft gradient background, Poppins font, rounded cards with drop shadows
- **Smooth Transitions**: CSS animations for page transitions and button hover effects
- **Responsive Design**: Works on desktop and mobile devices

## Technical Stack
- **Frontend**: Pure HTML5, CSS3, Vanilla JavaScript (ES6+)
- **Storage**: Browser localStorage API
- **Fonts**: Google Fonts (Poppins)
- **Server**: Python HTTP server for local development

## Project Structure
```
/
├── index.html       # Main HTML structure with three views (login, dashboard, entry)
├── styles.css       # All styling with gradient backgrounds and animations
├── script.js        # JavaScript for authentication, CRUD operations, and UI logic
└── replit.md        # Project documentation
```

## How to Use
1. Open the app in your browser
2. Enter the password: `mysecret`
3. Click "Add New Entry" to create a diary entry
4. View, edit, or delete entries from the dashboard
5. Click "Lock Diary" to logout

## Default Password
- Password: `mysecret`

## Recent Changes
- 2025-10-28: Initial creation with all core features implemented

## Architecture
- **Single Page Application (SPA)**: Three main views managed with JavaScript
- **State Management**: Simple state object tracking current entries and editing mode
- **Data Storage**: JSON array in localStorage with structure: `[{id, date, text}]`
- **Authentication**: Session-based authentication using sessionStorage

## User Preferences
None specified yet.
