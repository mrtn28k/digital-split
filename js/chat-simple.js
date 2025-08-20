/**
 * SplitX Chat System - Simplified Version
 * Clean implementation without variable conflicts
 */

// ===== CHAT-SPECIFIC VARIABLES =====
let chatUser = null;
let chatStorage = {};
let activeContact = null;
let activeContactData = null;

// ===== IMMEDIATE EXPORTS =====
window.initializeChatInterface = function() {
    console.log('🚀 Initializing Chat Interface...');
    console.log('🔍 Debug info:', {
        currentUser: window.currentUser,
        localStorage_data: localStorage.getItem('splitx_data'),
        localStorage_user: localStorage.getItem('splitx_current_user')
    });
    
    try {
        // Get current user from global window object
        if (window.currentUser) {
            chatUser = window.currentUser;
            console.log('✅ Chat using global user:', chatUser.name);
        } else {
            // Fallback: try to get from localStorage
            const userJson = localStorage.getItem('splitx_current_user') || localStorage.getItem('splitx_user');
            if (userJson) {
                chatUser = JSON.parse(userJson);
                console.log('✅ Chat using stored user:', chatUser.name);
            } else {
                console.log('❌ No user found for chat');
                showChatError();
                return;
            }
        }
        
        initializeChatCore();
        
        // Add a small delay to ensure DOM is ready
        setTimeout(() => {
            loadContacts();
            setupMessageInput();
        }, 100);
        
        console.log('✅ Chat Interface Initialized Successfully');
    } catch (error) {
        console.error('❌ Error initializing chat interface:', error);
        showChatError();
    }
};

window.initializeChatSystem = function() {
    console.log('🔧 Window chat system called');
    window.initializeChatInterface();
};

function showChatError() {
    const chatContainer = document.getElementById('chat-messages') || document.querySelector('#section-chat .p-4');
    if (chatContainer) {
        chatContainer.innerHTML = `
            <div class="text-center py-8">
                <i class="fas fa-exclamation-triangle text-red-500 text-4xl mb-4"></i>
                <p class="text-red-600 text-lg mb-2">Chat System Error</p>
                <p class="text-gray-600">Unable to initialize chat. Please refresh the page.</p>
            </div>
        `;
    }
}

// Simple chat initialization
function initializeChatCore() {
    try {
        console.log('💬 Starting chat system core...');
        
        // Initialize chat storage
        if (!chatUser) return false;
        
        if (!chatStorage[chatUser.id]) {
            chatStorage[chatUser.id] = {};
        }
        
        // Load sample chat data if needed
        loadSampleChatData();
        
        console.log('✅ Chat system core initialized');
        return true;
    } catch (error) {
        console.error('❌ Chat system core error:', error);
        return false;
    }
}

function loadSampleChatData() {
    // Create sample chat data if none exists
    const chatData = localStorage.getItem('splitx_chat_data');
    if (!chatData) {
        const sampleData = {
            chats: [
                {
                    id: 'sample_chat_1',
                    name: 'Sample Group',
                    participants: [chatUser?.email || 'user@test.com', 'admin@test.com'],
                    messages: [
                        {
                            id: 'msg_1',
                            sender: 'admin@test.com',
                            text: 'Welcome to SplitX Chat!',
                            timestamp: new Date().toISOString()
                        }
                    ]
                }
            ],
            unreadCounts: {}
        };
        localStorage.setItem('splitx_chat_data', JSON.stringify(sampleData));
        console.log('📝 Sample chat data created');
    }
}

