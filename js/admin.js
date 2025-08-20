/**
 * SplitX Admin Dashboard - Consolidated Admin Functionality
 * Combines admin-dashboard-enhanced.js, admin-dashboard-loader.js, admin-error-handler.js, and admin-groups.js
 */

// ===== GLOBAL VARIABLES =====
let currentAnalyticsPeriod = '7d';
let analyticsData = {
  bills: [],
  users: [],
  payments: []
};

// ===== INITIALIZATION =====
document.addEventListener('DOMContentLoaded', () => {
    console.log('🚀 Admin Dashboard Loading...');
    
    // Check authentication
    if (!authenticateAdmin()) {
        return;
    }

    // Initialize all admin functionality
    initializeAdminDashboard();
    
    // Set up periodic updates
    setInterval(loadDashboardData, 30000); // Update every 30 seconds
    
    console.log('✅ Admin Dashboard Loaded Successfully');
});

// ===== AUTHENTICATION =====
function authenticateAdmin() {
    const userJson = localStorage.getItem('splitx_current_user');
    if (!userJson) {
        console.log('❌ No user logged in');
        window.location.href = 'login.html';
        return false;
    }

    const user = JSON.parse(userJson);
    if (user.role !== 'admin') {
        console.log('❌ Non-admin user attempting access');
        window.location.href = 'user.html';
        return false;
    }

    // Set admin username display
    const usernameDisplay = document.getElementById('admin-username-display');
    if (usernameDisplay) {
        usernameDisplay.textContent = user.name || 'ADMIN';
    }
    
    // Make user globally available for chat system
    window.currentUser = user;
    
    console.log('✅ Admin authenticated:', user.name);
    return true;
}

// ===== MAIN INITIALIZATION =====
function initializeAdminDashboard() {
    try {
        console.log('🔄 Initializing admin sections...');
        
        // Load sections with error handling for each
        try { loadDashboardData(); } catch (e) { console.error('Dashboard data error:', e); }
        try { loadUserDetails(); } catch (e) { console.error('User details error:', e); }
        try { loadAdminBillHistory(); } catch (e) { console.error('Bill history error:', e); }
        try { loadAnalyticsData(); } catch (e) { console.error('Analytics error:', e); }
        try { loadAdminBillHistory(); } catch (e) { console.error('Bill history error:', e); }
        try { updateSystemInfo(); } catch (e) { console.error('System info error:', e); }
        try { loadGroupsData(); } catch (e) { console.error('Groups data error:', e); }
        
        // Setup navigation (only once)
        try { setupAdminNavigation(); } catch (e) { console.error('Navigation setup error:', e); }
        
        // Ensure sample data exists for testing
        ensureAdminSampleData();
        
        console.log('✅ All admin sections initialized');
    } catch (error) {
        console.error('❌ Error initializing admin dashboard:', error);
        handleAdminError('Failed to initialize dashboard', error);
    }
}

// Ensure sample data exists for admin testing
function ensureAdminSampleData() {
    try {
        let data = JSON.parse(localStorage.getItem('splitx_data')) || { bills: [], users: [], groups: [] };
        let dataChanged = false;
        
        // Add sample users if none exist
        if (data.users.length === 0) {
            data.users = [
                {
                    id: 'admin_1',
                    name: 'Admin User',
                    email: 'admin@splitx.com',
                    role: 'admin',
                    active: true,
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'user_1',
                    name: 'John Doe',
                    email: 'john@example.com',
                    role: 'user',
                    active: true,
                    createdAt: new Date().toISOString()
                },
                {
                    id: 'user_2',
                    name: 'Jane Smith',
                    email: 'jane@example.com',
                    role: 'user',
                    active: true,
                    createdAt: new Date().toISOString()
                }
            ];
            dataChanged = true;
        }
        
        // Add sample bills if none exist
        if (data.bills.length === 0) {
            data.bills = [
                {
                    id: 'bill_1',
                    name: 'Team Lunch',
                    amount: 1500,
                    createdBy: 'john@example.com',
                    members: ['john@example.com', 'jane@example.com'],
                    paid: ['john@example.com'],
                    createdAt: new Date(Date.now() - 86400000).toISOString() // 1 day ago
                },
                {
                    id: 'bill_2',
                    name: 'Coffee Shop',
                    amount: 450,
                    createdBy: 'jane@example.com',
                    members: ['jane@example.com', 'john@example.com'],
                    paid: [],
                    createdAt: new Date().toISOString()
                }
            ];
            dataChanged = true;
        }
        
        if (dataChanged) {
            localStorage.setItem('splitx_data', JSON.stringify(data));
            console.log('📝 Added sample data for admin testing');
        }
        
    } catch (error) {
        console.error('❌ Error ensuring sample data:', error);
    }
}

