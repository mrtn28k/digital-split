/**
 * SplitX Chat System - Consolidated Chat Functionality
 * Simplified version to avoid variable conflicts
 */

// ===== CHAT-SPECIFIC VARIABLES (NO CONFLICTS) =====
let chatCurrentUser = null;
let chatStorage = {};
let activeContact = null;
let typingTimeout = null;
let isTyping = false;
let unreadCounts = {};
let emojiPickerVisible = false;
let currentChats = [];
let activeChat = null;

// ===== IMMEDIATE EXPORTS =====
window.initializeChatInterface = function() {
    console.log('🚀 Initializing Chat Interface...');
    try {
        // Get current user from global window object
        if (window.currentUser) {
            chatCurrentUser = window.currentUser;
            console.log('✅ Chat using global user:', chatCurrentUser.name);
        } else {
            // Fallback: try to get from localStorage
            const userJson = localStorage.getItem('splitx_current_user') || localStorage.getItem('splitx_user');
            if (userJson) {
                chatCurrentUser = JSON.parse(userJson);
                console.log('✅ Chat using stored user:', chatCurrentUser.name);
            } else {
                console.log('❌ No user found for chat');
                showChatError();
                return;
            }
        }
        
        initializeChatSystemCore();
        loadContacts();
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
function initializeChatSystemCore() {
    try {
        console.log('💬 Starting chat system core...');
        
        // Initialize chat storage
        initializeChatStorageSimple();
        
        // Load sample chat data if needed
        loadSampleChatData();
        
        console.log('✅ Chat system core initialized');
        return true;
    } catch (error) {
        console.error('❌ Chat system core error:', error);
        return false;
    }
}

function initializeChatStorageSimple() {
    if (!chatCurrentUser) return;
    
    // Initialize chat storage for current user
    if (!chatStorage[chatCurrentUser.id]) {
        chatStorage[chatCurrentUser.id] = {};
    }
    
    console.log('📁 Chat storage initialized for user:', chatCurrentUser.name);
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
                    participants: [chatCurrentUser?.email || 'user@test.com', 'admin@test.com'],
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

// Main chat initialization function
function initializeChatSystemMain() {
    try {
        // Load contacts or chats based on available UI
        if (document.getElementById('contacts-list')) {
            loadContacts(); // Modern chat UI
        } else {
            loadChats(); // Legacy chat UI
        }
        
        // Setup UI enhancements
        setupChatEnhancements();
        
        // Setup periodic updates
        setInterval(updateChatTimestamps, 60000); // Update timestamps every minute
        
        console.log('🚀 Chat system initialized successfully');
    } catch (error) {
        console.error('❌ Error initializing chat system:', error);
        showChatNotification('Failed to initialize chat system', 'error');
    }
}

function initializeCurrentUser() {
    console.log('🔄 Initializing current user...');
    
    // Try multiple storage keys for compatibility
    let userJson = localStorage.getItem('splitx_current_user') || 
                   localStorage.getItem('splitx_user') || 
                   localStorage.getItem('currentUser');
    
    console.log('💾 Found user data:', userJson);
    
    if (!userJson) {
        // If no user found, try to get from the global currentUser variable
        if (window.currentUser) {
            console.log('🌐 Using global currentUser:', window.currentUser);
            chatCurrentUser = window.currentUser;
        } else {
            // Additional fallback: manually try to find logged in user from data
            const data = JSON.parse(localStorage.getItem('splitx_data')) || { users: [] };
            if (data.users && data.users.length > 0) {
                // For testing, use the first user (Abi)
                const testUser = data.users.find(u => u.role === 'user') || data.users[0];
                if (testUser) {
                    console.log('🧪 Using test user for chat:', testUser);
                    chatCurrentUser = testUser;
                    // Store for future use
                    localStorage.setItem('splitx_current_user', JSON.stringify(testUser));
                    updateCurrentUserDisplay();
                    return chatCurrentUser;
                }
            }
            console.log('❌ No user found in any storage location');
            return null;
        }
    } else {
        chatCurrentUser = JSON.parse(userJson);
        console.log('👤 Parsed user from storage:', chatCurrentUser);
    }
    
    console.log('✅ Chat initialized for user:', chatCurrentUser);
    updateCurrentUserDisplay();
    return chatCurrentUser;
}

function initializeChatStorage() {
    try {
        const stored = localStorage.getItem('splitx_chats');
        chatStorage = stored ? JSON.parse(stored) : {
            directMessages: [],
            groupChats: [],
            unreadCounts: {}
        };
        
        // Ensure current user has a chat entry
        if (chatCurrentUser && !chatStorage[chatCurrentUser.id]) {
            chatStorage[chatCurrentUser.id] = {};
        }
        
        console.log('💾 Chat storage initialized');
    } catch (error) {
        console.error('❌ Error initializing chat storage:', error);
        chatStorage = {
            directMessages: [],
            groupChats: [],
            unreadCounts: {}
        };
        if (currentUser) {
            chatStorage[currentUser.id] = {};
        }
    }
}

function updateCurrentUserDisplay() {
    if (!currentUser) return;
    
    const elements = {
        'current-user-name': currentUser.name || 'Unknown User',
        'current-user-avatar': (currentUser.name || 'U')[0].toUpperCase(),
        'user-status-indicator': currentUser.online ? 'online' : 'offline'
    };

    Object.entries(elements).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) {
            if (id === 'user-status-indicator') {
                element.className = `status-indicator ${value}`;
            } else {
                element.textContent = value;
            }
        }
    });
}

// ===== CHAT STORAGE MANAGEMENT =====
function getChatStorage() {
    return chatStorage;
}

function saveChatStorage(data = null) {
    try {
        if (data) {
            chatStorage = data;
        }
        localStorage.setItem('splitx_chats', JSON.stringify(chatStorage));
    } catch (error) {
        console.error('❌ Error saving chat storage:', error);
    }
}

