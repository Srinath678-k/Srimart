// Rule-Based Support Chat Widget Feature

const CSS_CONTENT = `
.chat-widget-container {
    position: fixed;
    bottom: 25px;
    right: 25px;
    z-index: 9995;
    font-family: 'Inter', sans-serif;
}
.chat-widget-toggle {
    width: 60px;
    height: 60px;
    border-radius: 50%;
    background: linear-gradient(135deg, var(--primary-color, #0B6E4F) 0%, var(--primary-hover, #08563d) 100%);
    color: #fff;
    border: none;
    cursor: pointer;
    box-shadow: 0 6px 20px rgba(0, 0, 0, 0.25);
    display: flex;
    align-items: center;
    justify-content: center;
    font-size: 1.6rem;
    transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275);
}
.chat-widget-toggle:hover {
    transform: scale(1.08) rotate(15deg);
    background: linear-gradient(135deg, var(--secondary-color, #FFB100) 0%, var(--secondary-hover, #e6a000) 100%);
    color: #000;
}
.chat-widget-panel {
    position: absolute;
    bottom: 75px;
    right: 0;
    width: 360px;
    height: 480px;
    background: var(--surface-color, #fff);
    border-radius: 16px;
    box-shadow: 0 10px 40px rgba(0, 0, 0, 0.2);
    display: flex;
    flex-direction: column;
    overflow: hidden;
    transform: scale(0.9) translateY(20px);
    opacity: 0;
    pointer-events: none;
    transition: transform 0.3s cubic-bezier(0.175, 0.885, 0.32, 1.275), opacity 0.25s ease;
    border: 1px solid var(--border-color, #e0e0e0);
}
.chat-widget-panel.active {
    transform: scale(1) translateY(0);
    opacity: 1;
    pointer-events: all;
}
.chat-widget-header {
    background: linear-gradient(135deg, var(--primary-color, #0B6E4F) 0%, var(--primary-hover, #08563d) 100%);
    color: #fff;
    padding: 16px 20px;
    display: flex;
    justify-content: space-between;
    align-items: center;
}
.chat-widget-header h3 {
    margin: 0;
    font-size: 1.1rem;
    font-weight: 600;
    display: flex;
    align-items: center;
    gap: 8px;
}
.chat-widget-close {
    background: none;
    border: none;
    color: rgba(255, 255, 255, 0.8);
    font-size: 1.2rem;
    cursor: pointer;
    padding: 4px;
    line-height: 1;
    transition: color var(--transition-fast);
}
.chat-widget-close:hover {
    color: #fff;
}
.chat-widget-messages {
    flex: 1;
    padding: 16px;
    overflow-y: auto;
    display: flex;
    flex-direction: column;
    gap: 12px;
    background: var(--bg-surface, #f8f9fa);
}
.chat-message {
    max-width: 80%;
    padding: 10px 14px;
    border-radius: 12px;
    font-size: 0.9rem;
    line-height: 1.4;
    word-break: break-word;
    animation: fadeIn 0.3s ease;
}
.chat-message.bot {
    align-self: flex-start;
    background: var(--surface-color, #fff);
    color: var(--text-primary, #333);
    border-bottom-left-radius: 4px;
    box-shadow: 0 2px 6px rgba(0, 0, 0, 0.05);
    border: 1px solid var(--border-color, #eee);
}
.chat-message.bot a {
    color: var(--primary-color, #0B6E4F);
    font-weight: 600;
    text-decoration: underline;
}
.chat-message.user {
    align-self: flex-end;
    background: var(--primary-color, #0B6E4F);
    color: #fff;
    border-bottom-right-radius: 4px;
    box-shadow: 0 2px 6px rgba(11, 110, 79, 0.2);
}
.chat-widget-input-area {
    padding: 12px 16px;
    background: var(--surface-color, #fff);
    border-top: 1px solid var(--border-color, #e0e0e0);
    display: flex;
    gap: 8px;
}
.chat-widget-input {
    flex: 1;
    padding: 10px 14px;
    border: 1px solid var(--border-color, #e0e0e0);
    border-radius: 20px;
    font-size: 0.9rem;
    outline: none;
    background: var(--bg-surface, #f8f9fa);
    color: var(--text-primary, #333);
    transition: border-color var(--transition-fast);
}
.chat-widget-input:focus {
    border-color: var(--primary-color, #0B6E4F);
    background: var(--surface-color, #fff);
}
.chat-widget-send {
    width: 38px;
    height: 38px;
    border-radius: 50%;
    background-color: var(--primary-color, #0B6E4F);
    color: #fff;
    border: none;
    display: flex;
    align-items: center;
    justify-content: center;
    cursor: pointer;
    font-size: 0.95rem;
    transition: background-color var(--transition-fast), transform 0.2s;
}
.chat-widget-send:hover {
    background-color: var(--primary-hover);
    transform: scale(1.05);
}
@media (max-width: 768px) {
    .chat-widget-container {
        position: fixed;
        bottom: var(--bottom-offset, 72px);
        right: 14px;
        z-index: 9995;
    }
    .chat-widget-toggle {
        width: 44px;
        height: 44px;
        font-size: 1.1rem;
        box-shadow: 0 4px 14px rgba(0, 0, 0, 0.2);
    }
    .chat-widget-panel {
        position: fixed;
        bottom: calc(var(--bottom-offset, 72px) + 56px);
        right: 14px;
        left: auto;
        width: calc(100vw - 28px);
        max-width: 340px;
        height: calc(100vh - 160px);
        height: calc(100svh - 160px);
        height: calc(100dvh - 160px);
        max-height: 400px;
        border-radius: 16px;
        z-index: 9996;
    }

    body.cart-page .chat-widget-container,
    body.checkout-page .chat-widget-container,
    body.product-page .chat-widget-container {
        display: none !important;
    }
}
`;

