// Admin Dashboard Ticket Management System
document.addEventListener('DOMContentLoaded', function() {
    // Check if admin is logged in
    const isAdminLoggedIn = localStorage.getItem('adminLoggedIn') === 'true';
    if (!isAdminLoggedIn) {
        window.location.href = 'login.html';
        return;
    }
    
    // Update last login time
    const lastLoginTime = document.getElementById('lastLoginTime');
    if (lastLoginTime) {
        const now = new Date();
        lastLoginTime.textContent = now.toLocaleTimeString([], {hour: '2-digit', minute:'2-digit'}) + 
                                   ' ' + now.toLocaleDateString();
    }
    
    // Load tickets from localStorage
    let tickets = JSON.parse(localStorage.getItem('supportTickets')) || [];
    let currentPage = 1;
    let itemsPerPage = 10;
    let filteredTickets = [...tickets];
    
    // DOM Elements
    const ticketsTableBody = document.getElementById('ticketsTableBody');
    const totalTicketsBadge = document.getElementById('totalTicketsBadge');
    const newTicketsBadge = document.getElementById('newTicketsBadge');
    const progressTicketsBadge = document.getElementById('progressTicketsBadge');
    const resolvedTicketsBadge = document.getElementById('resolvedTicketsBadge');
    const totalTicketsElement = document.getElementById('totalTickets');
    const newTicketsCountElement = document.getElementById('newTicketsCount');
    const progressTicketsCountElement = document.getElementById('progressTicketsCount');
    const resolvedTicketsCountElement = document.getElementById('resolvedTicketsCount');
    const searchInput = document.getElementById('searchTickets');
    const statusFilter = document.getElementById('statusFilter');
    const priorityFilter = document.getElementById('priorityFilter');
    const refreshButton = document.getElementById('refreshTickets');
    const addTicketButton = document.getElementById('addTicket');
    const prevPageButton = document.getElementById('prevPage');
    const nextPageButton = document.getElementById('nextPage');
    const pageInfo = document.getElementById('pageInfo');
    const itemsPerPageSelect = document.getElementById('itemsPerPage');
    
    // Modal Elements
    const ticketModal = document.getElementById('ticketModal');
    const modalTitle = document.getElementById('modalTitle');
    const closeTicketModal = document.getElementById('closeTicketModal');
    const cancelTicketModal = document.getElementById('cancelTicketModal');
    const saveTicketModal = document.getElementById('saveTicketModal');
    const deleteTicketModal = document.getElementById('deleteTicketModal');
    
    // Logout Elements
    const logoutBtn = document.getElementById('logoutBtn');
    const logoutModal = document.getElementById('logoutModal');
    const closeLogoutModal = document.getElementById('closeLogoutModal');
    const cancelLogout = document.getElementById('cancelLogout');
    const confirmLogout = document.getElementById('confirmLogout');
    
    // Initialize dashboard
    updateDashboardStats();
    renderTicketsTable();
    setupEventListeners();
    
    // Event Listeners Setup
    function setupEventListeners() {
        // Search functionality
        if (searchInput) {
            searchInput.addEventListener('input', function() {
                filterTickets();
                currentPage = 1;
                renderTicketsTable();
            });
        }
        
        // Filter functionality
        if (statusFilter) {
            statusFilter.addEventListener('change', function() {
                filterTickets();
                currentPage = 1;
                renderTicketsTable();
            });
        }
        
        if (priorityFilter) {
            priorityFilter.addEventListener('change', function() {
                filterTickets();
                currentPage = 1;
                renderTicketsTable();
            });
        }
        
        // Refresh tickets
        if (refreshButton) {
            refreshButton.addEventListener('click', function() {
                tickets = JSON.parse(localStorage.getItem('supportTickets')) || [];
                filterTickets();
                currentPage = 1;
                renderTicketsTable();
                updateDashboardStats();
                showNotification('Tickets refreshed successfully!', 'success');
            });
        }
        
        // Add ticket button
        if (addTicketButton) {
            addTicketButton.addEventListener('click', function() {
                openTicketModal('add');
            });
        }
        
        // Pagination
        if (prevPageButton) {
            prevPageButton.addEventListener('click', function() {
                if (currentPage > 1) {
                    currentPage--;
                    renderTicketsTable();
                }
            });
        }
        
        if (nextPageButton) {
            nextPageButton.addEventListener('click', function() {
                const totalPages = Math.ceil(filteredTickets.length / itemsPerPage);
                if (currentPage < totalPages) {
                    currentPage++;
                    renderTicketsTable();
                }
            });
        }
        
        if (itemsPerPageSelect) {
            itemsPerPageSelect.addEventListener('change', function() {
                itemsPerPage = parseInt(this.value);
                currentPage = 1;
                renderTicketsTable();
            });
        }
        
        // Modal events
        if (closeTicketModal) {
            closeTicketModal.addEventListener('click', function() {
                ticketModal.classList.add('hidden');
            });
        }
        
        if (cancelTicketModal) {
            cancelTicketModal.addEventListener('click', function() {
                ticketModal.classList.add('hidden');
            });
        }
        
        // Save ticket
        if (saveTicketModal) {
            saveTicketModal.addEventListener('click', saveTicket);
        }
        
        // Delete ticket
        if (deleteTicketModal) {
            deleteTicketModal.addEventListener('click', deleteTicket);
        }
        
        // Close modal when clicking outside
        ticketModal.addEventListener('click', function(e) {
            if (e.target === ticketModal) {
                ticketModal.classList.add('hidden');
            }
        });
        
        // Logout functionality
        if (logoutBtn) {
            logoutBtn.addEventListener('click', function(e) {
                e.preventDefault();
                logoutModal.classList.remove('hidden');
            });
        }
        
        if (closeLogoutModal) {
            closeLogoutModal.addEventListener('click', function() {
                logoutModal.classList.add('hidden');
            });
        }
        
        if (cancelLogout) {
            cancelLogout.addEventListener('click', function() {
                logoutModal.classList.add('hidden');
            });
        }
        
        if (confirmLogout) {
            confirmLogout.addEventListener('click', function() {
                localStorage.setItem('adminLoggedIn', 'false');
                window.location.href = 'login.html';
            });
        }
        
        // Close logout modal when clicking outside
        logoutModal.addEventListener('click', function(e) {
            if (e.target === logoutModal) {
                logoutModal.classList.add('hidden');
            }
        });
    }
    
    // Filter tickets based on search and filters
    function filterTickets() {
        const searchTerm = searchInput.value.toLowerCase();
        const statusValue = statusFilter.value;
        const priorityValue = priorityFilter.value;
        
        filteredTickets = tickets.filter(ticket => {
            // Search filter
            const matchesSearch = !searchTerm || 
                ticket.id.toLowerCase().includes(searchTerm) ||
                ticket.customerName.toLowerCase().includes(searchTerm) ||
                ticket.customerEmail.toLowerCase().includes(searchTerm) ||
                ticket.description.toLowerCase().includes(searchTerm);
            
            // Status filter
            const matchesStatus = statusValue === 'all' || ticket.status === statusValue;
            
            // Priority filter
            const matchesPriority = priorityValue === 'all' || ticket.priority === priorityValue;
            
            return matchesSearch && matchesStatus && matchesPriority;
        });
    }
    
    // Update dashboard statistics
    function updateDashboardStats() {
        const total = tickets.length;
        const newCount = tickets.filter(t => t.status === 'new').length;
        const progressCount = tickets.filter(t => t.status === 'in-progress').length;
        const resolvedCount = tickets.filter(t => t.status === 'resolved').length;
        
        // Update badges
        if (totalTicketsBadge) totalTicketsBadge.textContent = total;
        if (newTicketsBadge) newTicketsBadge.textContent = newCount;
        if (progressTicketsBadge) progressTicketsBadge.textContent = progressCount;
        if (resolvedTicketsBadge) resolvedTicketsBadge.textContent = resolvedCount;
        
        // Update stats cards
        if (totalTicketsElement) totalTicketsElement.textContent = total;
        if (newTicketsCountElement) newTicketsCountElement.textContent = newCount;
        if (progressTicketsCountElement) progressTicketsCountElement.textContent = progressCount;
        if (resolvedTicketsCountElement) resolvedTicketsCountElement.textContent = resolvedCount;
    }
    
    // Render tickets table
    function renderTicketsTable() {
        if (!ticketsTableBody) return;
        
        // Clear table
        ticketsTableBody.innerHTML = '';
        
        // Calculate pagination
        const startIndex = (currentPage - 1) * itemsPerPage;
        const endIndex = startIndex + itemsPerPage;
        const paginatedTickets = filteredTickets.slice(startIndex, endIndex);
        const totalPages = Math.ceil(filteredTickets.length / itemsPerPage);
        
        // Update pagination controls
        if (prevPageButton) prevPageButton.disabled = currentPage === 1;
        if (nextPageButton) nextPageButton.disabled = currentPage === totalPages || totalPages === 0;
        if (pageInfo) pageInfo.textContent = `Page ${currentPage} of ${totalPages || 1}`;
        
        // If no tickets
        if (paginatedTickets.length === 0) {
            ticketsTableBody.innerHTML = `
                <tr>
                    <td colspan="7" style="text-align: center; padding: 3rem;">
                        <i class="fas fa-inbox" style="font-size: 3rem; color: #dadce0; margin-bottom: 1rem;"></i>
                        <p>No tickets found. ${filteredTickets.length === 0 && tickets.length > 0 ? 'Try changing your filters.' : 'Create your first ticket!'}</p>
                    </td>
                </tr>
            `;
            return;
        }
        
        // Render tickets
        paginatedTickets.forEach(ticket => {
            const row = document.createElement('tr');
            const createdDate = new Date(ticket.createdAt).toLocaleDateString();
            const statusClass = getStatusClass(ticket.status);
            const statusText = getStatusText(ticket.status);
            const priorityClass = `priority-badge ${ticket.priority}`;
            const priorityText = ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1);
            
            row.innerHTML = `
                <td><strong>${ticket.id}</strong></td>
                <td>
                    <div>${ticket.customerName}</div>
                    <small>${ticket.customerEmail}</small>
                </td>
                <td>${getTicketTypeText(ticket.ticketType)}</td>
                <td><span class="${priorityClass}">${priorityText}</span></td>
                <td><span class="status-badge ${statusClass}">${statusText}</span></td>
                <td>${createdDate}</td>
                <td>
                    <div class="action-buttons">
                        <button class="btn-action view" data-id="${ticket.id}" title="View Details">
                            <i class="fas fa-eye"></i>
                        </button>
                        <button class="btn-action edit" data-id="${ticket.id}" title="Edit Ticket">
                            <i class="fas fa-edit"></i>
                        </button>
                        <button class="btn-action delete" data-id="${ticket.id}" title="Delete Ticket">
                            <i class="fas fa-trash"></i>
                        </button>
                    </div>
                </td>
            `;
            
            ticketsTableBody.appendChild(row);
        });
        
        // Add event listeners to action buttons
        document.querySelectorAll('.btn-action.view').forEach(btn => {
            btn.addEventListener('click', function() {
                const ticketId = this.getAttribute('data-id');
                viewTicket(ticketId);
            });
        });
        
        document.querySelectorAll('.btn-action.edit').forEach(btn => {
            btn.addEventListener('click', function() {
                const ticketId = this.getAttribute('data-id');
                openTicketModal('edit', ticketId);
            });
        });
        
        document.querySelectorAll('.btn-action.delete').forEach(btn => {
            btn.addEventListener('click', function() {
                const ticketId = this.getAttribute('data-id');
                openTicketModal('delete', ticketId);
            });
        });
    }
    
    // Open ticket modal for add/edit/delete
    function openTicketModal(action, ticketId = null) {
        const ticketFormModal = document.getElementById('ticketFormModal');
        
        if (action === 'add') {
            modalTitle.textContent = 'Add New Ticket';
            deleteTicketModal.classList.add('hidden');
            ticketFormModal.reset();
            document.getElementById('ticketIdModal').value = '';
            document.getElementById('statusModal').value = 'new';
            document.getElementById('priorityModal').value = 'medium';
        } else if (action === 'edit' && ticketId) {
            const ticket = tickets.find(t => t.id === ticketId);
            if (ticket) {
                modalTitle.textContent = 'Edit Ticket';
                deleteTicketModal.classList.remove('hidden');
                
                // Populate form with ticket data
                document.getElementById('ticketIdModal').value = ticket.id;
                document.getElementById('customerNameModal').value = ticket.customerName;
                document.getElementById('customerEmailModal').value = ticket.customerEmail;
                document.getElementById('policyNumberModal').value = ticket.policyNumber || '';
                document.getElementById('ticketTypeModal').value = ticket.ticketType;
                document.getElementById('priorityModal').value = ticket.priority;
                document.getElementById('statusModal').value = ticket.status;
                document.getElementById('descriptionModal').value = ticket.description;
                document.getElementById('adminNotesModal').value = ticket.adminNotes || '';
            }
        } else if (action === 'delete' && ticketId) {
            const ticket = tickets.find(t => t.id === ticketId);
            if (ticket) {
                if (confirm(`Are you sure you want to delete ticket ${ticketId}? This action cannot be undone.`)) {
                    deleteTicketById(ticketId);
                }
                return;
            }
        }
        
        ticketModal.classList.remove('hidden');
    }
    
    // View ticket details
    function viewTicket(ticketId) {
        const ticket = tickets.find(t => t.id === ticketId);
        if (!ticket) return;
        
        const statusText = getStatusText(ticket.status);
        const priorityText = ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1);
        const createdDate = new Date(ticket.createdAt).toLocaleString();
        const updatedDate = new Date(ticket.updatedAt).toLocaleString();
        
        const detailsHtml = `
            <div class="ticket-details">
                <h3>Ticket Details: ${ticket.id}</h3>
                <div class="detail-row">
                    <strong>Customer:</strong> ${ticket.customerName} (${ticket.customerEmail})
                </div>
                <div class="detail-row">
                    <strong>Policy Number:</strong> ${ticket.policyNumber || 'Not provided'}
                </div>
                <div class="detail-row">
                    <strong>Type:</strong> ${getTicketTypeText(ticket.ticketType)}
                </div>
                <div class="detail-row">
                    <strong>Priority:</strong> <span class="priority-badge ${ticket.priority}">${priorityText}</span>
                </div>
                <div class="detail-row">
                    <strong>Status:</strong> <span class="status-badge ${getStatusClass(ticket.status)}">${statusText}</span>
                </div>
                <div class="detail-row">
                    <strong>Created:</strong> ${createdDate}
                </div>
                <div class="detail-row">
                    <strong>Last Updated:</strong> ${updatedDate}
                </div>
                <div class="detail-row">
                    <strong>Description:</strong><br>
                    <p>${ticket.description}</p>
                </div>
                ${ticket.adminNotes ? `
                <div class="detail-row">
                    <strong>Admin Notes:</strong><br>
                    <p>${ticket.adminNotes}</p>
                </div>
                ` : ''}
            </div>
        `;
        
        alertModal('Ticket Details', detailsHtml);
    }
    
    // Save ticket (add or edit)
    function saveTicket() {
        const ticketId = document.getElementById('ticketIdModal').value;
        const isEdit = ticketId !== '';
        
        // Validate form
        const requiredFields = ['customerNameModal', 'customerEmailModal', 'ticketTypeModal', 'descriptionModal'];
        for (const fieldId of requiredFields) {
            const field = document.getElementById(fieldId);
            if (!field.value.trim()) {
                field.focus();
                showNotification('Please fill in all required fields.', 'error');
                return;
            }
        }
        
        // Get form values
        const ticketData = {
            id: isEdit ? ticketId : generateTicketId(),
            customerName: document.getElementById('customerNameModal').value,
            customerEmail: document.getElementById('customerEmailModal').value,
            policyNumber: document.getElementById('policyNumberModal').value,
            ticketType: document.getElementById('ticketTypeModal').value,
            priority: document.getElementById('priorityModal').value,
            status: document.getElementById('statusModal').value,
            description: document.getElementById('descriptionModal').value,
            adminNotes: document.getElementById('adminNotesModal').value,
            updatedAt: new Date().toISOString()
        };
        
        if (!isEdit) {
            // Add new ticket
            ticketData.createdAt = new Date().toISOString();
            tickets.push(ticketData);
            showNotification('Ticket added successfully!', 'success');
        } else {
            // Update existing ticket
            const index = tickets.findIndex(t => t.id === ticketId);
            if (index !== -1) {
                // Preserve creation date
                ticketData.createdAt = tickets[index].createdAt;
                tickets[index] = ticketData;
                showNotification('Ticket updated successfully!', 'success');
            }
        }
        
        // Save to localStorage
        localStorage.setItem('supportTickets', JSON.stringify(tickets));
        
        // Update UI
        filterTickets();
        renderTicketsTable();
        updateDashboardStats();
        
        // Close modal
        ticketModal.classList.add('hidden');
    }
    
    // Delete ticket
    function deleteTicket() {
        const ticketId = document.getElementById('ticketIdModal').value;
        deleteTicketById(ticketId);
    }
    
    // Delete ticket by ID
    function deleteTicketById(ticketId) {
        const index = tickets.findIndex(t => t.id === ticketId);
        if (index !== -1) {
            tickets.splice(index, 1);
            localStorage.setItem('supportTickets', JSON.stringify(tickets));
            
            filterTickets();
            renderTicketsTable();
            updateDashboardStats();
            
            ticketModal.classList.add('hidden');
            showNotification('Ticket deleted successfully!', 'success');
        }
    }
    
    // Helper functions
    function generateTicketId() {
        const lastId = tickets.length > 0 ? 
            parseInt(tickets[tickets.length - 1].id.split('-')[1]) : 0;
        return `TICKET-${String(lastId + 1).padStart(3, '0')}`;
    }
    
    function getStatusText(status) {
        switch(status) {
            case 'new': return 'New';
            case 'in-progress': return 'In Progress';
            case 'resolved': return 'Resolved';
            default: return 'Unknown';
        }
    }
    
    function getStatusClass(status) {
        switch(status) {
            case 'new': return 'new';
            case 'in-progress': return 'in-progress';
            case 'resolved': return 'resolved';
            default: return '';
        }
    }
    
    function getTicketTypeText(type) {
        switch(type) {
            case 'claim': return 'Insurance Claim';
            case 'question': return 'General Question';
            case 'billing': return 'Billing Inquiry';
            case 'coverage': return 'Coverage Question';
            case 'other': return 'Other';
            default: return type;
        }
    }
    
    function showNotification(message, type = 'info') {
        // Remove existing notification
        const existingNotification = document.querySelector('.notification');
        if (existingNotification) {
            existingNotification.remove();
        }
        
        // Create notification element
        const notification = document.createElement('div');
        notification.className = `notification ${type}`;
        notification.innerHTML = `
            <i class="fas fa-${type === 'success' ? 'check-circle' : 'exclamation-circle'}"></i>
            <span>${message}</span>
            <button class="close-notification">&times;</button>
        `;
        
        // Add to page
        document.body.appendChild(notification);
        
        // Show notification
        setTimeout(() => {
            notification.classList.add('show');
        }, 10);
        
        // Auto-remove after 5 seconds
        setTimeout(() => {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        }, 5000);
        
        // Close button event
        notification.querySelector('.close-notification').addEventListener('click', function() {
            notification.classList.remove('show');
            setTimeout(() => {
                if (notification.parentNode) {
                    notification.parentNode.removeChild(notification);
                }
            }, 300);
        });
        
        // Add notification styles
        if (!document.querySelector('#notification-styles')) {
            const style = document.createElement('style');
            style.id = 'notification-styles';
            style.textContent = `
                .notification {
                    position: fixed;
                    top: 20px;
                    right: 20px;
                    background-color: white;
                    border-radius: 8px;
                    padding: 1rem 1.5rem;
                    box-shadow: 0 5px 15px rgba(0, 0, 0, 0.2);
                    display: flex;
                    align-items: center;
                    gap: 10px;
                    z-index: 2000;
                    transform: translateX(100%);
                    opacity: 0;
                    transition: all 0.3s ease;
                    max-width: 400px;
                    border-left: 4px solid #1a73e8;
                }
                .notification.show {
                    transform: translateX(0);
                    opacity: 1;
                }
                .notification.success {
                    border-left-color: #34a853;
                }
                .notification.error {
                    border-left-color: #ea4335;
                }
                .notification i {
                    font-size: 1.2rem;
                }
                .notification.success i {
                    color: #34a853;
                }
                .notification.error i {
                    color: #ea4335;
                }
                .close-notification {
                    background: none;
                    border: none;
                    font-size: 1.5rem;
                    cursor: pointer;
                    color: #5f6368;
                    margin-left: auto;
                }
            `;
            document.head.appendChild(style);
        }
    }
    
    function alertModal(title, content) {
        // Remove existing alert modal
        const existingAlert = document.querySelector('#alertModal');
        if (existingAlert) {
            existingAlert.remove();
        }
        
        // Create alert modal
        const alertModal = document.createElement('div');
        alertModal.id = 'alertModal';
        alertModal.className = 'modal';
        alertModal.innerHTML = `
            <div class="modal-content">
                <div class="modal-header">
                    <h2>${title}</h2>
                    <button class="close-modal">&times;</button>
                </div>
                <div class="modal-body">
                    ${content}
                </div>
                <div class="modal-footer">
                    <button class="btn-primary" id="closeAlertModal">Close</button>
                </div>
            </div>
        `;
        
        document.body.appendChild(alertModal);
        
        // Show modal
        setTimeout(() => {
            alertModal.classList.remove('hidden');
        }, 10);
        
        // Close events
        alertModal.querySelector('.close-modal').addEventListener('click', function() {
            alertModal.classList.add('hidden');
            setTimeout(() => {
                alertModal.remove();
            }, 300);
        });
        
        alertModal.querySelector('#closeAlertModal').addEventListener('click', function() {
            alertModal.classList.add('hidden');
            setTimeout(() => {
                alertModal.remove();
            }, 300);
        });
        
        // Close when clicking outside
        alertModal.addEventListener('click', function(e) {
            if (e.target === alertModal) {
                alertModal.classList.add('hidden');
                setTimeout(() => {
                    alertModal.remove();
                }, 300);
            }
        });
    }
});