// ===== CONTACT MANAGEMENT FOR MODERN CHAT =====
function loadContacts() {
    try {
        const data = JSON.parse(localStorage.getItem('splitx_data')) || { users: [] };
        const contactsList = document.getElementById('contacts-list');
        
        if (!contactsList) {
            // If modern contacts list not found, load legacy chat list
            loadChats();
            return;
        }

        // Filter out current user and get other users
        const contacts = data.users.filter(user => 
            user.id !== currentUser.id && user.active !== false
        );

        if (contacts.length === 0) {
            contactsList.innerHTML = '<div class="text-center text-gray-500 py-4">No contacts available</div>';
            return;
        }

        const contactsHTML = contacts.map(contact => {
            const unreadCount = getUnreadCount(contact.id);
            const lastMessage = getLastMessage(contact.id);
            
            return `
                <div class="contact-item p-4 border-b border-gray-200 cursor-pointer hover:bg-gray-50 transition-colors" 
                     data-contact-id="${contact.id}" onclick="selectContact('${contact.id}')">
                    <div class="flex items-center space-x-3">
                        <div class="relative">
                            <div class="w-12 h-12 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                                ${(contact.name || 'U')[0].toUpperCase()}
                            </div>
                            <div class="absolute bottom-0 right-0 w-3 h-3 bg-green-500 rounded-full border-2 border-white ${contact.online ? '' : 'hidden'}"></div>
                        </div>
                        <div class="flex-1 min-w-0">
                            <h3 class="font-semibold text-gray-900 truncate">${contact.name || 'Unknown'}</h3>
                            <p class="text-sm text-gray-600 truncate">${lastMessage || 'No messages yet'}</p>
                        </div>
                        <div class="flex flex-col items-end space-y-1">
                            ${unreadCount > 0 ? `<span class="bg-blue-500 text-white text-xs rounded-full px-2 py-1 min-w-[20px] text-center">${unreadCount}</span>` : ''}
                            <span class="text-xs text-gray-500">${getContactLastSeen(contact.id)}</span>
                        </div>
                    </div>
                </div>
            `;
        }).join('');

        contactsList.innerHTML = contactsHTML;
        
        console.log(`👥 ${contacts.length} contacts loaded`);
    } catch (error) {
        console.error('❌ Error loading contacts:', error);
        showChatNotification('Failed to load contacts', 'error');
    }
}

function selectContact(contactId) {
    try {
        const data = JSON.parse(localStorage.getItem('splitx_data')) || { users: [] };
        const contact = data.users.find(user => user.id.toString() === contactId.toString());
        
        if (!contact) {
            showChatNotification('Contact not found', 'error');
            return;
        }

        activeContact = contact;
        
        // Update UI
        updateChatHeader(contact);
        loadChatMessages(contactId);
        
        // Mark messages as read
        markMessagesAsRead(contactId);
        
        // Update contact list to show active state
        updateActiveContactUI(contactId);
        
        console.log('💬 Selected contact:', contact.name);
    } catch (error) {
        console.error('❌ Error selecting contact:', error);
        showChatNotification('Failed to select contact', 'error');
    }
}

function updateChatHeader(contact) {
    const elements = {
        'chat-contact-name': contact.name || 'Unknown',
        'chat-contact-avatar': (contact.name || 'U')[0].toUpperCase(),
        'chat-contact-status': contact.online ? 'Online' : 'Last seen recently'
    };

    Object.entries(elements).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
        }
    });
    
    // Show chat area
    const chatArea = document.getElementById('chat-area');
    if (chatArea) {
        chatArea.classList.remove('hidden');
    }
}

function updateActiveContactUI(contactId) {
    // Remove active class from all contacts
    document.querySelectorAll('.contact-item').forEach(item => {
        item.classList.remove('bg-blue-50', 'border-l-4', 'border-blue-500');
    });
    
    // Add active class to selected contact
    const activeContactElement = document.querySelector(`[data-contact-id="${contactId}"]`);
    if (activeContactElement) {
        activeContactElement.classList.add('bg-blue-50', 'border-l-4', 'border-blue-500');
    }
}

// ===== MESSAGE MANAGEMENT FOR MODERN CHAT =====
function loadChatMessages(contactId) {
    try {
        const chatKey = getChatKey(currentUser.id, contactId);
        const messages = chatStorage[currentUser.id] && chatStorage[currentUser.id][chatKey] 
            ? chatStorage[currentUser.id][chatKey] 
            : [];

        const messagesContainer = document.getElementById('messages-container');
        if (!messagesContainer) {
            // If modern messages container not found, try legacy
            loadMessages();
            return;
        }

        if (messages.length === 0) {
            messagesContainer.innerHTML = `
                <div class="text-center text-gray-500 py-8">
                    <p>No messages yet. Start the conversation!</p>
                </div>
            `;
            return;
        }

        const messagesHTML = messages.map(message => createMessageHTML(message)).join('');
        messagesContainer.innerHTML = messagesHTML;
        
        // Scroll to bottom
        scrollToBottom();
        
        console.log(`💬 Loaded ${messages.length} messages`);
    } catch (error) {
        console.error('❌ Error loading messages:', error);
        showChatNotification('Failed to load messages', 'error');
    }
}

function createMessageHTML(message) {
    const isOwnMessage = message.senderId === currentUser.id || message.sender === currentUser.email;
    const messageClass = isOwnMessage ? 'ml-auto bg-blue-500 text-white' : 'mr-auto bg-gray-200 text-gray-800';
    const alignClass = isOwnMessage ? 'justify-end' : 'justify-start';
    
    return `
        <div class="flex ${alignClass} mb-4">
            <div class="max-w-xs lg:max-w-md px-4 py-2 rounded-lg shadow ${messageClass}">
                <p class="text-sm">${escapeHtml(message.content || message.text)}</p>
                <div class="flex items-center justify-between mt-1">
                    <span class="text-xs opacity-75">${formatMessageTime(message.timestamp)}</span>
                    ${isOwnMessage ? `<span class="text-xs opacity-75 ml-2">${getMessageStatus(message)}</span>` : ''}
                </div>
            </div>
        </div>
    `;
}