// Simplified contact loading
function loadContacts() {
    try {
        console.log('🔄 Loading contacts...');
        
        // Update user display name first
        const userDisplayName = document.getElementById('user-display-name');
        if (userDisplayName && chatUser) {
            userDisplayName.textContent = chatUser.name || 'User';
        }
        
        const data = JSON.parse(localStorage.getItem('splitx_data')) || { users: [] };
        console.log('📊 Data from storage:', data);
        
        const users = data.users || [];
        console.log('👥 Total users found:', users.length);
        
        // Filter out current user and show others as contacts
        const contacts = users.filter(user => 
            chatUser && user.id !== chatUser.id && user.active !== false
        );
        
        console.log('📝 Filtered contacts:', contacts.length, contacts);
        
        // Try multiple possible element selectors
        const contactsList = document.getElementById('contact-list') || 
                           document.getElementById('contacts-list') || 
                           document.querySelector('.contacts-container') ||
                           document.querySelector('#contact-list') ||
                           document.querySelector('#sidebar .overflow-y-auto');
        
        console.log('🎯 Found contacts container:', !!contactsList);
        
        if (contactsList) {
            if (contacts.length === 0) {
                contactsList.innerHTML = `
                    <div class="text-center py-8">
                        <i class="fas fa-users text-gray-300 text-3xl mb-3"></i>
                        <p class="text-gray-500 text-sm">No contacts found</p>
                        <p class="text-gray-400 text-xs mt-2">Create some users to chat with</p>
                        <button onclick="createSampleContacts()" class="mt-3 px-3 py-1 bg-blue-500 text-white rounded text-xs hover:bg-blue-600">
                            Add Sample Contacts
                        </button>
                    </div>
                `;
            } else {
                contactsList.innerHTML = contacts.map(contact => `
                    <div class="contact-item p-3 border-b border-gray-200 hover:bg-gray-50 cursor-pointer rounded-lg mb-1" 
                         onclick="openChat('${contact.id}')">
                        <div class="flex items-center space-x-3">
                            <div class="w-8 h-8 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                                ${(contact.name || 'U')[0].toUpperCase()}
                            </div>
                            <div class="flex-1">
                                <div class="font-medium text-gray-900 text-sm">${contact.name || 'Unknown User'}</div>
                                <div class="text-xs text-gray-500">${contact.email || ''}</div>
                            </div>
                            <div class="text-xs text-gray-400">
                                <i class="fas fa-circle text-green-400"></i>
                            </div>
                        </div>
                    </div>
                `).join('');
            }
        } else {
            console.error('❌ Could not find contacts container element');
        }
        
        console.log('✅ Contacts loaded:', contacts.length);
    } catch (error) {
        console.error('❌ Error loading contacts:', error);
        
        // Show error in contacts area
        const contactsList = document.getElementById('contact-list');
        if (contactsList) {
            contactsList.innerHTML = `
                <div class="text-center py-8">
                    <i class="fas fa-exclamation-triangle text-red-500 text-3xl mb-3"></i>
                    <p class="text-red-600 text-sm">Error loading contacts</p>
                    <p class="text-gray-500 text-xs">${error.message}</p>
                </div>
            `;
        }
    }
}

// Simple chat opening function
window.openChat = function(contactId) {
    console.log('💬 Opening chat with:', contactId);
    
    // Find the contact info
    const data = JSON.parse(localStorage.getItem('splitx_data')) || { users: [] };
    const contact = data.users.find(u => u.id == contactId);
    
    if (contact) {
        activeContact = contactId;
        activeContactData = contact;
        console.log('✅ Set active contact:', contact.name);
        
        // Load existing messages for this chat
        loadChatMessages(contactId);
    }
    
    // Update the chat header and messages area
    const chatArea = document.getElementById('chat-messages') || document.querySelector('#chat-content');
    if (chatArea) {
        // Show existing messages or welcome message
        const messages = getChatMessages(contactId);
        if (messages.length > 0) {
            displayChatMessages(messages);
        } else {
            chatArea.innerHTML = `
                <div class="flex-1 overflow-y-auto p-4 bg-gray-50" id="messages-container">
                    <div class="text-center py-8">
                        <div class="w-16 h-16 bg-blue-500 text-white rounded-full flex items-center justify-center text-2xl font-medium mx-auto mb-4">
                            ${(contact?.name || 'U')[0].toUpperCase()}
                        </div>
                        <p class="text-lg font-semibold text-gray-800">${contact?.name || 'Unknown User'}</p>
                        <p class="text-sm text-gray-500 mb-4">${contact?.email || ''}</p>
                        <p class="text-gray-600">Start a conversation with ${contact?.name || 'this user'}!</p>
                    </div>
                </div>
            `;
        }
    }
    
    // Update chat header if it exists
    const chatHeader = document.querySelector('#chat-content .bg-white.border-b');
    if (chatHeader && contact) {
        chatHeader.innerHTML = `
            <div class="flex items-center justify-between p-4">
                <div class="flex items-center space-x-3">
                    <div class="w-10 h-10 bg-blue-500 text-white rounded-full flex items-center justify-center text-sm font-medium">
                        ${(contact.name || 'U')[0].toUpperCase()}
                    </div>
                    <div>
                        <h3 class="font-semibold text-gray-800">${contact.name || 'Unknown User'}</h3>
                        <p class="text-sm text-green-600">Online</p>
                    </div>
                </div>
                <div class="flex space-x-2">
                    <button class="p-2 text-gray-500 hover:text-gray-700">
                        <i class="fas fa-phone"></i>
                    </button>
                    <button class="p-2 text-gray-500 hover:text-gray-700">
                        <i class="fas fa-video"></i>
                    </button>
                </div>
            </div>
        `;
    }
};

