// ==========================================
// State Management
// ==========================================
const STORAGE_KEY = 'linkedin-posts-history';

let currentPost = null;
let history = JSON.parse(localStorage.getItem(STORAGE_KEY) || '[]');

// ==========================================
// DOM Elements
// ==========================================
const postForm = document.getElementById('postForm');
const topicInput = document.getElementById('topic');
const toneSelect = document.getElementById('tone');
const depthSelect = document.getElementById('depth');
const generateBtn = document.getElementById('generateBtn');
const outputSection = document.getElementById('outputSection');
const postPreview = document.getElementById('postPreview');
const postMeta = document.getElementById('postMeta');
const copyBtn = document.getElementById('copyBtn');
const regenerateBtn = document.getElementById('regenerateBtn');
const likeBtn = document.getElementById('likeBtn');
const historyList = document.getElementById('historyList');
const clearHistoryBtn = document.getElementById('clearHistory');

// ==========================================
// Event Listeners
// ==========================================
postForm.addEventListener('submit', handleSubmit);
copyBtn.addEventListener('click', handleCopy);
likeBtn.addEventListener('click', handleLike);
regenerateBtn.addEventListener('click', handleRegenerate);
clearHistoryBtn.addEventListener('click', handleClearHistory);

// Initialize
renderHistory();

// ==========================================
// Form Submission
// ==========================================
async function handleSubmit(e) {
    e.preventDefault();
    await generatePost();
}

async function handleRegenerate() {
    await generatePost();
}

async function generatePost() {
    const topic = topicInput.value.trim();
    const tone = toneSelect.value;
    const depth = depthSelect.value;

    if (!topic) {
        showToast('Please enter a topic', 'error');
        return;
    }

    // Show loading state
    setLoading(true);

    try {
        // Get liked posts from history to send as context
        const likedPosts = history
            .filter(post => post.isLiked)
            .slice(0, 3)
            .map(post => ({ topic: post.topic, post: post.post }));

        const response = await fetch('/api/generate', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({ topic, tone, depth, likedPosts }),
        });

        const data = await response.json();

        if (!response.ok) {
            throw new Error(data.error || 'Failed to generate post');
        }

        // Store current post
        currentPost = data;

        // Display the post
        displayPost(data);

        // Save to history
        saveToHistory(data);

        showToast('Post generated successfully!', 'success');
    } catch (error) {
        console.error('Error:', error);
        showToast(error.message, 'error');
    } finally {
        setLoading(false);
    }
}

// ==========================================
// Display Functions
// ==========================================

function displayPost(data) {
    outputSection.hidden = false;
    postPreview.textContent = data.post;

    // Update like button state
    if (data.isLiked) {
        likeBtn.classList.add('liked');
        likeBtn.querySelector('span').textContent = 'Liked';
    } else {
        likeBtn.classList.remove('liked');
        likeBtn.querySelector('span').textContent = 'Like';
    }

    postMeta.innerHTML = `
    <span class="meta-tag">${data.tone}</span>
    <span class="meta-tag">${data.depth}</span>
    <span class="meta-tag">${formatTime(data.timestamp)}</span>
  `;
}

function setLoading(isLoading) {
    generateBtn.disabled = isLoading;
    const btnText = generateBtn.querySelector('.btn-text');
    const btnLoader = generateBtn.querySelector('.btn-loader');

    if (isLoading) {
        btnText.textContent = 'Generating...';
        btnLoader.hidden = false;
    } else {
        btnText.textContent = 'Generate Post';
        btnLoader.hidden = true;
    }
}

// ==========================================
// History Management
// ==========================================
function saveToHistory(data) {
    // Add to beginning of array
    history.unshift({
        id: Date.now(),
        ...data
    });

    // Keep only last 50 posts
    if (history.length > 50) {
        history = history.slice(0, 50);
    }

    // Save to localStorage
    localStorage.setItem(STORAGE_KEY, JSON.stringify(history));

    // Re-render history
    renderHistory();
}