function getBotResponse(input) {
    const text = input.toLowerCase().trim();
    if (text.includes('track') || (text.includes('where') && text.includes('order')) || text.includes('status')) {
        return "You can track your active orders in your Profile under the Order History tab. We also simulate a live order tracking map for active orders!";
    }
    if (text.includes('profile') || text.includes('account') || text.includes('address') || text.includes('password') || text.includes('edit info') || text.includes('details')) {
        return "You can view and manage your profile details, save delivery addresses, and change your password in the <a href='profile.html'>Profile page</a>.";
    }
    if (text.includes('return') || text.includes('refund') || text.includes('replace') || text.includes('exchange')) {
        return "Our return policy allows returns within 15 days of delivery for most items. Visit our Returns & Refund policy page or click 'Return Item' in your Order history on your profile page.";
    }
    if (text.includes('pay') || text.includes('failed') || text.includes('decline') || text.includes('money') || text.includes('charge')) {
        return "If your payment failed but money was deducted, it will be refunded automatically within 3-5 business days. Please double-check your card details or try UPI / Wallet payment.";
    }
    if (text.includes('coupon') || text.includes('promo') || text.includes('code') || text.includes('discount') || text.includes('apply')) {
        return "You can apply coupons on the Checkout page or Cart page. Enter the code (e.g. WELCOME100, SAVE20) in the promo box and click 'Apply'.";
    }
    if (text.includes('contact') || text.includes('support') || text.includes('agent') || text.includes('human') || text.includes('help') || text.includes('talk') || text.includes('phone') || text.includes('email')) {
        return "You can contact our support team at <a href='mailto:support@srimart.com'>support@srimart.com</a> or call us at +1-800-SRIMART. Or write to us via our <a href='contact.html'>Contact Us page</a>.";
    }
    // Fallback
    return "I'm not sure about that. Let me connect you with our support team! You can email us at <a href='mailto:support@srimart.com'>support@srimart.com</a> or visit our <a href='contact.html'>Contact Page</a>.";
}