function sendMessage() {
    // Modern chat send message
    const messageInput = document.getElementById('message-input');
    if (messageInput && activeContact) {
        const content = messageInput.value.trim();
        if (!content) return;

        try {
            const message = {
                id: generateMessageId(),
                senderId: currentUser.id,
                receiverId: activeContact.id,
                content: content,
                timestamp: Date.now(),
                read: false,
                delivered: true
            };

            // Save message to storage
            saveMessage(message);
            
            // Update UI
            appendMessageToUI(message);
            
            // Clear input
            messageInput.value = '';
            
            // Scroll to bottom
            scrollToBottom();
            
            // Update contacts list
            loadContacts();
            
            console.log('📤 Message sent');
        } catch (error) {
            console.error('❌ Error sending message:', error);
            showChatNotification('Failed to send message', 'error');
        }
        return;
    }

    // Legacy chat send message
    if (!activeChat || !currentUser) return;

    const input = document.getElementById('message-input');
    if (!input) return;

    const text = input.value.trim();
    if (!text) return;
    
    const message = {
        id: Date.now(),
        sender: currentUser.email,
        text: text,
        timestamp: new Date().toISOString(),
        type: 'message'
    };

    // Update chat data
    const chatData = getChatStorage();
    const isGroup = activeChat.members !== undefined;
    const chatList = isGroup ? chatData.groupChats : chatData.directMessages;
    const chatIndex = chatList.findIndex(c => c.id === activeChat.id);

    if (chatIndex !== -1) {
        chatList[chatIndex].messages.push(message);
        
        // Update unread counts for other participants
        const recipients = isGroup ? activeChat.members : activeChat.participants;
        recipients.forEach(recipient => {
            if (recipient !== currentUser.email) {
                chatData.unreadCounts[activeChat.id] = chatData.unreadCounts[activeChat.id] || {};
                chatData.unreadCounts[activeChat.id][recipient] = 
                    (chatData.unreadCounts[activeChat.id][recipient] || 0) + 1;
            }
        });
        
        saveChatStorage(chatData);
        
        // Update UI
        activeChat.messages.push(message);
        loadMessages();
        input.value = '';
        input.style.height = 'auto';
        renderChatList();
    }
}

function saveMessage(message) {
    const chatKey = getChatKey(message.senderId, message.receiverId);
    
    // Save for sender
    if (!chatStorage[message.senderId]) {
        chatStorage[message.senderId] = {};
    }
    if (!chatStorage[message.senderId][chatKey]) {
        chatStorage[message.senderId][chatKey] = [];
    }
    chatStorage[message.senderId][chatKey].push(message);
    
    // Save for receiver
    if (!chatStorage[message.receiverId]) {
        chatStorage[message.receiverId] = {};
    }
    if (!chatStorage[message.receiverId][chatKey]) {
        chatStorage[message.receiverId][chatKey] = [];
    }
    chatStorage[message.receiverId][chatKey].push(message);
    
    // Save to localStorage
    saveChatStorage();
}

function appendMessageToUI(message) {
    const messagesContainer = document.getElementById('messages-container');
    if (!messagesContainer) return;

    // Remove "no messages" placeholder if it exists
    const placeholder = messagesContainer.querySelector('.text-center.text-gray-500');
    if (placeholder) {
        placeholder.remove();
    }

    const messageHTML = createMessageHTML(message);
    messagesContainer.insertAdjacentHTML('beforeend', messageHTML);
}

// ===== LEGACY CHAT FUNCTIONS (PRESERVED FOR COMPATIBILITY) =====
function loadChats() {
    console.log('🔄 Loading chats...');
    if (!currentUser) {
        console.log('❌ No current user found, cannot load chats');
        return;
    }

    const chatData = getChatStorage();
    const isAdmin = currentUser.role === 'admin';

    console.log('✅ Current user:', currentUser.email || currentUser.name, 'Is admin:', isAdmin);

    // For admin, load all chats. For users, load only their chats
    currentChats = [
        ...chatData.directMessages.filter(chat => 
            isAdmin || chat.participants.includes(currentUser.email)
        ),
        ...chatData.groupChats.filter(chat => 
            isAdmin || chat.members.includes(currentUser.email)
        )
    ];

    console.log('📊 Loaded chats count:', currentChats.length);
    
    renderChatList();
    updateUnreadBadges();
}