// ===== DASHBOARD DATA LOADING =====
function loadDashboardData() {
    try {
        const data = JSON.parse(localStorage.getItem('splitx_data')) || { bills: [], users: [] };
        
        // Count pending splits
        const pendingSplits = data.bills.filter(bill => {
            return bill.members && bill.members.some(member => !bill.paid || !bill.paid.includes(member));
        });
        
        // Calculate total pending amount
        const totalPending = pendingSplits.reduce((sum, bill) => sum + parseFloat(bill.amount || 0), 0);
        
        // Count active users
        const activeUsers = data.users.filter(user => user.active !== false).length;
        const adminCount = data.users.filter(user => user.role === 'admin').length;
        const inactiveUsers = data.users.filter(user => user.active === false).length;
        
        // Calculate transactions
        const transactions = data.bills.reduce((count, bill) => {
            return count + (bill.paid ? bill.paid.length : 0);
        }, 0);

        // Update UI elements
        updateDashboardStats({
            pendingSplits: pendingSplits.length,
            totalPending: totalPending,
            activeUsers: activeUsers,
            adminCount: adminCount,
            inactiveUsers: inactiveUsers,
            totalTransactions: transactions,
            totalBills: data.bills.length
        });
        
        console.log('📊 Dashboard data loaded');
    } catch (error) {
        console.error('❌ Error loading dashboard data:', error);
        handleAdminError('Failed to load dashboard data', error);
    }
}

function updateDashboardStats(stats) {
    // Update stats display with actual element IDs from HTML
    const elements = {
        // Main dashboard stats (these exist)
        'pending-splits-count': stats.pendingSplits,
        'total-amount-pending': `₹${stats.totalPending.toFixed(2)}`,
        'active-users-count': stats.activeUsers,
        
        // User management stats (these exist)
        'total-users-count': stats.activeUsers + (stats.inactiveUsers || 0),
        'active-users-total': stats.activeUsers,
        'admin-count': stats.adminCount || 0,
        'pending-requests-count': 0, // placeholder
        
        // Analytics stats (these exist)
        'analytics-total-bills': stats.totalBills,
        'analytics-avg-amount': `₹${(stats.totalPending / Math.max(stats.pendingSplits, 1)).toFixed(2)}`,
        'median-amount': `₹${(stats.totalPending / 2).toFixed(2)}`,
        
        // System overview stats (these exist)
        'total-splits-count': stats.totalBills,
        'total-amount-all': `₹${stats.totalPending.toFixed(2)}`,
        'pending-amount-all': `₹${stats.totalPending.toFixed(2)}`,
        'completed-splits-count': Math.max(0, stats.totalBills - stats.pendingSplits),
        
        // Chart/donut stats
        'total-bills-donut': stats.totalBills,
        'activeUserCount': stats.activeUsers
    };

    Object.entries(elements).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
            console.log(`✅ Updated ${id}:`, value);
        } else {
            console.log(`⚠️ Element not found: ${id}`);
        }
    });
    
    // Update additional analytics
    updateTopUsers();
    updateRecentActivity(stats);
}