// Send message function
window.sendMessage = function() {
    console.log('📤 Sending message...');
    
    if (!activeContact || !activeContactData) {
        console.log('❌ No active contact selected');
        return;
    }
    
    const messageInput = document.getElementById('message-input') || document.querySelector('input[placeholder*="message"]');
    if (!messageInput) {
        console.log('❌ No message input found');
        return;
    }
    
    const messageText = messageInput.value.trim();
    if (!messageText) {
        console.log('❌ No message text to send');
        return;
    }
    
    // Clear the input
    messageInput.value = '';
    
    // Create message object
    const message = {
        id: Date.now(),
        text: messageText,
        sender: chatUser?.email || 'unknown',
        senderName: chatUser?.name || 'Unknown',
        receiver: activeContactData.email,
        receiverName: activeContactData.name,
        timestamp: new Date().toISOString(),
        chatId: getChatId(chatUser?.email, activeContactData.email)
    };
    
    console.log('📝 Created message:', message);
    
    // Save message to localStorage
    saveChatMessage(message);
    
    // Add message to chat area
    addMessageToChat(message);
    
    // Simulate contact response after a delay
    setTimeout(() => {
        simulateContactResponse(messageText);
    }, 1500 + Math.random() * 2000); // Random delay between 1.5-3.5 seconds
};

// Function to simulate contact responses
function simulateContactResponse(originalMessage) {
    if (!activeContactData) return;
    
    const responses = [
        "That's interesting!",
        "Thanks for letting me know.",
        "I agree with you.",
        "Can you tell me more about that?",
        "Sounds good to me!",
        "I'll think about it.",
        "That makes sense.",
        "Let me get back to you on that.",
        "Good point!",
        "I see what you mean."
    ];
    
    // Pick a random response
    const responseText = responses[Math.floor(Math.random() * responses.length)];
    
    const responseMessage = {
        id: Date.now() + 1,
        text: responseText,
        sender: activeContactData.email,
        senderName: activeContactData.name,
        receiver: chatUser?.email,
        receiverName: chatUser?.name,
        timestamp: new Date().toISOString(),
        chatId: getChatId(chatUser?.email, activeContactData.email)
    };
    
    // Save response message
    saveChatMessage(responseMessage);
    
    // Add response to chat area
    addMessageToChat(responseMessage);
    
    console.log('🤖 Simulated response from:', activeContactData.name);
};