function initChatWidget() {
    if (document.getElementById('chat-widget')) return;


    // Inject Styles
    const styleEl = document.createElement('style');
    styleEl.textContent = CSS_CONTENT;
    document.head.appendChild(styleEl);

    // Create Widget Container
    const container = document.createElement('div');
    container.id = 'chat-widget';
    container.className = 'chat-widget-container';

    container.innerHTML = `
        <button type="button" class="chat-widget-toggle" id="chat-toggle" aria-label="Open support chat">
            <i class="fas fa-comments"></i>
        </button>
        <div class="chat-widget-panel" id="chat-panel">
            <div class="chat-widget-header">
                <h3><i class="fas fa-robot"></i> SriMart Support</h3>
                <button type="button" class="chat-widget-close" id="chat-close" aria-label="Close chat"><i class="fas fa-times"></i></button>
            </div>
            <div class="chat-widget-messages" id="chat-messages">
                <!-- Messages will load here -->
            </div>
            <form class="chat-widget-input-area" id="chat-form">
                <input type="text" class="chat-widget-input" id="chat-input" placeholder="Type a message..." autocomplete="off" required>
                <button type="submit" class="chat-widget-send" aria-label="Send message"><i class="fas fa-paper-plane"></i></button>
            </form>
        </div>
    `;

    document.body.appendChild(container);

    const toggleBtn = document.getElementById('chat-toggle');
    const closeBtn = document.getElementById('chat-close');
    const panel = document.getElementById('chat-panel');
    const messagesContainer = document.getElementById('chat-messages');
    const form = document.getElementById('chat-form');
    const input = document.getElementById('chat-input');

    // Toggle panel
    toggleBtn.addEventListener('click', () => {
        panel.classList.toggle('active');
        if (panel.classList.contains('active')) {
            input.focus({ preventScroll: true });
            scrollToBottom();
        }
    });

    closeBtn.addEventListener('click', () => {
        panel.classList.remove('active');
    });

    // Close on outside click
    document.addEventListener('click', (e) => {
        if (!container.contains(e.target) && panel.classList.contains('active')) {
            panel.classList.remove('active');
        }
    });

    // Close on Escape key
    document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && panel.classList.contains('active')) {
            panel.classList.remove('active');
        }
    });

    // Load History
    let history = [];
    try {
        history = typeof safeParse === 'function'
            ? safeParse('srimart_chat_history', [], typeof sessionStorage !== 'undefined' ? sessionStorage : null)
            : JSON.parse(sessionStorage.getItem('srimart_chat_history')) || [];
        if (!Array.isArray(history)) history = [];
    } catch (e) {
        history = [];
    }

    if (history.length === 0) {
        history = [
            { sender: 'bot', text: 'Hi! I am your SriMart Assistant. How can I help you today? You can ask about order tracking, returns, payment issues, or coupons!' }
        ];
        saveHistory(history);
    }

    renderMessages();

    form.addEventListener('submit', (e) => {
        e.preventDefault();
        const userText = input.value.trim();
        if (!userText) return;

        // User Message
        addMessage('user', userText);
        input.value = '';

        // Simulating bot response
        setTimeout(() => {
            const botText = getBotResponse(userText);
            addMessage('bot', botText);
        }, 600);
    });

    function saveHistory(hist) {
        try {
            sessionStorage.setItem('srimart_chat_history', JSON.stringify(hist));
        } catch (e) {}
    }

    function renderMessages() {
        messagesContainer.innerHTML = '';
        history.forEach(msg => {
            const msgEl = document.createElement('div');
            msgEl.className = `chat-message ${msg.sender}`;
            if (msg.sender === 'user') {
                msgEl.textContent = msg.text;
            } else {
                msgEl.innerHTML = msg.text; // Predefined bot responses contain safe navigation links
            }
            messagesContainer.appendChild(msgEl);
        });
        scrollToBottom();
    }

    function addMessage(sender, text) {
        history.push({ sender, text });
        saveHistory(history);
        renderMessages();
    }

    function scrollToBottom() {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
}

// Auto-run if loaded as a module in browser (on homepage only)
if (typeof document !== 'undefined') {
    if (document.readyState === 'loading') {
        document.addEventListener('DOMContentLoaded', initChatWidget);
    } else {
        initChatWidget();
    }
}