function renderChatList() {
    const container = document.getElementById('chat-list');
    if (!container) {
        console.log('❌ Chat list container not found!');
        return;
    }
    
    if (!currentUser) {
        container.innerHTML = `
            <div class="text-center py-8 text-white text-opacity-70">
                <i class="fas fa-user-slash text-4xl mb-3"></i>
                <p class="text-sm">Please log in to use chat</p>
            </div>
        `;
        return;
    }
    
    const chatData = getChatStorage();
    
    container.innerHTML = `
        <div class="mb-4">
            <div class="flex justify-between items-center mb-2">
                <h3 class="font-semibold text-white">Chats</h3>
                <button onclick="showNewChatDialog()" 
                        class="text-sm bg-white bg-opacity-20 px-3 py-1 rounded hover:bg-white hover:bg-opacity-30 transition-all">
                    <i class="fas fa-plus mr-1"></i>New Chat
                </button>
            </div>
            <div class="relative mb-3">
                <input type="text" 
                       id="chat-search" 
                       placeholder="Search chats..." 
                       class="w-full bg-white bg-opacity-10 text-white placeholder-gray-300 rounded px-3 py-2 text-sm focus:bg-opacity-20 focus:outline-none">
                <i class="fas fa-search absolute right-3 top-2.5 text-gray-300"></i>
            </div>
        </div>
    `;

    const chatList = document.createElement('div');
    chatList.className = 'space-y-2';

    if (currentChats.length === 0) {
        chatList.innerHTML = `
            <div class="text-center py-8 text-white text-opacity-70">
                <i class="fas fa-comments text-4xl mb-3"></i>
                <p class="text-sm">No chats yet</p>
                <p class="text-xs">Click "New Chat" to start messaging</p>
            </div>
        `;
    } else {
        // Sort chats by latest message
        currentChats.sort((a, b) => {
            const aLastMsg = a.messages[a.messages.length - 1];
            const bLastMsg = b.messages[b.messages.length - 1];
            return (bLastMsg?.timestamp || 0) - (aLastMsg?.timestamp || 0);
        });

        currentChats.forEach(chat => {
            const unreadCount = chatData.unreadCounts[chat.id]?.[currentUser.email] || 0;
            const lastMessage = chat.messages[chat.messages.length - 1];
            
            const chatItem = document.createElement('button');
            chatItem.className = `w-full text-left px-3 py-3 rounded-lg flex items-center transition-all ${
                activeChat?.id === chat.id ? 'bg-white bg-opacity-25' : 'hover:bg-white hover:bg-opacity-15'
            }`;
            chatItem.onclick = () => openChat(chat.id);

            const isGroup = chat.members !== undefined;
            const otherParticipant = isGroup ? null : 
                chat.participants.find(p => p !== currentUser.email);

            const lastMessageTime = lastMessage ? 
                new Date(lastMessage.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) : '';

            chatItem.innerHTML = `
                <div class="flex-1 min-w-0">
                    <div class="flex justify-between items-center mb-1">
                        <div class="font-medium truncate text-white">
                            ${isGroup ? chat.name : getUserName(otherParticipant)}
                        </div>
                        <div class="flex items-center gap-2">
                            ${lastMessageTime ? `<span class="text-xs text-white text-opacity-70">${lastMessageTime}</span>` : ''}
                            ${unreadCount > 0 ? `
                                <span class="bg-green-400 text-white text-xs px-2 py-1 rounded-full font-bold">${unreadCount}</span>
                            ` : ''}
                        </div>
                    </div>
                    ${lastMessage ? `
                        <div class="text-sm text-white text-opacity-80 truncate">
                            ${lastMessage.sender === currentUser.email ? '✓ ' : ''}
                            ${lastMessage.text}
                        </div>
                    ` : `
                        <div class="text-sm text-white text-opacity-60 italic">No messages yet</div>
                    `}
                </div>
            `;

            chatList.appendChild(chatItem);
        });
    }

    container.appendChild(chatList);

    // Set up search functionality
    const searchInput = document.getElementById('chat-search');
    if (searchInput) {
        searchInput.oninput = (e) => {
            const query = e.target.value.toLowerCase();
            chatList.querySelectorAll('button').forEach(button => {
                const text = button.textContent.toLowerCase();
                button.style.display = text.includes(query) ? 'flex' : 'none';
            });
        };
    }
}

function getUserName(email) {
    if (!email) return 'Unknown User';
    const data = JSON.parse(localStorage.getItem('splitx_data')) || { users: [] };
    const user = data.users.find(u => u.email === email);
    return user ? user.name || user.username : email.split('@')[0];
}

function openChat(chatId) {
    const chat = currentChats.find(c => c.id === chatId);
    if (!chat || !currentUser) return;

    activeChat = chat;
    
    // Mark as read
    const chatData = getChatStorage();
    if (chatData.unreadCounts[chatId]) {
        chatData.unreadCounts[chatId][currentUser.email] = 0;
    }
    saveChatStorage(chatData);
    updateUnreadBadges();

    const isGroup = chat.members !== undefined;
    const otherParticipant = isGroup ? null : 
        chat.participants.find(p => p !== currentUser.email);

    // Show chat interface
    const chatContainer = document.getElementById('chat-container');
    if (!chatContainer) return;
    
    chatContainer.innerHTML = `
        <div class="flex flex-col h-full bg-white rounded-lg shadow-lg overflow-hidden">
            <!-- Chat Header -->
            <div class="px-6 py-4 border-b bg-indigo-600 text-white flex justify-between items-center">
                <div class="flex items-center gap-3">
                    <div class="w-10 h-10 rounded-full bg-white bg-opacity-20 flex items-center justify-center">
                        <i class="fas ${isGroup ? 'fa-users' : 'fa-user'} text-lg"></i>
                    </div>
                    <div>
                        <h3 class="font-semibold text-lg">
                            ${isGroup ? chat.name : getUserName(otherParticipant)}
                        </h3>
                        <div class="text-sm text-indigo-200">
                            ${isGroup ? 
                                `${chat.members.length} members` : 
                                'Direct Message'
                            }
                        </div>
                    </div>
                </div>
                <div class="flex gap-2">
                    <button onclick="viewChatInfo()" 
                            class="p-2 rounded-lg hover:bg-white hover:bg-opacity-20 transition-all">
                        <i class="fas fa-info-circle"></i>
                    </button>
                </div>
            </div>

            <!-- Messages Area -->
            <div id="messages-area" class="flex-1 overflow-y-auto p-4 space-y-3 bg-gray-50"></div>

            <!-- Input Area -->
            <div class="p-4 border-t bg-white">
                <div class="flex gap-3 items-end">
                    <div class="flex-1">
                        <textarea id="message-input"
                               placeholder="Type a message..."
                               rows="1"
                               class="w-full px-4 py-3 border border-gray-300 rounded-xl resize-none focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500 outline-none"
                               style="max-height: 120px;"></textarea>
                    </div>
                    <button onclick="sendMessage()"
                            class="bg-indigo-600 text-white p-3 rounded-xl hover:bg-indigo-700 transition-all shadow-lg">
                        <i class="fas fa-paper-plane text-lg"></i>
                    </button>
                </div>
            </div>
        </div>
    `;

    // Load messages
    loadMessages();

    // Set up input handlers
    const input = document.getElementById('message-input');
    if (input) {
        // Auto-resize textarea
        input.oninput = function() {
            this.style.height = 'auto';
            this.style.height = Math.min(this.scrollHeight, 120) + 'px';
        };

        // Send on Enter (but allow Shift+Enter for new lines)
        input.onkeydown = (e) => {
            if (e.key === 'Enter' && !e.shiftKey) {
                e.preventDefault();
                sendMessage();
            }
        };
    }

    // Update chat list to show active state
    renderChatList();
}

