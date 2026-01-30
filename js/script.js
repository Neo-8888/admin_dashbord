// Ticket Management System
document.addEventListener('DOMContentLoaded', function() {
    // Initialize tickets from localStorage or create default ones
    let tickets = JSON.parse(localStorage.getItem('supportTickets')) || [
        {
            id: 'TICKET-001',
            customerName: 'John Doe',
            customerEmail: 'john@example.com',
            policyNumber: 'POL-12345',
            ticketType: 'claim',
            priority: 'high',
            description: 'Claim for car accident that happened on March 15th. Need assistance with documentation.',
            status: 'in-progress',
            createdAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString(),
            updatedAt: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: 'TICKET-002',
            customerName: 'Sarah Smith',
            customerEmail: 'sarah@example.com',
            policyNumber: 'POL-67890',
            ticketType: 'question',
            priority: 'medium',
            description: 'Question about what my policy covers for natural disasters.',
            status: 'resolved',
            createdAt: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000).toISOString(),
            updatedAt: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000).toISOString()
        },
        {
            id: 'TICKET-003',
            customerName: 'Robert Johnson',
            customerEmail: 'robert@example.com',
            policyNumber: 'POL-11223',
            ticketType: 'billing',
            priority: 'low',
            description: 'Inquiry about my last bill, seems higher than expected.',
            status: 'new',
            createdAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString(),
            updatedAt: new Date(Date.now() - 1 * 60 * 60 * 1000).toISOString()
        }
    ];
    
    // Save tickets to localStorage
    function saveTickets() {
        localStorage.setItem('supportTickets', JSON.stringify(tickets));
    }
    
    // Generate a unique ticket ID
    function generateTicketId() {
        const lastId = tickets.length > 0 ? 
            parseInt(tickets[tickets.length - 1].id.split('-')[1]) : 0;
        return `TICKET-${String(lastId + 1).padStart(3, '0')}`;
    }
    
    // Form submission handler
    const ticketForm = document.getElementById('ticketForm');
    if (ticketForm) {
        ticketForm.addEventListener('submit', function(e) {
            e.preventDefault();
            
            // Get form values
            const ticketData = {
                id: generateTicketId(),
                customerName: document.getElementById('customerName').value,
                customerEmail: document.getElementById('customerEmail').value,
                policyNumber: document.getElementById('policyNumber').value,
                ticketType: document.getElementById('ticketType').value,
                priority: document.querySelector('input[name="priority"]:checked').value,
                description: document.getElementById('ticketDescription').value,
                status: 'new',
                createdAt: new Date().toISOString(),
                updatedAt: new Date().toISOString()
            };
            
            // Add to tickets array
            tickets.push(ticketData);
            saveTickets();
            
            // Show confirmation modal
            document.getElementById('generatedTicketId').textContent = ticketData.id;
            document.getElementById('confirmationModal').classList.remove('hidden');
            
            // Clear form
            ticketForm.reset();
            
            // Update recent tickets display
            updateRecentTickets();
        });
    }
    
    // Clear form button
    const clearFormBtn = document.getElementById('clearForm');
    if (clearFormBtn) {
        clearFormBtn.addEventListener('click', function() {
            ticketForm.reset();
        });
    }
    
    // Check ticket status
    const checkStatusBtn = document.getElementById('checkStatusBtn');
    if (checkStatusBtn) {
        checkStatusBtn.addEventListener('click', function() {
            const ticketId = document.getElementById('ticketIdInput').value.trim().toUpperCase();
            const statusResult = document.getElementById('statusResult');
            
            if (!ticketId) {
                statusResult.innerHTML = `
                    <div class="error-message">
                        <i class="fas fa-exclamation-circle"></i>
                        <p>Please enter a ticket ID to check status.</p>
                    </div>
                `;
                statusResult.classList.remove('hidden');
                return;
            }
            
            const ticket = tickets.find(t => t.id === ticketId);
            
            if (ticket) {
                const statusText = getStatusText(ticket.status);
                const statusClass = getStatusClass(ticket.status);
                const createdDate = new Date(ticket.createdAt).toLocaleDateString();
                
                statusResult.innerHTML = `
                    <div class="ticket-status-info">
                        <h3>Ticket ${ticketId}</h3>
                        <p><strong>Status:</strong> <span class="status-badge ${statusClass}">${statusText}</span></p>
                        <p><strong>Submitted By:</strong> ${ticket.customerName}</p>
                        <p><strong>Type:</strong> ${getTicketTypeText(ticket.ticketType)}</p>
                        <p><strong>Priority:</strong> ${ticket.priority.charAt(0).toUpperCase() + ticket.priority.slice(1)}</p>
                        <p><strong>Submitted On:</strong> ${createdDate}</p>
                        <p><strong>Description:</strong> ${ticket.description}</p>
                    </div>
                `;
                statusResult.classList.remove('hidden');
            } else {
                statusResult.innerHTML = `
                    <div class="error-message">
                        <i class="fas fa-exclamation-circle"></i>
                        <p>Ticket ID "${ticketId}" not found. Please check the ID and try again.</p>
                    </div>
                `;
                statusResult.classList.remove('hidden');
            }
        });
    }
    
    // Modal close functionality
    const closeModalBtn = document.getElementById('closeModal');
    const okButton = document.getElementById('okButton');
    const confirmationModal = document.getElementById('confirmationModal');
    
    if (closeModalBtn) {
        closeModalBtn.addEventListener('click', function() {
            confirmationModal.classList.add('hidden');
        });
    }
    
    if (okButton) {
        okButton.addEventListener('click', function() {
            confirmationModal.classList.add('hidden');
        });
    }
    
    // Close modal when clicking outside
    confirmationModal.addEventListener('click', function(e) {
        if (e.target === confirmationModal) {
            confirmationModal.classList.add('hidden');
        }
    });
    
    // Helper functions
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
    
    // Update recent tickets display
    function updateRecentTickets() {
        // This would update the recent tickets section with actual data
        // For now, we'll just log to console
        console.log('Tickets updated:', tickets);
    }
    
    // Initialize recent tickets display
    updateRecentTickets();
    
    // Check if user is logged in (for admin functionality)
    const isAdminLoggedIn = localStorage.getItem('adminLoggedIn') === 'true';
    if (isAdminLoggedIn) {
        const adminLoginBtn = document.querySelector('.btn-login');
        if (adminLoginBtn) {
            adminLoginBtn.textContent = 'Admin Dashboard';
            adminLoginBtn.href = 'dashboard.html';
        }
    }
});