function renderHistory() {
    if (history.length === 0) {
        historyList.innerHTML = '<p class="empty-state">No posts generated yet</p>';
        return;
    }

    historyList.innerHTML = history.map((item, index) => `
    <div class="history-item ${currentPost && currentPost.timestamp === item.timestamp ? 'active' : ''}" 
         data-index="${index}">
      <div class="history-topic">
        ${escapeHtml(item.topic)}
        ${item.isLiked ? `
          <span class="liked-indicator" title="Saved as example">
            <svg width="12" height="12" viewBox="0 0 24 24" fill="currentColor">
              <path d="M7 10v12M2 9v13h4V9H2Z"/><path d="M7 10h5.2a3 3 0 0 0 2.8-2L16 4a2 2 0 0 1 4 0v9a2 2 0 0 1-2 2h-7.2l-3.8 5"/>
            </svg>
          </span>
        ` : ''}
      </div>
      <div class="history-meta">
        <span class="history-tag">${item.tone}</span>
        <span class="history-time">${formatTime(item.timestamp)}</span>
      </div>
    </div>
  `).join('');

    // Add click handlers
    historyList.querySelectorAll('.history-item').forEach(item => {
        item.addEventListener('click', () => {
            const index = parseInt(item.dataset.index);
            const post = history[index];
            currentPost = post;
            displayPost(post);

            // Update active state
            historyList.querySelectorAll('.history-item').forEach(i => i.classList.remove('active'));
            item.classList.add('active');

            // Populate form with history item's inputs
            topicInput.value = post.topic;
            toneSelect.value = post.tone;
            depthSelect.value = post.depth;
        });
    });
}

function handleClearHistory() {
    if (history.length === 0) return;

    if (confirm('Are you sure you want to clear all history?')) {
        history = [];
        localStorage.removeItem(STORAGE_KEY);
        renderHistory();
        outputSection.hidden = true;
        currentPost = null;
        showToast('History cleared', 'success');
    }
}

// ==========================================
// Copy to Clipboard
// ==========================================
async function handleCopy() {
    if (!currentPost) return;

    try {
        await navigator.clipboard.writeText(currentPost.post);

        // Visual feedback
        copyBtn.classList.add('copied');
        copyBtn.querySelector('span').textContent = 'Copied!';

        setTimeout(() => {
            copyBtn.classList.remove('copied');
            copyBtn.querySelector('span').textContent = 'Copy';
        }, 2000);

        showToast('Copied to clipboard!', 'success');
    } catch (error) {
        showToast('Failed to copy', 'error');
    }
}

// ==========================================
// Like Functionality
// ==========================================
function handleLike() {
    if (!currentPost) return;

    // Toggle liked state
    currentPost.isLiked = !currentPost.isLiked;

    // Update history
    const historyItem = history.find(h => h.timestamp === currentPost.timestamp);
    if (historyItem) {
        historyItem.isLiked = currentPost.isLiked;
        localStorage.setItem(STORAGE_KEY, JSON.stringify(history));
    }

    // Refresh UI
    displayPost(currentPost);
    renderHistory();

    const message = currentPost.isLiked ? 'Saved as example for next posts!' : 'Removed from examples';
    showToast(message, 'success');
}

// ==========================================
// Toast Notifications
// ==========================================
function showToast(message, type = 'success') {
    // Remove existing toast
    const existingToast = document.querySelector('.toast');
    if (existingToast) {
        existingToast.remove();
    }

    const toast = document.createElement('div');
    toast.className = `toast ${type}`;
    toast.innerHTML = `
    <span class="toast-icon">${type === 'success' ? '✓' : '✕'}</span>
    <span class="toast-message">${escapeHtml(message)}</span>
  `;

    document.body.appendChild(toast);

    // Auto-remove after 3 seconds
    setTimeout(() => {
        toast.remove();
    }, 3000);
}

// ==========================================
// Utility Functions
// ==========================================
function formatTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    const diff = now - date;

    // Less than 1 minute
    if (diff < 60000) {
        return 'Just now';
    }
    // Less than 1 hour
    if (diff < 3600000) {
        const mins = Math.floor(diff / 60000);
        return `${mins}m ago`;
    }
    // Less than 24 hours
    if (diff < 86400000) {
        const hours = Math.floor(diff / 3600000);
        return `${hours}h ago`;
    }
    // Otherwise show date
    return date.toLocaleDateString('en-US', { month: 'short', day: 'numeric' });
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}