function loadMessages() {
    if (!activeChat || !currentUser) return;

    const messagesArea = document.getElementById('messages-area');
    if (!messagesArea) return;

    const today = new Date().toDateString();
    const yesterday = new Date(Date.now() - 86400000).toDateString();

    let lastMessageDate = '';

    messagesArea.innerHTML = activeChat.messages.map((msg) => {
        const messageDate = new Date(msg.timestamp).toDateString();
        let dateHeader = '';

        // Add date separators
        if (messageDate !== lastMessageDate) {
            let dateLabel;
            if (messageDate === today) {
                dateLabel = 'Today';
            } else if (messageDate === yesterday) {
                dateLabel = 'Yesterday';
            } else {
                dateLabel = new Date(msg.timestamp).toLocaleDateString();
            }
            
            dateHeader = `
                <div class="flex justify-center my-4">
                    <span class="bg-gray-300 text-gray-600 px-3 py-1 rounded-full text-xs">
                        ${dateLabel}
                    </span>
                </div>
            `;
            lastMessageDate = messageDate;
        }

        const isOwnMessage = msg.sender === currentUser.email;
        const messageTime = new Date(msg.timestamp).toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'});

        return `
            ${dateHeader}
            <div class="flex ${isOwnMessage ? 'justify-end' : 'justify-start'}">
                <div class="max-w-[75%] ${
                    isOwnMessage ? 
                    'bg-indigo-600 text-white' : 
                    'bg-white border border-gray-200'
                } rounded-2xl px-4 py-3 shadow-sm">
                    ${msg.type === 'system' ? `
                        <div class="text-center text-sm text-gray-500 italic">
                            ${msg.text}
                        </div>
                    ` : `
                        ${!isOwnMessage && activeChat.members ? `
                            <div class="text-xs font-medium ${
                                isOwnMessage ? 'text-indigo-200' : 'text-indigo-600'
                            } mb-1">${getUserName(msg.sender)}</div>
                        ` : ''}
                        <div class="whitespace-pre-wrap break-words">${msg.text}</div>
                        <div class="flex justify-end items-center gap-1 mt-1">
                            <span class="text-xs ${
                                isOwnMessage ? 'text-indigo-200' : 'text-gray-500'
                            }">${messageTime}</span>
                            ${isOwnMessage ? `
                                <span class="text-indigo-200">
                                    <i class="fas fa-check text-xs"></i>
                                </span>
                            ` : ''}
                        </div>
                    `}
                </div>
            </div>
        `;
    }).join('');

    // Scroll to bottom
    messagesArea.scrollTop = messagesArea.scrollHeight;
}

// ===== CHAT ENHANCEMENTS =====
function setupChatEnhancements() {
    setupMessageInput();
    setupEmojiPicker();
    setupTypingIndicator();
    setupKeyboardShortcuts();
    setupFileUpload();
}

function setupMessageInput() {
    const messageInput = document.getElementById('message-input');
    if (!messageInput) return;

    // Auto-resize textarea
    messageInput.addEventListener('input', function() {
        this.style.height = 'auto';
        this.style.height = Math.min(this.scrollHeight, 120) + 'px';
        
        // Handle typing indicator
        handleTypingStart();
    });

    // Send on Enter (but not Shift+Enter)
    messageInput.addEventListener('keypress', function(e) {
        if (e.key === 'Enter' && !e.shiftKey) {
            e.preventDefault();
            sendMessage();
        }
    });

    // Handle typing stop
    messageInput.addEventListener('blur', handleTypingStop);
}