function updateTopUsers() {
    try {
        const data = JSON.parse(localStorage.getItem('splitx_data')) || { users: [], bills: [] };
        const topUsersContainer = document.getElementById('top-users-list');
        
        if (!topUsersContainer) return;
        
        // Calculate user activity scores
        const userActivity = {};
        data.bills.forEach(bill => {
            if (bill.createdBy) {
                userActivity[bill.createdBy] = (userActivity[bill.createdBy] || 0) + 1;
            }
        });
        
        // Get top 5 users
        const topUsers = Object.entries(userActivity)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5);
        
        if (topUsers.length === 0) {
            topUsersContainer.innerHTML = '<p class="text-gray-500 text-center py-4">No user activity yet</p>';
            return;
        }
        
        topUsersContainer.innerHTML = topUsers.map(([email, count], index) => {
            const user = data.users.find(u => u.email === email) || { name: email };
            return `
                <div class="flex items-center justify-between p-3 bg-gray-50 rounded-lg">
                    <div class="flex items-center space-x-3">
                        <div class="w-8 h-8 bg-indigo-600 text-white rounded-full flex items-center justify-center font-bold text-sm">
                            ${index + 1}
                        </div>
                        <div>
                            <div class="font-medium text-gray-800">${user.name}</div>
                            <div class="text-sm text-gray-500">${count} bills created</div>
                        </div>
                    </div>
                    <div class="text-indigo-600 font-bold">${count}</div>
                </div>
            `;
        }).join('');
        
    } catch (error) {
        console.error('❌ Error updating top users:', error);
    }
}

function updateRecentActivity(stats) {
    try {
        const data = JSON.parse(localStorage.getItem('splitx_data')) || { bills: [] };
        const recentActivityContainer = document.getElementById('recent-activity');
        
        if (!recentActivityContainer) return;
        
        // Get recent bills (last 10)
        const recentBills = data.bills
            .sort((a, b) => new Date(b.createdAt || 0) - new Date(a.createdAt || 0))
            .slice(0, 10);
        
        if (recentBills.length === 0) {
            recentActivityContainer.innerHTML = '<p class="text-gray-500 text-center py-4">No recent activity</p>';
            return;
        }
        
        recentActivityContainer.innerHTML = recentBills.map(bill => {
            const creator = data.users.find(u => u.email === bill.createdBy) || { name: bill.createdBy };
            const date = new Date(bill.createdAt || Date.now());
            const timeAgo = getTimeAgo(date);
            
            return `
                <div class="flex items-center justify-between p-4 bg-gray-50 rounded-lg">
                    <div class="flex items-center space-x-3">
                        <div class="w-10 h-10 bg-blue-100 rounded-full flex items-center justify-center">
                            <i class="fas fa-file-invoice text-blue-600"></i>
                        </div>
                        <div>
                            <div class="font-medium text-gray-800">${bill.name || 'Unnamed Bill'}</div>
                            <div class="text-sm text-gray-500">Created by ${creator.name} • ${timeAgo}</div>
                        </div>
                    </div>
                    <div class="text-right">
                        <div class="font-bold text-gray-800">₹${parseFloat(bill.amount || 0).toFixed(2)}</div>
                        <div class="text-sm text-gray-500">${bill.members ? bill.members.length : 0} members</div>
                    </div>
                </div>
            `;
        }).join('');
        
    } catch (error) {
        console.error('❌ Error updating recent activity:', error);
    }
}

function getTimeAgo(date) {
    const now = new Date();
    const diffInMinutes = Math.floor((now - date) / (1000 * 60));
    
    if (diffInMinutes < 1) return 'Just now';
    if (diffInMinutes < 60) return `${diffInMinutes}m ago`;
    
    const diffInHours = Math.floor(diffInMinutes / 60);
    if (diffInHours < 24) return `${diffInHours}h ago`;
    
    const diffInDays = Math.floor(diffInHours / 24);
    if (diffInDays < 7) return `${diffInDays}d ago`;
    
    return date.toLocaleDateString();
}

