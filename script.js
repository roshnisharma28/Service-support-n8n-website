// ============================
// SLIDER FUNCTIONALITY
// ============================
let currentSlide = 0;
const slides = document.querySelectorAll('.slide');
const prevBtn = document.getElementById('prevBtn');
const nextBtn = document.getElementById('nextBtn');

function showSlide(index) {
    slides.forEach(slide => slide.classList.remove('active'));
    
    if (index >= slides.length) {
        currentSlide = 0;
    }
    if (index < 0) {
        currentSlide = slides.length - 1;
    }
    
    slides[currentSlide].classList.add('active');
}

function nextSlide() {
    currentSlide++;
    showSlide(currentSlide);
}

function prevSlide() {
    currentSlide--;
    showSlide(currentSlide);
}

prevBtn.addEventListener('click', prevSlide);
nextBtn.addEventListener('click', nextSlide);
setInterval(nextSlide, 5000);

// ============================
// N8N WEBHOOK CHATBOT
// ============================

// **REPLACE WITH YOUR ACTUAL n8n WEBHOOK URL**
const N8N_WEBHOOK_URL = 'https://roshnisharmaa.app.n8n.cloud/webhook/771dffbb-9896-41eb-93b3-e4a74d1cc561/chat';

const chatToggleBtn = document.getElementById('chatToggleBtn');
const chatWindow = document.getElementById('chatWindow');
const chatMessages = document.getElementById('chatMessages');
const chatInput = document.getElementById('chatInput');
const sendButton = document.getElementById('sendButton');
const minimizeBtn = document.getElementById('minimizeBtn');
const enquireBtn = document.getElementById('enquireBtn');
const typingIndicator = document.getElementById('typingIndicator');

// Generate unique session ID (persists in browser)
let sessionId = localStorage.getItem('chatSessionId');
if (!sessionId) {
    sessionId = 'user_' + Date.now() + '_' + Math.random().toString(36).substr(2, 9);
    localStorage.setItem('chatSessionId', sessionId);
}

console.log('Chat Session ID:', sessionId); // For debugging

// Toggle chat window
function toggleChat() {
    chatToggleBtn.classList.toggle('active');
    chatWindow.classList.toggle('active');
}

chatToggleBtn.addEventListener('click', toggleChat);
minimizeBtn.addEventListener('click', toggleChat);
enquireBtn.addEventListener('click', () => {
    if (!chatWindow.classList.contains('active')) {
        toggleChat();
    }
});

// Add message to chat
function addMessage(text, sender) {
    const messageDiv = document.createElement('div');
    messageDiv.className = `message ${sender}`;
    
    if (sender === 'bot') {
        messageDiv.innerHTML = `
            <div class="message-avatar">🏥</div>
            <div class="message-content">
                ${formatMessageText(text)}
            </div>
        `;
    } else {
        messageDiv.innerHTML = `
            <div class="message-content">
                ${formatMessageText(text)}
            </div>
        `;
    }
    
    chatMessages.appendChild(messageDiv);
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Format message text
function formatMessageText(text) {
    const paragraphs = text.split('\n').filter(p => p.trim());
    return paragraphs.map(p => `<p>${escapeHtml(p)}</p>`).join('');
}

// Escape HTML to prevent XSS
function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

// Show typing indicator
function showTypingIndicator() {
    typingIndicator.classList.add('active');
    chatMessages.scrollTop = chatMessages.scrollHeight;
}

// Hide typing indicator
function hideTypingIndicator() {
    typingIndicator.classList.remove('active');
}

// Send message to n8n webhook
async function sendMessageToN8N(message) {
    try {
        showTypingIndicator();
        sendButton.disabled = true;

        const response = await fetch(N8N_WEBHOOK_URL, {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json',
            },
            body: JSON.stringify({
                chatInput: message,
                sessionId: sessionId  // REQUIRED for memory
            })
        });

        if (!response.ok) {
            throw new Error(`HTTP error! status: ${response.status}`);
        }

        const data = await response.json();
        
        hideTypingIndicator();
        sendButton.disabled = false;

        // Handle response - adjust based on your n8n workflow output
        let botReply = '';
        
        if (data.output) {
            botReply = data.output;
        } else if (data.response) {
            botReply = data.response;
        } else if (data.message) {
            botReply = data.message;
        } else if (data.text) {
            botReply = data.text;
        } else if (typeof data === 'string') {
            botReply = data;
        } else {
            botReply = 'I received your message. How else can I help you with your service request?';
        }

        addMessage(botReply, 'bot');

    } catch (error) {
        console.error('Error sending message to n8n:', error);
        hideTypingIndicator();
        sendButton.disabled = false;
        
        addMessage(
            'Sorry, I\'m having trouble connecting. Please call our toll-free number 1800-266-8800 or email us at support@medivisionglobal.com',
            'bot'
        );
    }
}

// Send message function
function sendMessage() {
    const message = chatInput.value.trim();
    
    if (!message) return;
    
    // Add user message to chat
    addMessage(message, 'user');
    
    // Clear input
    chatInput.value = '';
    
    // Send to n8n webhook
    sendMessageToN8N(message);
}

// Event listeners
sendButton.addEventListener('click', sendMessage);

chatInput.addEventListener('keypress', (e) => {
    if (e.key === 'Enter' && !e.shiftKey) {
        e.preventDefault();
        sendMessage();
    }
});

// ============================
// CONTACT FORM
// ============================
const contactForm = document.getElementById('contactForm');

contactForm.addEventListener('submit', (e) => {
    e.preventDefault();
    alert('Thank you for contacting MediVision Global! We will respond within 24 hours.');
    contactForm.reset();
});

// ============================
// SMOOTH SCROLLING
// ============================
document.querySelectorAll('a[href^="#"]').forEach(anchor => {
    anchor.addEventListener('click', function (e) {
        e.preventDefault();
        const target = document.querySelector(this.getAttribute('href'));
        if (target) {
            target.scrollIntoView({ behavior: 'smooth', block: 'start' });
        }
    });
});