function setupEmojiPicker() {
    const emojiButton = document.getElementById('emoji-button');
    const emojiPicker = document.getElementById('emoji-picker');
    
    if (!emojiButton || !emojiPicker) return;

    // Common emojis
    const emojis = ['😀', '😃', '😄', '😁', '😅', '😂', '🤣', '😊', '😇', '🙂', '🙃', '😉', '😌', '😍', '🥰', '😘', '😗', '😙', '😚', '😋', '😛', '😝', '😜', '🤪', '🤨', '🧐', '🤓', '😎', '🤩', '🥳', '😏', '😒', '😞', '😔', '😟', '😕', '🙁', '☹️', '😣', '😖', '😫', '😩', '🥺', '😢', '😭', '😤', '😠', '😡', '🤬', '🤯', '😳', '🥵', '🥶', '😱', '😨', '😰', '😥', '😓', '🤗', '🤔', '🤭', '🤫', '🤥', '😶', '😐', '😑', '😬', '🙄', '😯', '😦', '😧', '😮', '😲', '🥱', '😴', '🤤', '😪', '😵', '🤐', '🥴', '🤢', '🤮', '🤧', '😷', '🤒', '🤕', '🤑', '🤠', '😈', '👿', '👹', '👺', '🤡', '💩', '👻', '💀', '☠️', '👽', '👾', '🤖', '🎃', '😺', '😸', '😹', '😻', '😼', '😽', '🙀', '😿', '😾', '👋', '🤚', '🖐️', '✋', '🖖', '👌', '🤏', '✌️', '🤞', '🤟', '🤘', '🤙', '👈', '👉', '👆', '🖕', '👇', '☝️', '👍', '👎', '👊', '✊', '🤛', '🤜', '👏', '🙌', '👐', '🤲', '🤝', '🙏', '✍️', '💅', '🤳', '💪', '🦾', '🦿', '🦵', '🦶', '👂', '🦻', '👃', '🧠', '🦷', '🦴', '👀', '👁️', '👅', '👄', '💋', '🩸'];

    // Create emoji picker content
    const emojiHTML = emojis.map(emoji => 
        `<span class="emoji-option cursor-pointer p-2 hover:bg-gray-200 rounded text-xl" onclick="insertEmoji('${emoji}')">${emoji}</span>`
    ).join('');
    
    emojiPicker.innerHTML = emojiHTML;

    // Toggle emoji picker
    emojiButton.addEventListener('click', () => {
        emojiPickerVisible = !emojiPickerVisible;
        emojiPicker.classList.toggle('hidden', !emojiPickerVisible);
    });

    // Close emoji picker when clicking outside
    document.addEventListener('click', (e) => {
        if (!emojiButton.contains(e.target) && !emojiPicker.contains(e.target)) {
            emojiPickerVisible = false;
            emojiPicker.classList.add('hidden');
        }
    });
}

function insertEmoji(emoji) {
    const messageInput = document.getElementById('message-input');
    if (!messageInput) return;

    const cursorPos = messageInput.selectionStart;
    const textBefore = messageInput.value.substring(0, cursorPos);
    const textAfter = messageInput.value.substring(messageInput.selectionEnd);
    
    messageInput.value = textBefore + emoji + textAfter;
    messageInput.setSelectionRange(cursorPos + emoji.length, cursorPos + emoji.length);
    messageInput.focus();

    // Hide emoji picker
    emojiPickerVisible = false;
    const emojiPicker = document.getElementById('emoji-picker');
    if (emojiPicker) {
        emojiPicker.classList.add('hidden');
    }
}

function setupTypingIndicator() {
    // This would connect to a real-time system in a full implementation
    // For now, we'll just simulate typing indicators
}

function handleTypingStart() {
    if (!isTyping && activeContact) {
        isTyping = true;
        // In a real implementation, this would send a typing indicator to the other user
    }
    
    // Reset typing timeout
    clearTimeout(typingTimeout);
    typingTimeout = setTimeout(handleTypingStop, 3000);
}

function handleTypingStop() {
    if (isTyping) {
        isTyping = false;
        // In a real implementation, this would stop the typing indicator
    }
    clearTimeout(typingTimeout);
}

function setupKeyboardShortcuts() {
    document.addEventListener('keydown', (e) => {
        // Ctrl/Cmd + Enter to send message
        if ((e.ctrlKey || e.metaKey) && e.key === 'Enter') {
            sendMessage();
        }
        
        // Escape to close emoji picker
        if (e.key === 'Escape' && emojiPickerVisible) {
            emojiPickerVisible = false;
            const emojiPicker = document.getElementById('emoji-picker');
            if (emojiPicker) {
                emojiPicker.classList.add('hidden');
            }
        }
    });
}

function setupFileUpload() {
    // Placeholder for file upload functionality
    const fileButton = document.getElementById('file-upload-button');
    if (fileButton) {
        fileButton.addEventListener('click', () => {
            showChatNotification('File upload feature coming soon', 'info');
        });
    }
}

// ===== NEW CHAT DIALOG =====
function showNewChatDialog() {
    if (!currentUser) {
        alert('Please log in to start a chat');
        return;
    }

    const data = JSON.parse(localStorage.getItem('splitx_data')) || { users: [] };
    
    const dialog = document.createElement('div');
    dialog.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    dialog.innerHTML = `
        <div class="bg-white rounded-xl p-6 max-w-md w-full mx-4 shadow-2xl">
            <div class="flex justify-between items-center mb-6">
                <h3 class="text-xl font-bold text-gray-800">New Chat</h3>
                <button onclick="this.closest('.fixed').remove()"
                        class="text-gray-500 hover:text-gray-700 text-xl">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            
            <div class="space-y-4">
                <!-- Chat Type Selection -->
                <div>
                    <label class="block text-sm font-semibold text-gray-700 mb-2">
                        Chat Type
                    </label>
                    <select id="chat-type" class="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500">
                        <option value="direct">Direct Message</option>
                        ${currentUser.role === 'admin' ? `
                            <option value="group">Group Chat</option>
                        ` : ''}
                    </select>
                </div>

                <!-- User Selection (for DM) -->
                <div id="dm-section">
                    <label class="block text-sm font-semibold text-gray-700 mb-2">
                        Select User
                    </label>
                    <select id="dm-user" class="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500">
                        <option value="">Choose a user to chat with</option>
                        ${data.users
                            .filter(u => u.email !== currentUser.email && u.active !== false)
                            .map(u => `
                                <option value="${u.email}">${u.name || u.username} (${u.email})</option>
                            `).join('')}
                    </select>
                </div>

                <!-- Group Creation (for admin) -->
                <div id="group-section" class="hidden">
                    <div class="mb-4">
                        <label class="block text-sm font-semibold text-gray-700 mb-2">
                            Group Name
                        </label>
                        <input type="text" id="group-name" 
                               class="w-full border border-gray-300 rounded-lg px-4 py-3 focus:ring-2 focus:ring-indigo-500 focus:border-indigo-500"
                               placeholder="Enter group name">
                    </div>
                    <div>
                        <label class="block text-sm font-semibold text-gray-700 mb-2">
                            Select Members
                        </label>
                        <div class="border border-gray-300 rounded-lg p-3 max-h-32 overflow-y-auto">
                            ${data.users
                                .filter(u => u.email !== currentUser.email && u.active !== false)
                                .map(u => `
                                    <label class="flex items-center gap-2 py-1 hover:bg-gray-50 cursor-pointer">
                                        <input type="checkbox" value="${u.email}" class="group-member-checkbox">
                                        <span>${u.name || u.username} (${u.email})</span>
                                    </label>
                                `).join('')}
                        </div>
                    </div>
                </div>

                <button onclick="createNewChat()"
                        class="w-full bg-indigo-600 text-white py-3 rounded-lg hover:bg-indigo-700 transition-all font-semibold">
                    Start Chat
                </button>
            </div>
        </div>
    `;

    document.body.appendChild(dialog);

    // Set up chat type toggle
    const chatType = document.getElementById('chat-type');
    chatType.onchange = () => {
        document.getElementById('dm-section').style.display = 
            chatType.value === 'direct' ? 'block' : 'none';
        document.getElementById('group-section').style.display = 
            chatType.value === 'group' ? 'block' : 'none';
    };
}