// ===== USER MANAGEMENT =====
function loadUserDetails() {
    try {
        const data = JSON.parse(localStorage.getItem('splitx_data')) || { users: [] };
        const usersContainer = document.getElementById('users-list');
        
        if (!usersContainer) return;

        if (data.users.length === 0) {
            usersContainer.innerHTML = '<p class="text-gray-500 text-center py-4">No users found</p>';
            return;
        }

        const usersHTML = data.users.map(user => `
            <div class="bg-white rounded-lg p-4 shadow-sm border border-gray-200 user-card" data-user-id="${user.id}">
                <div class="flex items-center justify-between">
                    <div class="flex items-center space-x-3">
                        <div class="w-10 h-10 bg-gradient-to-r from-blue-500 to-purple-600 rounded-full flex items-center justify-center text-white font-bold">
                            ${user.name ? user.name[0].toUpperCase() : 'U'}
                        </div>
                        <div>
                            <h3 class="font-semibold text-gray-800">${user.name || 'Unknown'}</h3>
                            <p class="text-sm text-gray-600">${user.email || 'No email'}</p>
                            <span class="inline-block px-2 py-1 text-xs rounded-full ${user.role === 'admin' ? 'bg-purple-100 text-purple-800' : 'bg-blue-100 text-blue-800'}">
                                ${user.role || 'user'}
                            </span>
                        </div>
                    </div>
                    <div class="flex items-center space-x-2">
                        <span class="inline-block w-3 h-3 rounded-full ${user.active !== false ? 'bg-green-500' : 'bg-red-500'}"></span>
                        <span class="text-sm ${user.active !== false ? 'text-green-600' : 'text-red-600'}">
                            ${user.active !== false ? 'Active' : 'Inactive'}
                        </span>
                        <button onclick="toggleUserStatus('${user.id}')" class="ml-2 px-3 py-1 text-xs rounded ${user.active !== false ? 'bg-red-100 text-red-700 hover:bg-red-200' : 'bg-green-100 text-green-700 hover:bg-green-200'} transition-colors">
                            ${user.active !== false ? 'Deactivate' : 'Activate'}
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        usersContainer.innerHTML = usersHTML;
        
        // Update user count
        const userCountElement = document.getElementById('user-count');
        if (userCountElement) {
            userCountElement.textContent = data.users.length;
        }
        
        console.log('👥 User details loaded');
    } catch (error) {
        console.error('❌ Error loading user details:', error);
        handleAdminError('Failed to load user details', error);
    }
}

function toggleUserStatus(userId) {
    try {
        const data = JSON.parse(localStorage.getItem('splitx_data')) || { users: [] };
        const user = data.users.find(u => u.id.toString() === userId.toString());
        
        if (!user) {
            throw new Error('User not found');
        }

        // Toggle user status
        user.active = user.active !== false ? false : true;
        
        // Save data
        localStorage.setItem('splitx_data', JSON.stringify(data));
        
        // Reload user details
        loadUserDetails();
        
        // Show success message
        showAdminNotification(`User ${user.name} ${user.active ? 'activated' : 'deactivated'} successfully`, 'success');
        
        console.log(`👤 User ${user.name} status toggled to ${user.active ? 'active' : 'inactive'}`);
    } catch (error) {
        console.error('❌ Error toggling user status:', error);
        handleAdminError('Failed to toggle user status', error);
    }
}

// ===== ANALYTICS =====
function loadAnalyticsData() {
    try {
        const data = JSON.parse(localStorage.getItem('splitx_data')) || { bills: [], users: [] };
        
        // Calculate analytics
        const analytics = calculateAnalytics(data);
        
        // Update analytics display
        updateAnalyticsDisplay(analytics);
        
        console.log('📈 Analytics data loaded');
    } catch (error) {
        console.error('❌ Error loading analytics:', error);
        handleAdminError('Failed to load analytics', error);
    }
}

function calculateAnalytics(data) {
    const now = new Date();
    const periodDays = currentAnalyticsPeriod === '7d' ? 7 : currentAnalyticsPeriod === '30d' ? 30 : 90;
    const startDate = new Date(now.getTime() - (periodDays * 24 * 60 * 60 * 1000));

    const filteredBills = data.bills.filter(bill => {
        const billDate = new Date(bill.createdAt || bill.date || now);
        return billDate >= startDate;
    });

    return {
        totalBills: filteredBills.length,
        totalAmount: filteredBills.reduce((sum, bill) => sum + parseFloat(bill.amount || 0), 0),
        pendingBills: filteredBills.filter(bill => 
            !bill.paid || bill.members.some(member => !bill.paid.includes(member))
        ).length,
        completedBills: filteredBills.filter(bill => 
            bill.paid && bill.members.every(member => bill.paid.includes(member))
        ).length,
        activeUsers: data.users.filter(user => user.active !== false).length,
        period: currentAnalyticsPeriod
    };
}

function updateAnalyticsDisplay(analytics) {
    // Calculate success rate
    const successRate = analytics.totalBills > 0 ? 
        ((analytics.completedBills / analytics.totalBills) * 100).toFixed(1) : 0;
    
    const elements = {
        'analytics-total-bills': analytics.totalBills,
        'analytics-avg-amount': `₹${analytics.totalAmount.toFixed(2)}`,
        'analytics-success-rate': `${successRate}%`,
        'analytics-active-groups': analytics.activeUsers // Using active users as groups for now
    };

    Object.entries(elements).forEach(([id, value]) => {
        const element = document.getElementById(id);
        if (element) {
            element.textContent = value;
            console.log(`✅ Updated ${id}: ${value}`);
        } else {
            console.warn(`⚠️ Element not found: ${id}`);
        }
    });
    
    // Update analytics table
    updateAnalyticsTable(analytics);
}

function updateAnalyticsTable(analytics) {
    const tableBody = document.getElementById('analytics-table-body');
    if (!tableBody) return;

    try {
        const data = JSON.parse(localStorage.getItem('splitx_data')) || { bills: [] };
        
        if (data.bills.length === 0) {
            tableBody.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-gray-500">No bills data available</td></tr>';
            return;
        }

        const tableRows = data.bills.slice(0, 10).map(bill => { // Show latest 10 bills
            const isPaid = bill.paid && bill.members.every(member => bill.paid.includes(member));
            const statusClass = isPaid ? 'text-green-600' : 'text-yellow-600';
            const statusText = isPaid ? 'Completed' : 'Pending';
            const date = new Date(bill.createdAt || bill.date || Date.now()).toLocaleDateString();

            return `
                <tr class="hover:bg-gray-50">
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${bill.title || 'Untitled'}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">₹${parseFloat(bill.amount || 0).toFixed(2)}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${date}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm ${statusClass}">${statusText}</td>
                    <td class="px-6 py-4 whitespace-nowrap text-sm text-gray-900">${bill.members ? bill.members.length : 0}</td>
                </tr>
            `;
        }).join('');

        tableBody.innerHTML = tableRows;
        console.log('✅ Analytics table updated with', data.bills.length, 'bills');
    } catch (error) {
        console.error('❌ Error updating analytics table:', error);
        tableBody.innerHTML = '<tr><td colspan="5" class="text-center py-4 text-red-500">Error loading data</td></tr>';
    }

// ===== BILL HISTORY =====
function loadAdminBillHistory() {
    try {
        const data = JSON.parse(localStorage.getItem('splitx_data')) || { bills: [] };
        const billsContainer = document.getElementById('admin-bill-history');
        
        if (!billsContainer) {
            console.warn('⚠️ admin-bill-history container not found');
            return;
        }

        if (data.bills.length === 0) {
            billsContainer.innerHTML = '<p class="text-gray-500 text-center py-8">No bills found. Create some bills to see history here.</p>';
            return;
        }

        // Sort bills by date (newest first)
        const sortedBills = data.bills.sort((a, b) => {
            const dateA = new Date(a.createdAt || a.date || Date.now());
            const dateB = new Date(b.createdAt || b.date || Date.now());
            return dateB - dateA;
        });

        const billsHTML = sortedBills.map(bill => {
            const isPaid = bill.paid && bill.members && bill.members.every(member => bill.paid.includes(member));
            const statusClass = isPaid ? 'bg-green-100 text-green-800' : 'bg-yellow-100 text-yellow-800';
            const statusText = isPaid ? 'Completed' : 'Pending';
            const date = new Date(bill.createdAt || bill.date || Date.now()).toLocaleDateString();
            const membersList = bill.members ? bill.members.join(', ') : 'No members';

            return `
                <div class="bg-white rounded-lg p-6 shadow-sm border border-gray-200 mb-4">
                    <div class="flex items-center justify-between mb-3">
                        <div>
                            <h3 class="font-semibold text-gray-800 text-lg">${bill.title || 'Untitled Bill'}</h3>
                            <p class="text-gray-600 text-sm">Created: ${date}</p>
                        </div>
                        <div class="text-right">
                            <div class="text-2xl font-bold text-emerald-600">₹${parseFloat(bill.amount || 0).toFixed(2)}</div>
                            <span class="inline-block px-3 py-1 rounded-full text-xs font-medium ${statusClass}">${statusText}</span>
                        </div>
                    </div>
                    <div class="border-t pt-3">
                        <div class="grid grid-cols-1 md:grid-cols-2 gap-3 text-sm">
                            <div>
                                <span class="font-medium text-gray-700">Description:</span>
                                <p class="text-gray-600">${bill.description || 'No description'}</p>
                            </div>
                            <div>
                                <span class="font-medium text-gray-700">Members:</span>
                                <p class="text-gray-600">${membersList}</p>
                            </div>
                        </div>
                        ${bill.members ? `
                        <div class="mt-3 pt-3 border-t">
                            <span class="font-medium text-gray-700">Split Details:</span>
                            <div class="grid grid-cols-2 md:grid-cols-3 gap-2 mt-2">
                                ${bill.members.map(member => {
                                    const amountPerPerson = (parseFloat(bill.amount || 0) / bill.members.length).toFixed(2);
                                    const isPaidByMember = bill.paid && bill.paid.includes(member);
                                    return `
                                        <div class="flex items-center justify-between text-sm p-2 rounded ${isPaidByMember ? 'bg-green-50' : 'bg-gray-50'}">
                                            <span>${member}</span>
                                            <span class="font-medium">₹${amountPerPerson}</span>
                                            ${isPaidByMember ? '<i class="fas fa-check text-green-600 ml-2"></i>' : '<i class="fas fa-clock text-yellow-600 ml-2"></i>'}
                                        </div>
                                    `;
                                }).join('')}
                            </div>
                        </div>
                        ` : ''}
                    </div>
                </div>
            `;
        }).join('');

        billsContainer.innerHTML = billsHTML;
        console.log('✅ Bill history loaded with', sortedBills.length, 'bills');
    } catch (error) {
        console.error('❌ Error loading bill history:', error);
        const billsContainer = document.getElementById('admin-bill-history');
        if (billsContainer) {
            billsContainer.innerHTML = '<p class="text-red-500 text-center py-8">Error loading bill history. Please refresh the page.</p>';
        }
    }
}

// ===== USER MANAGEMENT =====

// ===== SYSTEM INFORMATION =====
function updateSystemInfo() {
    try {
        const data = JSON.parse(localStorage.getItem('splitx_data')) || { bills: [], users: [] };
        
        const systemInfo = {
            totalStorage: JSON.stringify(data).length,
            lastUpdate: new Date().toLocaleString(),
            version: '1.0.0',
            uptime: 'Active'
        };

        // Update system info display
        const elements = {
            'system-storage': `${(systemInfo.totalStorage / 1024).toFixed(2)} KB`,
            'system-last-update': systemInfo.lastUpdate,
            'system-version': systemInfo.version,
            'system-uptime': systemInfo.uptime
        };

        Object.entries(elements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
            }
        });
        
        console.log('🔧 System info updated');
    } catch (error) {
        console.error('❌ Error updating system info:', error);
        handleAdminError('Failed to update system info', error);
    }
}

// ===== GROUPS MANAGEMENT =====
function loadGroupsData() {
    try {
        const data = JSON.parse(localStorage.getItem('splitx_data')) || { groups: [], users: [] };
        
        // Initialize groups if not present
        if (!data.groups) {
            data.groups = [];
            localStorage.setItem('splitx_data', JSON.stringify(data));
        }

        const groupsContainer = document.getElementById('groups-list');
        if (!groupsContainer) return;

        if (data.groups.length === 0) {
            groupsContainer.innerHTML = '<p class="text-gray-500 text-center py-4">No groups found</p>';
            return;
        }

        const groupsHTML = data.groups.map(group => `
            <div class="bg-white rounded-lg p-4 shadow-sm border border-gray-200 group-card" data-group-id="${group.id}">
                <div class="flex items-center justify-between">
                    <div>
                        <h3 class="font-semibold text-gray-800">${group.name || 'Untitled Group'}</h3>
                        <p class="text-sm text-gray-600">${group.description || 'No description'}</p>
                        <p class="text-sm text-gray-600">Members: ${group.members ? group.members.length : 0}</p>
                        <p class="text-sm text-gray-600">Created: ${new Date(group.createdAt || Date.now()).toLocaleDateString()}</p>
                    </div>
                    <div class="flex space-x-2">
                        <button onclick="editGroup('${group.id}')" class="px-3 py-1 text-xs bg-blue-100 text-blue-700 rounded hover:bg-blue-200 transition-colors">
                            Edit
                        </button>
                        <button onclick="deleteGroup('${group.id}')" class="px-3 py-1 text-xs bg-red-100 text-red-700 rounded hover:bg-red-200 transition-colors">
                            Delete
                        </button>
                    </div>
                </div>
            </div>
        `).join('');

        groupsContainer.innerHTML = groupsHTML;
        
        console.log('👥 Groups data loaded');
    } catch (error) {
        console.error('❌ Error loading groups:', error);
        handleAdminError('Failed to load groups', error);
    }
}

function editGroup(groupId) {
    // Placeholder for group editing functionality
    showAdminNotification('Group editing feature coming soon', 'info');
}

function deleteGroup(groupId) {
    if (!confirm('Are you sure you want to delete this group?')) return;
    
    try {
        const data = JSON.parse(localStorage.getItem('splitx_data')) || { groups: [] };
        data.groups = data.groups.filter(group => group.id !== groupId);
        localStorage.setItem('splitx_data', JSON.stringify(data));
        
        loadGroupsData();
        showAdminNotification('Group deleted successfully', 'success');
    } catch (error) {
        console.error('❌ Error deleting group:', error);
        handleAdminError('Failed to delete group', error);
    }
}

// ===== NAVIGATION =====
function setupAdminNavigation() {
    // Setup section navigation
    const navButtons = document.querySelectorAll('.nav-item');
    navButtons.forEach(button => {
        button.addEventListener('click', (e) => {
            e.preventDefault();
            const targetSection = button.id.replace('-btn', '');
            console.log('🔄 Navigation clicked:', button.id, '→', targetSection);
            
            if (targetSection && typeof showSection === 'function') {
                showSection(targetSection);
            } else {
                console.error('❌ Navigation error:', targetSection, typeof showSection);
            }
        });
    });
    
    // Setup logout button specifically
    const logoutBtn = document.getElementById('admin-logout-btn');
    if (logoutBtn) {
        logoutBtn.addEventListener('click', (e) => {
            e.preventDefault();
            if (confirm('Are you sure you want to logout?')) {
                localStorage.removeItem('splitx_current_user');
                window.location.href = 'login.html';
            }
        });
    }
    
    console.log('🔗 Admin navigation setup complete');
}

// ===== ERROR HANDLING =====
function handleAdminError(message, error = null) {
    console.error('🚨 Admin Error:', message, error);
    
    // Show user-friendly error message
    showAdminNotification(message, 'error');
    
    // Log error details for debugging
    if (error) {
        console.error('Error details:', error.stack || error);
    }
}

function showAdminNotification(message, type = 'info') {
    // Create notification element
    const notification = document.createElement('div');
    notification.className = `fixed top-4 right-4 p-4 rounded-lg shadow-lg z-50 transition-all duration-300 ${
        type === 'success' ? 'bg-green-500 text-white' :
        type === 'error' ? 'bg-red-500 text-white' :
        type === 'warning' ? 'bg-yellow-500 text-white' :
        'bg-blue-500 text-white'
    }`;
    notification.textContent = message;
    
    // Add to page
    document.body.appendChild(notification);
    
    // Auto-remove after 5 seconds
    setTimeout(() => {
        notification.style.opacity = '0';
        notification.style.transform = 'translateX(100%)';
        setTimeout(() => {
            if (notification.parentNode) {
                notification.parentNode.removeChild(notification);
            }
        }, 300);
    }, 5000);
}

// ===== UTILITY FUNCTIONS =====
function exportAdminData() {
    try {
        const data = localStorage.getItem('splitx_data');
        if (!data) {
            showAdminNotification('No data to export', 'warning');
            return;
        }
        
        const blob = new Blob([data], { type: 'application/json' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `splitx-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        showAdminNotification('Data exported successfully', 'success');
    } catch (error) {
        console.error('❌ Error exporting data:', error);
        handleAdminError('Failed to export data', error);
    }
}

function clearAllData() {
    if (!confirm('This will delete ALL data including users and bills. Are you absolutely sure?')) return;
    if (!confirm('This action cannot be undone. Continue?')) return;
    
    try {
        localStorage.removeItem('splitx_data');
        localStorage.removeItem('splitx_chats');
        
        // Reinitialize with empty data
        const emptyData = { users: [], bills: [], groups: [] };
        localStorage.setItem('splitx_data', JSON.stringify(emptyData));
        
        // Reload all sections
        initializeAdminDashboard();
        
        showAdminNotification('All data cleared successfully', 'success');
    } catch (error) {
        console.error('❌ Error clearing data:', error);
        handleAdminError('Failed to clear data', error);
    }
}

// ===== SECTION NAVIGATION =====
function showSection(sectionId) {
    try {
        console.log('🔄 Switching to section:', sectionId);
        
        // Hide all sections
        const sections = document.querySelectorAll('.section');
        sections.forEach(section => {
            section.classList.remove('active');
            section.style.display = 'none';
        });
        
        // Show target section
        const targetSection = document.getElementById(sectionId);
        if (targetSection) {
            targetSection.classList.add('active');
            targetSection.style.display = 'block';
            
            // Update navigation buttons
            updateNavigationButtons(sectionId);
            
            // Load section-specific data
            loadSectionData(sectionId);
            
            console.log('✅ Section switched to:', sectionId);
        } else {
            console.error('❌ Section not found:', sectionId);
            handleAdminError(`Section '${sectionId}' not found`);
        }
    } catch (error) {
        console.error('❌ Error switching section:', error);
        handleAdminError('Failed to switch section', error);
    }
}

function updateNavigationButtons(activeSectionId) {
    // Remove active class from all nav buttons
    const navButtons = document.querySelectorAll('.nav-item');
    navButtons.forEach(button => {
        button.classList.remove('active');
    });
    
    // Add active class to current section button
    const activeButton = document.getElementById(`${activeSectionId}-btn`);
    if (activeButton) {
        activeButton.classList.add('active');
    }
}

function loadSectionData(sectionId) {
    switch(sectionId) {
        case 'dashboard':
            loadDashboardData();
            break;
        case 'users':
            loadUserDetails();
            break;
        case 'split':
            loadAnalyticsData();
            break;
        case 'history':
            loadAdminBillHistory();
            break;
        case 'settings':
            updateSystemInfo();
            break;
        case 'chat':
            // Initialize chat if the function exists
            if (typeof initializeChatInterface === 'function') {
                initializeChatInterface();
            }
            break;
    }
}

// ===== GROUPS MANAGEMENT =====
function loadGroupsData() {
    try {
        console.log('👥 Loading groups data...');
        const data = JSON.parse(localStorage.getItem('splitx_data')) || { groups: [], bills: [] };
        
        // Calculate group-related statistics
        const totalGroups = data.groups ? data.groups.length : 0;
        const activeGroups = data.bills.filter(bill => bill.members && bill.members.length > 1).length;
        
        // Update group elements if they exist
        const groupElements = {
            'total-groups-count': totalGroups,
            'active-groups-count': activeGroups,
            'groups-with-pending': data.bills.filter(bill => 
                bill.members && bill.members.length > 1 && (!bill.paid || bill.paid.length < bill.members.length)
            ).length
        };
        
        Object.entries(groupElements).forEach(([id, value]) => {
            const element = document.getElementById(id);
            if (element) {
                element.textContent = value;
                console.log(`✅ Updated groups ${id}: ${value}`);
            }
        });
        
        console.log('👥 Groups data loaded successfully');
    } catch (error) {
        console.error('❌ Error loading groups data:', error);
        handleAdminError('Failed to load groups data', error);
    }
}

function editGroup(groupId) {
    console.log('✏️ Edit group:', groupId);
    // Implementation can be added as needed
}

function deleteGroup(groupId) {
    console.log('🗑️ Delete group:', groupId);
    // Implementation can be added as needed
}

// ===== GLOBAL FUNCTIONS =====
// Make functions available globally for HTML onclick handlers
window.showSection = showSection;
window.toggleUserStatus = toggleUserStatus;
window.editGroup = editGroup;
window.deleteGroup = deleteGroup;
window.loadDashboardData = loadDashboardData;
window.loadUserDetails = loadUserDetails;
window.loadAnalyticsData = loadAnalyticsData;
window.loadAdminBillHistory = loadAdminBillHistory;
window.loadGroupsData = loadGroupsData;
window.loadAdminGroups = loadGroupsData; // Alias for loadAdminGroups
window.handleAdminError = handleAdminError;
window.showAdminNotification = showAdminNotification;
window.updateNavigationButtons = updateNavigationButtons;
window.loadSectionData = loadSectionData;
window.ensureAdminSampleData = ensureAdminSampleData;

console.log('📦 Admin.js loaded - All admin functionality consolidated');

// End of file