// Add message to chat display
function addMessageToChat(message) {
    const chatMessages = document.getElementById('chat-messages') || document.querySelector('.overflow-y-auto');
    if (!chatMessages) return;
    
    const isOwnMessage = message.sender === (chatUser?.email || 'unknown');
    const time = new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    
    const messageHtml = `
        <div class="mb-4 ${isOwnMessage ? 'text-right' : 'text-left'}">
            <div class="inline-block max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                isOwnMessage 
                    ? 'bg-indigo-600 text-white' 
                    : 'bg-white text-gray-800 shadow-sm border'
            }">
                <p class="text-sm">${message.text}</p>
                <p class="text-xs mt-1 ${isOwnMessage ? 'text-indigo-200' : 'text-gray-500'}">${time}</p>
            </div>
        </div>
    `;
    
    // If chat messages area is empty or has placeholder, replace it
    if (chatMessages.innerHTML.includes('Start a conversation') || chatMessages.innerHTML.includes('text-center')) {
        chatMessages.innerHTML = `<div class="flex-1 overflow-y-auto p-4 bg-gray-50" id="messages-container"></div>`;
    }
    
    const messagesContainer = document.getElementById('messages-container') || chatMessages;
    messagesContainer.insertAdjacentHTML('beforeend', messageHtml);
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Generate chat ID from two users
function getChatId(user1, user2) {
    return [user1, user2].sort().join('_');
}

// Save message to localStorage
function saveChatMessage(message) {
    try {
        let chatData = JSON.parse(localStorage.getItem('splitx_chat_messages')) || {};
        
        if (!chatData[message.chatId]) {
            chatData[message.chatId] = [];
        }
        
        chatData[message.chatId].push(message);
        
        localStorage.setItem('splitx_chat_messages', JSON.stringify(chatData));
        console.log('💾 Message saved to localStorage');
    } catch (error) {
        console.error('❌ Error saving message:', error);
    }
}

// Get chat messages for a specific contact
function getChatMessages(contactId) {
    try {
        const data = JSON.parse(localStorage.getItem('splitx_data')) || { users: [] };
        const contact = data.users.find(u => u.id == contactId);
        if (!contact) return [];
        
        const chatId = getChatId(chatUser?.email, contact.email);
        const chatData = JSON.parse(localStorage.getItem('splitx_chat_messages')) || {};
        
        return chatData[chatId] || [];
    } catch (error) {
        console.error('❌ Error loading chat messages:', error);
        return [];
    }
}

// Load and display chat messages
function loadChatMessages(contactId) {
    const messages = getChatMessages(contactId);
    if (messages.length > 0) {
        displayChatMessages(messages);
    }
}

// Display multiple messages
function displayChatMessages(messages) {
    const chatMessages = document.getElementById('chat-messages') || document.querySelector('.overflow-y-auto');
    if (!chatMessages) return;
    
    chatMessages.innerHTML = `<div class="flex-1 overflow-y-auto p-4 bg-gray-50" id="messages-container"></div>`;
    
    const messagesContainer = document.getElementById('messages-container');
    
    messages.forEach(message => {
        const isOwnMessage = message.sender === (chatUser?.email || 'unknown');
        const time = new Date(message.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
        
        const messageHtml = `
            <div class="mb-4 ${isOwnMessage ? 'text-right' : 'text-left'}">
                <div class="inline-block max-w-xs lg:max-w-md px-4 py-2 rounded-lg ${
                    isOwnMessage 
                        ? 'bg-indigo-600 text-white' 
                        : 'bg-white text-gray-800 shadow-sm border'
                }">
                    <p class="text-sm">${message.text}</p>
                    <p class="text-xs mt-1 ${isOwnMessage ? 'text-indigo-200' : 'text-gray-500'}">${time}</p>
                </div>
            </div>
        `;
        
        messagesContainer.insertAdjacentHTML('beforeend', messageHtml);
    });
    
    // Scroll to bottom
    messagesContainer.scrollTop = messagesContainer.scrollHeight;
}

// Setup message input with Enter key support
function setupMessageInput() {
    const messageInput = document.getElementById('message-input') || document.querySelector('input[placeholder*="message"]');
    if (messageInput) {
        messageInput.addEventListener('keypress', function(e) {
            if (e.key === 'Enter') {
                e.preventDefault();
                sendMessage();
            }
        });
        console.log('✅ Message input setup with Enter key support');
    }
}

// Function to create sample contacts for testing
window.createSampleContacts = function() {
    console.log('🔄 Creating sample contacts...');
    
    let data = JSON.parse(localStorage.getItem('splitx_data')) || { users: [], bills: [] };
    
    const sampleUsers = [
        { id: 'user1', name: 'Abi', email: 'abi@test.com', role: 'user', active: true },
        { id: 'user2', name: 'John', email: 'john@test.com', role: 'user', active: true },
        { id: 'user3', name: 'Sarah', email: 'sarah@test.com', role: 'user', active: true },
        { id: 'admin1', name: 'Admin', email: 'admin@test.com', role: 'admin', active: true }
    ];
    
    // Add users if they don't already exist
    sampleUsers.forEach(user => {
        if (!data.users.find(u => u.id === user.id)) {
            data.users.push(user);
        }
    });
    
    // Save updated data
    localStorage.setItem('splitx_data', JSON.stringify(data));
    console.log('✅ Sample contacts created');
    
    // Reload contacts
    setTimeout(() => {
        loadContacts();
    }, 100);
};

// Debug function to check data
window.debugChatData = function() {
    console.log('🔍 Debug Chat Data:');
    console.log('Current User:', chatUser);
    console.log('LocalStorage Data:', JSON.parse(localStorage.getItem('splitx_data') || '{}'));
    console.log('Contact List Element:', document.getElementById('contact-list'));
    
    // Try to reload contacts
    loadContacts();
};

console.log('💬 Chat-simple.js loaded - Clean chat functionality');