function createNewChat() {
    const chatType = document.getElementById('chat-type').value;
    const chatData = getChatStorage();

    if (chatType === 'direct') {
        const recipient = document.getElementById('dm-user').value;
        if (!recipient) {
            alert('Please select a user');
            return;
        }

        // Check if chat already exists
        const existingChat = chatData.directMessages.find(chat => 
            chat.participants.includes(currentUser.email) && 
            chat.participants.includes(recipient)
        );

        if (existingChat) {
            document.querySelector('.fixed').remove();
            openChat(existingChat.id);
            return;
        }

        // Create new direct message chat
        const newChat = {
            id: Date.now(),
            participants: [currentUser.email, recipient],
            messages: [{
                id: Date.now(),
                sender: 'system',
                text: `Chat started between ${getUserName(currentUser.email)} and ${getUserName(recipient)}`,
                timestamp: new Date().toISOString(),
                type: 'system'
            }]
        };

        chatData.directMessages.push(newChat);
        currentChats.push(newChat);

    } else if (chatType === 'group') {
        const groupName = document.getElementById('group-name').value.trim();
        const memberCheckboxes = document.querySelectorAll('.group-member-checkbox:checked');
        const members = Array.from(memberCheckboxes).map(cb => cb.value);

        if (!groupName || members.length === 0) {
            alert('Please enter group name and select members');
            return;
        }

        // Create new group chat
        const newChat = {
            id: Date.now(),
            name: groupName,
            members: [currentUser.email, ...members],
            messages: [{
                id: Date.now(),
                sender: 'system',
                text: `Group "${groupName}" created by ${getUserName(currentUser.email)}`,
                timestamp: new Date().toISOString(),
                type: 'system'
            }]
        };

        chatData.groupChats.push(newChat);
        currentChats.push(newChat);
    }

    saveChatStorage(chatData);
    document.querySelector('.fixed').remove();
    renderChatList();
    
    // Open the newly created chat
    const newChatId = chatType === 'direct' ? 
        chatData.directMessages[chatData.directMessages.length - 1].id :
        chatData.groupChats[chatData.groupChats.length - 1].id;
    openChat(newChatId);
}

function updateUnreadBadges() {
    if (!currentUser) return;
    
    const chatData = getChatStorage();

    let totalUnread = 0;
    Object.entries(chatData.unreadCounts).forEach(([chatId, counts]) => {
        totalUnread += counts[currentUser.email] || 0;
    });

    // Update chat navigation badge
    const badge = document.querySelector('#nav-chat .notification-badge, #chat-nav .notification-badge');
    if (badge) {
        badge.textContent = totalUnread;
        badge.style.display = totalUnread > 0 ? 'inline' : 'none';
        badge.classList.toggle('hidden', totalUnread === 0);
    }
}

function viewChatInfo() {
    if (!activeChat) return;
    
    const isGroup = activeChat.members !== undefined;
    
    const dialog = document.createElement('div');
    dialog.className = 'fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50';
    dialog.innerHTML = `
        <div class="bg-white rounded-xl p-6 max-w-md w-full mx-4">
            <div class="flex justify-between items-center mb-4">
                <h3 class="text-lg font-bold">Chat Info</h3>
                <button onclick="this.closest('.fixed').remove()" class="text-gray-500">
                    <i class="fas fa-times"></i>
                </button>
            </div>
            <div class="space-y-3">
                <div>
                    <strong>Name:</strong> ${isGroup ? activeChat.name : getUserName(activeChat.participants.find(p => p !== currentUser.email))}
                </div>
                <div>
                    <strong>Type:</strong> ${isGroup ? 'Group Chat' : 'Direct Message'}
                </div>
                <div>
                    <strong>Members:</strong> ${isGroup ? activeChat.members.length : 2}
                </div>
                <div>
                    <strong>Messages:</strong> ${activeChat.messages.length}
                </div>
            </div>
        </div>
    `;
    document.body.appendChild(dialog);
}

// ===== UTILITY FUNCTIONS =====
function getChatKey(userId1, userId2) {
    // Create a consistent chat key regardless of user order
    const ids = [userId1, userId2].sort();
    return `${ids[0]}_${ids[1]}`;
}

function generateMessageId() {
    return `msg_${Date.now()}_${Math.random().toString(36).substr(2, 9)}`;
}

function getUnreadCount(contactId) {
    const chatKey = getChatKey(currentUser.id, contactId);
    const messages = chatStorage[currentUser.id] && chatStorage[currentUser.id][chatKey] 
        ? chatStorage[currentUser.id][chatKey] 
        : [];
    
    return messages.filter(msg => 
        msg.senderId === contactId && !msg.read
    ).length;
}

