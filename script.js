// API Configuration
const API_ENDPOINT = 'https://vllm-test-openai.vercel.app/puja/Girlfriend';

// State management
let userName = '';
let userId = '';

// DOM Elements
const welcomeScreen = document.getElementById('welcomeScreen');
const chatScreen = document.getElementById('chatScreen');
const nameInput = document.getElementById('nameInput');
const startChatBtn = document.getElementById('startChatBtn');
const displayUserName = document.getElementById('displayUserName');
const displayUserId = document.getElementById('displayUserId');
const messagesContainer = document.getElementById('messagesContainer');
const messageInput = document.getElementById('messageInput');
const sendBtn = document.getElementById('sendBtn');

// Generate random user ID
function generateUserId() {
    const randomStr = Math.random().toString(36).substring(2, 10);
    const timestamp = Date.now().toString().slice(-4);
    return `user_${randomStr}_${timestamp}`;
}

// Initialize user session
function initializeUser() {
    // Check if user exists in session storage (for tab refresh)
    userId = sessionStorage.getItem('chatUserId');
    userName = sessionStorage.getItem('chatUserName');

    if (userId && userName) {
        // User exists, show chat directly
        showChatScreen();
    } else {
        // New user, show welcome screen
        showWelcomeScreen();
    }
}

// Show welcome screen
function showWelcomeScreen() {
    welcomeScreen.classList.remove('hidden');
    chatScreen.classList.add('hidden');
    nameInput.value = '';
    nameInput.focus();
}

// Show chat screen
function showChatScreen() {
    welcomeScreen.classList.add('hidden');
    chatScreen.classList.remove('hidden');
    displayUserName.textContent = userName;
    displayUserId.textContent = userId;
    messageInput.focus();
}

// Start chat - generate user ID and show chat screen
async function startChat(name) {
    if (!name.trim()) {
        alert('Please enter your name');
        return;
    }

    userName = name.trim();
    userId = generateUserId();

    // Save to session storage (persists until tab is closed)
    sessionStorage.setItem('chatUserId', userId);
    sessionStorage.setItem('chatUserName', userName);

    // Show chat screen
    showChatScreen();

    // Hit API with initial greeting
    await sendFirstMessage();
}

// Send first message when user joins
async function sendFirstMessage() {
    showTypingIndicator();

    try {
        const response = await fetch(API_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: `I am ${userName}`,
                conversation_id: userId,
                max_tokens: 100,
                temperature: 0.8
            })
        });

        const data = await response.json();

        removeTypingIndicator();

        if (data.response) {
            addMessage(data.response, 'ai');
        } else {
            addMessage("Hello! I'm your AI companion. How can I help you today?", 'ai');
        }
    } catch (error) {
        removeTypingIndicator();
        console.error('Error:', error);
        addMessage("Hello! I'm your AI companion. How can I help you today?", 'ai');
    }
}

// Send message to API
async function sendMessage(message) {
    if (!message.trim()) return;

    // Add user message to chat
    addMessage(message, 'user');
    messageInput.value = '';

    // Show typing indicator
    showTypingIndicator();

    try {
        const response = await fetch(API_ENDPOINT, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                message: message,
                conversation_id: userId,
                max_tokens: 100,
                temperature: 0.8
            })
        });

        const data = await response.json();

        removeTypingIndicator();

        if (data.response) {
            addMessage(data.response, 'ai');
        } else {
            showError('Unable to get response. Please try again.');
        }
    } catch (error) {
        removeTypingIndicator();
        console.error('Error:', error);
        showError('Failed to connect to server. Please check your connection.');
    }
}

// Add message to chat
function addMessage(content, type) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${type}`;

    const messageContent = document.createElement('div');
    messageContent.className = 'message-content';
    messageContent.textContent = content;

    messageDiv.appendChild(messageContent);
    messagesContainer.appendChild(messageDiv);

    // Scroll to bottom
    scrollToBottom();
}

// Show typing indicator
function showTypingIndicator() {
    const typingDiv = document.createElement('div');
    typingDiv.className = 'message ai';
    typingDiv.id = 'typingIndicator';

    const typingContent = document.createElement('div');
    typingContent.className = 'typing-indicator';
    typingContent.innerHTML = '<span></span><span></span><span></span>';

    typingDiv.appendChild(typingContent);
    messagesContainer.appendChild(typingDiv);

    scrollToBottom();
}

// Remove typing indicator
function removeTypingIndicator() {
    const typingIndicator = document.getElementById('typingIndicator');
    if (typingIndicator) {
        typingIndicator.remove();
    }
}

// Show error message
function showError(message) {
    const errorDiv = document.createElement('div');
    errorDiv.className = 'error-message';
    errorDiv.textContent = message;
    messagesContainer.appendChild(errorDiv);
    scrollToBottom();

    // Remove error after 5 seconds
    setTimeout(() => {
        errorDiv.remove();
    }, 5000);
}

// Scroll to bottom of messages
function scrollToBottom() {
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Event Listeners
startChatBtn.addEventListener('click', () => {
    startChat(nameInput.value);
});

nameInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        startChat(nameInput.value);
    }
});

sendBtn.addEventListener('click', () => {
    sendMessage(messageInput.value);
});

messageInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter') {
        sendMessage(messageInput.value);
    }
});

// Initialize on page load
document.addEventListener('DOMContentLoaded', () => {
    initializeUser();
});

// Clear session when tab is closed (handled automatically by sessionStorage)
// But we can add explicit cleanup if needed
window.addEventListener('beforeunload', () => {
    // Session storage will be cleared automatically when tab closes
    // No explicit cleanup needed
});