function getLastMessage(contactId) {
    const chatKey = getChatKey(currentUser.id, contactId);
    const messages = chatStorage[currentUser.id] && chatStorage[currentUser.id][chatKey] 
        ? chatStorage[currentUser.id][chatKey] 
        : [];
    
    if (messages.length === 0) return null;
    
    const lastMessage = messages[messages.length - 1];
    const preview = lastMessage.content.length > 30 
        ? lastMessage.content.substring(0, 30) + '...' 
        : lastMessage.content;
    
    const sender = lastMessage.senderId === currentUser.id ? 'You: ' : '';
    return sender + preview;
}

function getContactLastSeen(contactId) {
    // In a real implementation, this would show actual last seen time
    return 'recently';
}

function markMessagesAsRead(contactId) {
    const chatKey = getChatKey(currentUser.id, contactId);
    const messages = chatStorage[currentUser.id] && chatStorage[currentUser.id][chatKey] 
        ? chatStorage[currentUser.id][chatKey] 
        : [];
    
    let hasUnread = false;
    messages.forEach(msg => {
        if (msg.senderId === contactId && !msg.read) {
            msg.read = true;
            hasUnread = true;
        }
    });
    
    if (hasUnread) {
        saveChatStorage();
        loadContacts(); // Refresh to update unread counts
    }
}

function formatMessageTime(timestamp) {
    const date = new Date(timestamp);
    const now = new Date();
    
    if (date.toDateString() === now.toDateString()) {
        return date.toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
    } else {
        return date.toLocaleDateString([], { month: 'short', day: 'numeric' });
    }
}

function getMessageStatus(message) {
    if (message.read) return '✓✓';
    if (message.delivered) return '✓';
    return '⏰';
}

function updateChatTimestamps() {
    // Update all visible timestamps
    const timeElements = document.querySelectorAll('.message-time');
    timeElements.forEach(element => {
        const timestamp = parseInt(element.dataset.timestamp);
        if (timestamp) {
            element.textContent = formatMessageTime(timestamp);
        }
    });
}

function scrollToBottom() {
    const messagesContainer = document.getElementById('messages-container') || 
                             document.getElementById('messages-area');
    if (messagesContainer) {
        messagesContainer.scrollTop = messagesContainer.scrollHeight;
    }
}

function escapeHtml(text) {
    const div = document.createElement('div');
    div.textContent = text;
    return div.innerHTML;
}

function showChatNotification(message, type = 'info') {
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 transition-all duration-300 ${
        type === 'success' ? 'bg-green-500 text-white' :
        type === 'error' ? 'bg-red-500 text-white' :
        type === 'warning' ? 'bg-yellow-500 text-white' :
        'bg-blue-500 text-white'
    }`;
    notification.textContent = message;
    
    document.body.appendChild(notification);
    
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 3000);
}

// ===== SEARCH FUNCTIONALITY =====
function searchContacts(query) {
    const contactItems = document.querySelectorAll('.contact-item');
    
    contactItems.forEach(item => {
        const contactName = item.querySelector('h3').textContent.toLowerCase();
        const isVisible = contactName.includes(query.toLowerCase());
        item.style.display = isVisible ? 'block' : 'none';
    });
}

function searchMessages(query) {
    if (!activeContact || !query.trim()) {
        loadChatMessages(activeContact.id);
        return;
    }
    
    const chatKey = getChatKey(currentUser.id, activeContact.id);
    const messages = chatStorage[currentUser.id] && chatStorage[currentUser.id][chatKey] 
        ? chatStorage[currentUser.id][chatKey] 
        : [];
    
    const filteredMessages = messages.filter(msg => 
        msg.content.toLowerCase().includes(query.toLowerCase())
    );
    
    const messagesContainer = document.getElementById('messages-container');
    if (!messagesContainer) return;
    
    const messagesHTML = filteredMessages.map(message => createMessageHTML(message)).join('');
    messagesContainer.innerHTML = messagesHTML || '<div class="text-center text-gray-500 py-8">No messages found</div>';
}

// ===== MAIN INITIALIZATION FUNCTION =====
window.initializeChat = function() {
    console.log('🚀 Starting chat initialization...');
    
    // Force initialization of sample data if not exists
    if (!localStorage.getItem('splitx_data')) {
        console.log('📝 Creating sample data...');
        const sampleData = {
            users: [
                {
                    id: 1,
                    name: "admin",
                    email: "admin@gmail.com",
                    password: "admin123",
                    phone: "",
                    role: "admin",
                    active: true
                },
                {
                    id: 2,
                    name: "Abi",
                    email: "abi@gmail.com",
                    password: "abi123",
                    phone: "9876543210",
                    role: "user",
                    active: true,
                    pin: "1234"
                },
                {
                    id: 3,
                    name: "Vimal",
                    email: "vimal@gmail.com",
                    password: "vimal123",
                    phone: "9876543211",
                    role: "user",
                    active: true,
                    pin: "5678"
                }
            ],
            bills: [],
            payments: [],
            reminders: []
        };
        localStorage.setItem('splitx_data', JSON.stringify(sampleData));
    }
    
    initializeChatSystem();
};

// ===== GLOBAL FUNCTIONS =====
// Make functions available globally for HTML onclick handlers
window.selectContact = selectContact;
window.sendMessage = sendMessage;
window.insertEmoji = insertEmoji;
window.searchContacts = searchContacts;
window.searchMessages = searchMessages;
window.loadContacts = loadContacts;
window.loadChats = loadChats;
window.openChat = openChat;
window.showNewChatDialog = showNewChatDialog;
window.createNewChat = createNewChat;
window.viewChatInfo = viewChatInfo;
window.getChatStorage = getChatStorage;
window.initializeCurrentUser = initializeCurrentUser;
window.showChatNotification = showChatNotification;

console.log('💬 Chat.js loaded - All chat functionality consolidated');
