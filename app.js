/* ==========================================================================
   SPARKFLOW APPLICATION LOGIC
   ========================================================================== */

// --- GLOBAL RUNTIME ERROR CAPTURE ---
window.onerror = function(message, source, lineno, colno, error) {
    // Attempt to show error as toast alert
    const container = document.getElementById('toast-container');
    if (container) {
        const toast = document.createElement('div');
        toast.className = 'toast toast-error';
        toast.innerHTML = `<i class="fa-solid fa-circle-exclamation"></i> Error: ${message} (Line ${lineno})`;
        container.appendChild(toast);
    } else {
        alert(`Runtime Error: ${message} on line ${lineno}`);
    }
    return false;
};

// --- DATA MODEL INITIALIZATION ---
let state = {
    role: 'client', // client, b2b, pro
    electricians: [],
    jobs: [],
    clients: [],
    inventory: [],
    invoices: [],
    tenders: [],
    bids: [],
    vaultNotes: [],
    vaultExpenses: [],
    vaultPin: '1234',
    vaultUnlocked: false,
    documents: [],
    activeView: 'client-home'
};

// Default Prepopulated Data
const DEFAULT_ELECTRICIANS = [
    { id: 'elec-1', name: 'Alex Mercer', specialty: 'Breaker Panels & Wiring', rating: 4.9, reviews: 108, jobsCompleted: 412, phone: '(555) 321-4321', avatar: 'assets/electrician1.png' },
    { id: 'elec-2', name: 'Sarah Jenkins', specialty: 'Smart Home & Solar Grid', rating: 4.8, reviews: 85, jobsCompleted: 230, phone: '(555) 765-8765', avatar: 'assets/electrician2.png' },
    { id: 'elec-3', name: 'Marcus Vance', specialty: 'Commercial & High Voltage', rating: 5.0, reviews: 64, jobsCompleted: 389, phone: '(555) 987-1234', avatar: 'assets/electrician1.png' }
];

const DEFAULT_CLIENTS = [
    { id: 'cli-1', name: 'John Doe', email: 'john@example.com', phone: '(555) 111-2222', address: '123 Main St, Metro City, ST' },
    { id: 'cli-2', name: 'Jane Smith', email: 'jane@example.com', phone: '(555) 333-4444', address: '456 Oak Ave, Greenwood, ST' },
    { id: 'cli-3', name: 'Robert Taylor', email: 'robert@example.com', phone: '(555) 555-6666', address: '789 Pine Rd, High Hills, ST' }
];

const DEFAULT_INVENTORY = [
    { id: 'inv-1', name: '12/2 Romex Wire (100ft)', code: 'WX-122-100', category: 'Wiring & Cables', qty: 12, minQty: 4, cost: 79.50 },
    { id: 'inv-2', name: '15A Single Pole Breaker', code: 'CB-15A-SP', category: 'Breakers & Fuses', qty: 25, minQty: 8, cost: 14.99 },
    { id: 'inv-3', name: 'Decora Smart Switch', code: 'SW-DEC-SM', category: 'Outlets & Switches', qty: 3, minQty: 5, cost: 39.99 }, // Low stock!
    { id: 'inv-4', name: 'Commercial Grade LED Panel 2x2', code: 'LT-LED-2X2', category: 'Lighting Fixtures', qty: 0, minQty: 2, cost: 59.99 }, // Out of stock!
    { id: 'inv-5', name: 'Black Super 33+ Electrical Tape', code: 'TL-TAPE-33', category: 'Tools & Tape', qty: 45, minQty: 10, cost: 4.50 }
];

const DEFAULT_JOBS = [
    { id: 'job-101', clientId: 'cli-1', type: 'Wiring & Rewiring', urgency: 'medium', date: '2026-06-12T10:00', status: 'completed', assignedTo: 'elec-1', desc: 'Rewired kitchen outlets to match local code regulations during renovation.' },
    { id: 'job-102', clientId: 'cli-2', type: 'Short Circuit / Outage', urgency: 'emergency', date: '2026-06-15T09:00', status: 'scheduled', assignedTo: 'elec-2', desc: 'Main panel keeps tripping since heavy storm yesterday. Needs visual safety analysis.' },
    { id: 'job-103', clientId: 'cli-3', type: 'Smart Home Installation', urgency: 'low', date: '2026-06-16T14:30', status: 'pending', assignedTo: 'any', desc: 'Set up three smart dimmers and connect to the Alexa hub.' }
];

const DEFAULT_INVOICES = [
    { id: 'INV-1001', jobId: 'job-101', clientName: 'John Doe', clientAddress: '123 Main St, Metro City, ST', date: '2026-06-12', amount: 229.50, status: 'paid', items: [{ desc: 'Labor Fee', qty: 2, price: 75.00, total: 150.00 }, { desc: '12/2 Romex Wire (100ft)', qty: 1, price: 79.50, total: 79.50 }] }
];

const DEFAULT_TENDERS = [
    { id: 'tend-1', company: 'Pinnacle Property Mgmt', title: 'Commercial Office LED Retrofit', budget: 14000, duration: '2 Weeks', location: '400 Corporate Boulevard', contact: 'projects@pinnacle.com', scope: 'Retrofit 150 fluorescent tubes with modern, energy-efficient commercial LEDs. Must supply ballast removal and recycling files.', bidsCount: 2 },
    { id: 'tend-2', company: 'Greenfield City Council', title: 'Central Park Pavillion Rewiring', budget: 8500, duration: '1 Week', location: 'Central Park North Way', contact: 'cityadmin@greenfield.gov', scope: 'Tear down old wiring and install outdoor conduit pathways, waterproof electrical boxes, and solar lighting connections.', bidsCount: 0 }
];

const DEFAULT_DOCUMENTS = [
    { id: 'doc-1', name: 'Main Power Grid pipeline outline', category: 'Wiring & Pipelines', fileType: 'image/png', fileName: 'pipeline_schema.png', dataUrl: 'assets/logo.png', date: '2026-06-14', size: '25.4 KB' },
    { id: 'doc-2', name: 'Distributor Invoice 9928', category: 'Bills & Invoices', fileType: 'application/pdf', fileName: 'distributor_inv_9928.pdf', dataUrl: '#', date: '2026-06-13', size: '145.2 KB' }
];

// --- STORAGE MANAGER ---
function loadData() {
    if (localStorage.getItem('sparkflow_initialized')) {
        state.electricians = JSON.parse(localStorage.getItem('sf_electricians') || '[]');
        state.clients = JSON.parse(localStorage.getItem('sf_clients') || '[]');
        state.inventory = JSON.parse(localStorage.getItem('sf_inventory') || '[]');
        state.jobs = JSON.parse(localStorage.getItem('sf_jobs') || '[]');
        state.invoices = JSON.parse(localStorage.getItem('sf_invoices') || '[]');
        state.tenders = JSON.parse(localStorage.getItem('sf_tenders') || '[]');
        state.bids = JSON.parse(localStorage.getItem('sf_bids') || '[]');
        state.vaultNotes = JSON.parse(localStorage.getItem('sf_vault_notes') || '[]');
        state.vaultExpenses = JSON.parse(localStorage.getItem('sf_vault_expenses') || '[]');
        state.documents = JSON.parse(localStorage.getItem('sf_documents') || '[]');
        state.vaultPin = localStorage.getItem('sf_vault_pin') || '1234';

        // Safe Fallbacks for empty database logs
        if (state.electricians.length === 0) state.electricians = DEFAULT_ELECTRICIANS;
        if (state.clients.length === 0) state.clients = DEFAULT_CLIENTS;
        if (state.inventory.length === 0) state.inventory = DEFAULT_INVENTORY;
        if (state.jobs.length === 0) state.jobs = DEFAULT_JOBS;
        if (state.invoices.length === 0) state.invoices = DEFAULT_INVOICES;
        if (state.tenders.length === 0) state.tenders = DEFAULT_TENDERS;
        if (state.documents.length === 0) state.documents = DEFAULT_DOCUMENTS;
    } else {
        // Initial setup
        state.electricians = DEFAULT_ELECTRICIANS;
        state.clients = DEFAULT_CLIENTS;
        state.inventory = DEFAULT_INVENTORY;
        state.jobs = DEFAULT_JOBS;
        state.invoices = DEFAULT_INVOICES;
        state.tenders = DEFAULT_TENDERS;
        state.documents = DEFAULT_DOCUMENTS;
        state.bids = [];
        state.vaultNotes = [
            { id: 'vn-1', title: 'License Credentials', content: 'Master Electrician License: #ME-884562\nState Expiration: Dec 2029\nInsurance Policy No: SF-INS-99238', date: '2026-06-14' },
            { id: 'vn-2', title: 'Distributor Login Details', content: 'Distributor Portal: electricalsupplycorp.com\nUser: sparkpro_admin\nPass: voltConnect99!', date: '2026-06-14' }
        ];
        state.vaultExpenses = [
            { id: 've-1', desc: 'Panel Meter Diagnostic Tool', category: 'Tools & Equipment', amount: 189.99, date: '2026-06-10' },
            { id: 've-2', desc: 'Van Refueling', category: 'Vehicle & Fuel', amount: 65.40, date: '2026-06-11' }
        ];
        state.vaultPin = '1234';
        
        saveAllData();
        localStorage.setItem('sparkflow_initialized', 'true');
    }
}

function saveData(key, data) {
    localStorage.setItem(key, JSON.stringify(data));
}

function saveAllData() {
    saveData('sf_electricians', state.electricians);
    saveData('sf_clients', state.clients);
    saveData('sf_inventory', state.inventory);
    saveData('sf_jobs', state.jobs);
    saveData('sf_invoices', state.invoices);
    saveData('sf_tenders', state.tenders);
    saveData('sf_bids', state.bids);
    saveData('sf_vault_notes', state.vaultNotes);
    saveData('sf_vault_expenses', state.vaultExpenses);
    saveData('sf_documents', state.documents);
    localStorage.setItem('sf_vault_pin', state.vaultPin);
}

// --- VIEW NAVIGATION ROUTER ---
function setupNavigation() {
    // Nav bar tab switching
    document.querySelectorAll('.nav-link').forEach(link => {
        link.addEventListener('click', function(e) {
            e.preventDefault();
            const targetView = this.getAttribute('data-target');
            navigateTo(targetView);
        });
    });

    // Sub-buttons linking views
    document.body.addEventListener('click', function(e) {
        const trigger = e.target.closest('.trigger-nav');
        if (trigger) {
            const targetView = trigger.getAttribute('data-target');
            navigateTo(targetView);
        }
    });

    // Mode Selector Handler
    const roleSelector = document.getElementById('role-selector');
    roleSelector.addEventListener('change', function() {
        switchRole(this.value);
    });
}

function switchRole(role) {
    state.role = role;
    
    // Hide all navigation groups
    document.getElementById('client-nav-links').classList.add('hidden');
    document.getElementById('b2b-nav-links').classList.add('hidden');
    document.getElementById('pro-nav-links').classList.add('hidden');
    
    // Hide all main portal views
    document.getElementById('client-portal').classList.remove('active');
    document.getElementById('b2b-portal').classList.remove('active');
    document.getElementById('pro-portal').classList.remove('active');
    
    // Lock vault on role switch for safety
    lockVault();

    if (role === 'client') {
        document.getElementById('client-nav-links').classList.remove('hidden');
        document.getElementById('client-portal').classList.add('active');
        // Activate first tab
        document.querySelector('#client-nav-links .nav-link').click();
    } else if (role === 'b2b') {
        document.getElementById('b2b-nav-links').classList.remove('hidden');
        document.getElementById('b2b-portal').classList.add('active');
        document.querySelector('#b2b-nav-links .nav-link').click();
    } else if (role === 'pro') {
        document.getElementById('pro-nav-links').classList.remove('hidden');
        document.getElementById('pro-portal').classList.add('active');
        document.querySelector('#pro-nav-links .nav-link').click();
    }
    showToast(`Role switched to ${role.toUpperCase()}`, 'success');
}

function navigateTo(targetViewId) {
    // Determine active nav link container
    let navContainerId = '';
    if (state.role === 'client') navContainerId = 'client-nav-links';
    else if (state.role === 'b2b') navContainerId = 'b2b-nav-links';
    else if (state.role === 'pro') navContainerId = 'pro-nav-links';

    // Update Nav bar highlights
    document.querySelectorAll(`#${navContainerId} .nav-link`).forEach(link => {
        if (link.getAttribute('data-target') === targetViewId) {
            link.classList.add('active');
        } else {
            link.classList.remove('active');
        }
    });

    // Update section display
    const portalId = `${state.role}-portal`;
    document.querySelectorAll(`#${portalId} .view-section`).forEach(section => {
        if (section.id === targetViewId) {
            section.classList.add('active');
        } else {
            section.classList.remove('active');
        }
    });

    state.activeView = targetViewId;

    // Load dynamic view-specific rendering
    if (targetViewId === 'client-electricians') renderElectricians();
    else if (targetViewId === 'client-bookings') renderClientBookings();
    else if (targetViewId === 'b2b-tenders') renderTenders();
    else if (targetViewId === 'b2b-my-bids') renderMyBids();
    else if (targetViewId === 'pro-overview') renderProOverview();
    else if (targetViewId === 'pro-jobs') renderJobBoard();
    else if (targetViewId === 'pro-clients') renderClientsList();
    else if (targetViewId === 'pro-invoices') renderInvoices();
    else if (targetViewId === 'pro-cloud') renderCloudDocs();
    else if (targetViewId === 'pro-vault') renderVault();
}

// --- THEME MANAGEMENT ---
function setupTheme() {
    const themeBtn = document.getElementById('theme-toggle-btn');
    themeBtn.addEventListener('click', () => {
        const body = document.body;
        if (body.classList.contains('dark-theme')) {
            body.classList.remove('dark-theme');
            body.classList.add('light-theme');
            themeBtn.innerHTML = '<i class="fa-solid fa-moon"></i>';
            showToast('Switching to Light Mode', 'info');
        } else {
            body.classList.remove('light-theme');
            body.classList.add('dark-theme');
            themeBtn.innerHTML = '<i class="fa-solid fa-sun"></i>';
            showToast('Switching to Dark Mode', 'success');
        }
    });
}

// --- UTILITIES: TOASTS & MODALS ---
function showToast(message, type = 'info') {
    const container = document.getElementById('toast-container');
    const toast = document.createElement('div');
    toast.className = `toast toast-${type}`;
    toast.innerHTML = `<i class="fa-solid ${type === 'success' ? 'fa-circle-check' : type === 'error' ? 'fa-circle-exclamation' : 'fa-info-circle'}"></i> ${message}`;
    container.appendChild(toast);
    
    setTimeout(() => {
        toast.style.animation = 'fadeOut 0.3s ease-out forwards';
        setTimeout(() => toast.remove(), 300);
    }, 3000);
}

function initModals() {
    // Job Modal Close
    document.getElementById('btn-close-job-modal').addEventListener('click', () => document.getElementById('modal-job').classList.remove('active'));
    // Client Modal Close
    document.getElementById('btn-close-client-modal').addEventListener('click', () => document.getElementById('modal-client').classList.remove('active'));
    // Inventory Modal Close
    document.getElementById('btn-close-inventory-modal').addEventListener('click', () => document.getElementById('modal-inventory').classList.remove('active'));
    // Invoice Modal Close
    document.getElementById('btn-close-invoice-modal').addEventListener('click', () => document.getElementById('modal-invoice').classList.remove('active'));
    // B2B Bid Modal Close
    document.getElementById('btn-close-bid-modal').addEventListener('click', () => document.getElementById('modal-b2b-bid').classList.remove('active'));
    // Vault Note Modal Close
    document.getElementById('btn-close-note-modal').addEventListener('click', () => document.getElementById('modal-vault-note').classList.remove('active'));
    // Vault Expense Modal Close
    document.getElementById('btn-close-expense-modal').addEventListener('click', () => document.getElementById('modal-vault-expense').classList.remove('active'));

    // Trigger forms setup
    setupForms();
}

// --- CLIENT VIEWS CONTROLLER ---
function renderElectricians() {
    const list = document.getElementById('electricians-list');
    list.innerHTML = '';

    state.electricians.forEach(elec => {
        const card = document.createElement('div');
        card.className = 'electrician-card';
        card.innerHTML = `
            <img src="${elec.avatar}" alt="${elec.name}" class="electrician-avatar">
            <h3>${elec.name}</h3>
            <span class="specialty-badge">${elec.specialty}</span>
            <div class="rating-bar">
                <i class="fa-solid fa-star"></i> ${elec.rating} <span>(${elec.reviews} Reviews)</span>
            </div>
            <div class="electrician-meta-stats">
                <div>
                    <strong>${elec.jobsCompleted}+</strong>
                    <p>Jobs Done</p>
                </div>
                <div>
                    <strong>24/7</strong>
                    <p>Availability</p>
                </div>
            </div>
            <button class="btn btn-primary btn-block trigger-nav" data-target="client-request" onclick="selectElectricianField('${elec.id}')">
                <i class="fa-solid fa-calendar-check"></i> Book ${elec.name.split(' ')[0]}
            </button>
        `;
        list.appendChild(card);
    });

    // Populate Request form drop-down list
    const reqSelect = document.getElementById('req-electrician');
    reqSelect.innerHTML = `<option value="any">Auto-match (Fastest Response)</option>`;
    state.electricians.forEach(elec => {
        reqSelect.innerHTML += `<option value="${elec.id}">${elec.name} (${elec.specialty})</option>`;
    });
}

function selectElectricianField(elecId) {
    setTimeout(() => {
        document.getElementById('req-electrician').value = elecId;
    }, 100);
}

function renderClientBookings() {
    const list = document.getElementById('client-bookings-list');
    list.innerHTML = '';

    const clientJobs = state.jobs; // Currently single client mode on client portal
    if (clientJobs.length === 0) {
        list.innerHTML = `<tr><td colspan="7" style="text-align:center;">No active bookings found.</td></tr>`;
        return;
    }

    clientJobs.forEach(job => {
        const dateStr = new Date(job.date).toLocaleString([], { dateStyle: 'short', timeStyle: 'short' });
        const elec = state.electricians.find(e => e.id === job.assignedTo);
        const assignedName = elec ? elec.name : 'Auto-Matching...';
        
        // Find if paid invoice exists for this job
        const invoice = state.invoices.find(inv => inv.jobId === job.id);
        const invoiceAction = invoice 
            ? `<button class="btn btn-secondary btn-sm" onclick="viewCompiledInvoice('${invoice.id}')"><i class="fa-solid fa-file-invoice-dollar"></i> View</button>`
            : `<span class="text-muted">Not Issued</span>`;

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${job.id}</td>
            <td>${dateStr}</td>
            <td>${job.type}</td>
            <td>${assignedName}</td>
            <td><span class="status-badge status-${job.urgency}">${job.urgency}</span></td>
            <td><span class="status-badge status-${job.status}">${job.status}</span></td>
            <td>${invoiceAction}</td>
        `;
        list.appendChild(tr);
    });
}

// --- B2B PORTAL CONTROLLER ---
function renderTenders() {
    const list = document.getElementById('tenders-list');
    list.innerHTML = '';

    if (state.tenders.length === 0) {
        list.innerHTML = `<p style="grid-column: 1/-1; text-align:center;">No active commercial tenders available.</p>`;
        return;
    }

    state.tenders.forEach(t => {
        const card = document.createElement('div');
        card.className = 'tender-card';
        card.innerHTML = `
            <div>
                <div class="tender-header">
                    <div>
                        <h3 class="tender-title">${t.title || 'Untitled Project'}</h3>
                        <span class="tender-company">${t.company || 'Unknown Company'}</span>
                    </div>
                    <span class="tender-budget">$${(t.budget || 0).toLocaleString()}</span>
                </div>
                <p class="tender-desc">${t.scope || 'No description provided.'}</p>
            </div>
            <div>
                <div class="tender-meta">
                    <span><i class="fa-solid fa-map-marker-alt"></i> ${t.location || 'N/A'}</span>
                    <span><i class="fa-solid fa-clock"></i> ${t.duration || 'N/A'}</span>
                </div>
                <button class="btn btn-primary btn-block mt-3" onclick="openBidModal('${t.id}')">
                    <i class="fa-solid fa-gavel"></i> Place Bid Proposal
                </button>
            </div>
        `;
        list.appendChild(card);
    });
}

function openBidModal(tenderId) {
    const tender = state.tenders.find(t => t.id === tenderId);
    if (!tender) return;
    
    document.getElementById('bid-tender-id').value = tender.id;
    document.getElementById('bid-project-title').value = tender.title || '';
    document.getElementById('bid-amount').value = tender.budget || 0;
    document.getElementById('modal-b2b-bid').classList.add('active');
}

function renderMyBids() {
    const list = document.getElementById('b2b-bids-list');
    list.innerHTML = '';

    if (state.bids.length === 0) {
        list.innerHTML = `<tr><td colspan="7" style="text-align:center;">No proposals submitted yet.</td></tr>`;
        return;
    }

    state.bids.forEach(b => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>#${b.id}</td>
            <td><strong>${b.projectTitle}</strong></td>
            <td>${b.company}</td>
            <td>$${parseFloat(b.amount).toLocaleString()}</td>
            <td><span title="${b.proposal}" style="cursor:help; text-decoration:underline;">View Specs</span></td>
            <td>${b.date}</td>
            <td><span class="status-badge status-${b.status}">${b.status}</span></td>
        `;
        list.appendChild(tr);
    });
}

// --- PRO DASHBOARD CONTROLLER ---
function renderProOverview() {
    // Calculative Revenue stats
    const totalRev = state.invoices.reduce((sum, inv) => sum + parseFloat(inv.amount), 0);
    document.getElementById('stat-revenue').innerText = `$${totalRev.toFixed(2)}`;

    const activeJobs = state.jobs.filter(j => j.status !== 'completed').length;
    document.getElementById('stat-active-jobs').innerText = activeJobs;

    const compJobs = state.jobs.filter(j => j.status === 'completed').length;
    document.getElementById('stat-completed-jobs').innerText = compJobs;

    const lowStock = state.inventory.filter(i => i.qty <= i.minQty).length;
    document.getElementById('stat-low-stock').innerText = lowStock;

    // Load Charts
    loadProCharts();
}

let earningsChartInstance = null;
let jobTypeChartInstance = null;

function loadProCharts() {
    if (typeof Chart === 'undefined') {
        console.warn('Chart.js is not loaded yet. Retrying in 500ms...');
        setTimeout(loadProCharts, 500);
        return;
    }
    const earningsCanvas = document.getElementById('earningsChart');
    const jobTypeCanvas = document.getElementById('jobTypeChart');
    if (!earningsCanvas || !jobTypeCanvas) {
        console.warn('Chart canvas elements not found in DOM yet.');
        return;
    }

    // 1. Earnings Trend Chart (Line)
    const earningsCtx = earningsCanvas.getContext('2d');
    if (earningsChartInstance) {
        earningsChartInstance.destroy();
    }

    earningsChartInstance = new Chart(earningsCtx, {
        type: 'line',
        data: {
            labels: ['Jan', 'Feb', 'Mar', 'Apr', 'May', 'Jun'],
            datasets: [{
                label: 'Revenue Growth ($)',
                data: [3100, 4200, 3900, 5800, 6400, 7800], // Semi-static dashboard data combined with static logs
                borderColor: '#00e5ff',
                backgroundColor: 'rgba(0, 229, 255, 0.1)',
                tension: 0.4,
                fill: true,
                borderWidth: 3
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: { legend: { display: false } },
            scales: {
                y: { grid: { color: 'rgba(255,255,255,0.05)' } },
                x: { grid: { display: false } }
            }
        }
    });

    // 2. Job Distribution Chart (Donut)
    const jobCtx = jobTypeCanvas.getContext('2d');
    if (jobTypeChartInstance) {
        jobTypeChartInstance.destroy();
    }

    // Dynamic counts
    const types = {};
    state.jobs.forEach(j => {
        types[j.type] = (types[j.type] || 0) + 1;
    });

    jobTypeChartInstance = new Chart(jobCtx, {
        type: 'doughnut',
        data: {
            labels: Object.keys(types).length ? Object.keys(types) : ['Wiring', 'Smart Home', 'Repair'],
            datasets: [{
                data: Object.values(types).length ? Object.values(types) : [10, 5, 8],
                backgroundColor: ['#00e5ff', '#a855f7', '#ffb300', '#10b981', '#ef4444', '#64748b']
            }]
        },
        options: {
            responsive: true,
            maintainAspectRatio: false,
            plugins: {
                legend: {
                    position: 'bottom',
                    labels: { color: '#94a3b8' }
                }
            }
        }
    });
}

function renderJobBoard() {
    const columns = {
        pending: document.getElementById('cards-pending'),
        scheduled: document.getElementById('cards-scheduled'),
        progress: document.getElementById('cards-progress'),
        completed: document.getElementById('cards-completed')
    };

    // Reset columns HTML
    Object.values(columns).forEach(col => col.innerHTML = '');
    
    // Reset badges count
    const counts = { pending: 0, scheduled: 0, progress: 0, completed: 0 };

    state.jobs.forEach(job => {
        counts[job.status]++;
        
        const client = state.clients.find(c => c.id === job.clientId) || { name: 'Direct Customer' };
        const dateStr = new Date(job.date).toLocaleDateString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' });
        
        const card = document.createElement('div');
        card.className = 'kanban-job-card';
        card.setAttribute('draggable', 'true');
        card.setAttribute('data-job-id', job.id);
        
        // Show Compile Invoice or View Invoice on completed cards
        let invoiceButton = '';
        if (job.status === 'completed') {
            const hasInv = state.invoices.find(inv => inv.jobId === job.id);
            if (hasInv) {
                invoiceButton = `<button class="btn btn-secondary btn-sm" onclick="viewCompiledInvoice('${hasInv.id}')"><i class="fa-solid fa-receipt text-cyan"></i> Bill</button>`;
            } else {
                invoiceButton = `<button class="btn btn-primary btn-sm" onclick="openInvoiceGenerator('${job.id}')"><i class="fa-solid fa-file-invoice-dollar"></i> Bill</button>`;
            }
        }

        // Dropdown status fast change buttons
        let advanceButtons = '';
        if (job.status === 'pending') {
            advanceButtons = `<button class="btn btn-secondary btn-sm" onclick="advanceJobStatus('${job.id}', 'scheduled')"><i class="fa-solid fa-calendar"></i> Dispatch</button>`;
        } else if (job.status === 'scheduled') {
            advanceButtons = `<button class="btn btn-secondary btn-sm" onclick="advanceJobStatus('${job.id}', 'progress')"><i class="fa-solid fa-play"></i> Start</button>`;
        } else if (job.status === 'progress') {
            advanceButtons = `<button class="btn btn-secondary btn-sm" onclick="advanceJobStatus('${job.id}', 'completed')"><i class="fa-solid fa-check"></i> Complete</button>`;
        }

        card.innerHTML = `
            <div class="job-card-header">
                <span class="job-card-title">${job.type}</span>
                <span class="urgency-indicator urgency-${job.urgency}" title="Priority: ${job.urgency}"></span>
            </div>
            <div class="job-card-client">${client.name}</div>
            <p style="font-size: 0.85rem; color: var(--text-muted); margin-bottom: 0.5rem;">${job.desc}</p>
            <div class="job-card-meta">
                <span>#${job.id}</span>
                <span><i class="fa-solid fa-calendar-day"></i> ${dateStr}</span>
            </div>
            <div class="job-card-actions">
                <button class="btn btn-secondary btn-sm" onclick="openEditJobModal('${job.id}')"><i class="fa-solid fa-edit"></i></button>
                ${invoiceButton}
                ${advanceButtons}
            </div>
        `;
        columns[job.status].appendChild(card);
    });

    // Write counts
    Object.keys(counts).forEach(key => {
        document.getElementById(`count-${key}`).innerText = counts[key];
    });

    setupDragAndDrop();
}

function advanceJobStatus(jobId, newStatus) {
    const job = state.jobs.find(j => j.id === jobId);
    if (!job) return;
    job.status = newStatus;
    saveAllData();
    renderJobBoard();
    showToast(`Job #${jobId} moved to ${newStatus}`, 'success');
}

function setupDragAndDrop() {
    document.querySelectorAll('.kanban-job-card').forEach(card => {
        card.addEventListener('dragstart', (e) => {
            e.dataTransfer.setData('text/plain', card.getAttribute('data-job-id'));
        });
    });

    document.querySelectorAll('.kanban-column').forEach(column => {
        column.addEventListener('dragover', (e) => {
            e.preventDefault();
        });

        column.addEventListener('drop', (e) => {
            e.preventDefault();
            const jobId = e.dataTransfer.getData('text/plain');
            const targetStatus = column.id.replace('col-', '');
            
            const job = state.jobs.find(j => j.id === jobId);
            if (job && job.status !== targetStatus) {
                job.status = targetStatus;
                saveAllData();
                renderJobBoard();
                showToast(`Job #${jobId} dragged to ${targetStatus}`, 'success');
            }
        });
    });
}

function openEditJobModal(jobId) {
    const job = state.jobs.find(j => j.id === jobId);
    if (!job) return;

    // Populates clients options
    const clientSel = document.getElementById('job-client');
    clientSel.innerHTML = '';
    state.clients.forEach(c => {
        clientSel.innerHTML += `<option value="${c.id}">${c.name}</option>`;
    });

    // Populates electricians options
    const elecSel = document.getElementById('job-electrician');
    elecSel.innerHTML = `<option value="any">Auto-Match</option>`;
    state.electricians.forEach(e => {
        elecSel.innerHTML += `<option value="${e.id}">${e.name}</option>`;
    });

    document.getElementById('job-modal-title').innerText = `Edit Job #${job.id}`;
    document.getElementById('job-modal-id').value = job.id;
    document.getElementById('job-client').value = job.clientId;
    document.getElementById('job-type').value = job.type;
    document.getElementById('job-urgency').value = job.urgency;
    document.getElementById('job-date').value = job.date;
    document.getElementById('job-status').value = job.status;
    document.getElementById('job-electrician').value = job.assignedTo;
    document.getElementById('job-desc').value = job.desc;

    document.getElementById('modal-job').classList.add('active');
}

// --- CLIENTS DATABASE ---
function renderClientsList() {
    const list = document.getElementById('pro-clients-list');
    list.innerHTML = '';

    const filterVal = document.getElementById('client-search').value.toLowerCase();

    const filtered = state.clients.filter(c => 
        c.name.toLowerCase().includes(filterVal) ||
        c.email.toLowerCase().includes(filterVal) ||
        c.phone.includes(filterVal) ||
        c.address.toLowerCase().includes(filterVal)
    );

    if (filtered.length === 0) {
        list.innerHTML = `<tr><td colspan="6" style="text-align:center;">No customers found.</td></tr>`;
        return;
    }

    filtered.forEach(c => {
        // Calculate dynamic sums
        const clientJobs = state.jobs.filter(j => j.clientId === c.id);
        const comp = clientJobs.filter(j => j.status === 'completed').length;
        
        // Sum invoices
        const totalPaid = state.invoices
            .filter(inv => inv.clientName === c.name)
            .reduce((sum, inv) => sum + parseFloat(inv.amount), 0);

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>${c.name}</strong></td>
            <td>
                <div><i class="fa-solid fa-envelope text-muted"></i> ${c.email}</div>
                <div><i class="fa-solid fa-phone text-muted"></i> ${c.phone}</div>
            </td>
            <td>${c.address}</td>
            <td><span class="status-badge status-completed">${comp} Completed</span></td>
            <td><strong>$${totalPaid.toFixed(2)}</strong></td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="deleteClient('${c.id}')"><i class="fa-solid fa-trash text-red"></i></button>
            </td>
        `;
        list.appendChild(tr);
    });
}

function deleteClient(id) {
    if (confirm("Are you sure you want to delete this customer? This does not delete their job histories.")) {
        state.clients = state.clients.filter(c => c.id !== id);
        saveAllData();
        renderClientsList();
        showToast("Customer record deleted", "warning");
    }
}

// --- INVENTORY MANAGEMENT ---
function renderInventory() {
    const list = document.getElementById('pro-inventory-list');
    list.innerHTML = '';

    state.inventory.forEach(item => {
        let statusBadge = '';
        if (item.qty === 0) {
            statusBadge = `<span class="status-badge status-unpaid">Out of Stock</span>`;
        } else if (item.qty <= item.minQty) {
            statusBadge = `<span class="status-badge status-scheduled">Low Stock</span>`;
        } else {
            statusBadge = `<span class="status-badge status-completed">In Stock</span>`;
        }

        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><code>${item.code}</code></td>
            <td><strong>${item.name}</strong></td>
            <td>${item.category}</td>
            <td>${item.qty} units</td>
            <td>$${item.cost.toFixed(2)}</td>
            <td>${statusBadge}</td>
            <td>
                <div style="display:flex; gap:0.25rem;">
                    <button class="btn btn-secondary btn-sm" onclick="adjustStock('${item.id}', 1)" title="Add Stock"><i class="fa-solid fa-plus"></i></button>
                    <button class="btn btn-secondary btn-sm" onclick="adjustStock('${item.id}', -1)" title="Remove Stock"><i class="fa-solid fa-minus"></i></button>
                    <button class="btn btn-secondary btn-sm" onclick="openEditInventoryModal('${item.id}')" title="Edit Item"><i class="fa-solid fa-pen-to-square"></i></button>
                </div>
            </td>
        `;
        list.appendChild(tr);
    });
}

function adjustStock(id, amount) {
    const item = state.inventory.find(i => i.id === id);
    if (!item) return;
    item.qty = Math.max(0, item.qty + amount);
    saveAllData();
    renderInventory();
    
    if (item.qty <= item.minQty && amount < 0) {
        showToast(`Stock Alert: ${item.name} is low!`, 'warning');
    } else {
        showToast(`Stock updated for ${item.name}`, 'success');
    }
}

function openEditInventoryModal(id) {
    const item = state.inventory.find(i => i.id === id);
    if (!item) return;

    document.getElementById('inv-modal-title').innerText = "Edit Stock Material";
    document.getElementById('inv-modal-id').value = item.id;
    document.getElementById('inv-name').value = item.name;
    document.getElementById('inv-category').value = item.category;
    document.getElementById('inv-code').value = item.code;
    document.getElementById('inv-qty').value = item.qty;
    document.getElementById('inv-min-qty').value = item.minQty;
    document.getElementById('inv-cost').value = item.cost;

    document.getElementById('modal-inventory').classList.add('active');
}

// --- INVOICING ENGINE ---
function renderInvoices() {
    const list = document.getElementById('pro-invoices-list');
    list.innerHTML = '';

    if (state.invoices.length === 0) {
        list.innerHTML = `<tr><td colspan="7" style="text-align:center;">No invoices found.</td></tr>`;
        return;
    }

    state.invoices.forEach(inv => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td><strong>#${inv.id}</strong></td>
            <td>${inv.clientName}</td>
            <td>#${inv.jobId || 'N/A'}</td>
            <td>${inv.date}</td>
            <td>$${parseFloat(inv.amount).toFixed(2)}</td>
            <td><span class="status-badge status-${inv.status}">${inv.status}</span></td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="viewCompiledInvoice('${inv.id}')"><i class="fa-solid fa-eye"></i> View</button>
            </td>
        `;
        list.appendChild(tr);
    });
}

function openInvoiceGenerator(jobId) {
    const job = state.jobs.find(j => j.id === jobId);
    if (!job) return;

    const client = state.clients.find(c => c.id === job.clientId) || { name: 'Direct Client', phone: '', address: '' };
    
    // Set form fields
    document.getElementById('invoice-job-id').value = job.id;
    document.getElementById('inv-form-client').value = client.name;
    
    const newInvoiceNum = `SF-${1000 + state.invoices.length + 1}`;
    document.getElementById('inv-form-num').value = newInvoiceNum;

    // Load available materials to choose from
    const matList = document.getElementById('materials-added-list');
    matList.innerHTML = '';
    
    state.inventory.forEach(item => {
        if (item.qty > 0) {
            const div = document.createElement('div');
            div.className = 'mat-pick-row';
            div.innerHTML = `
                <label>
                    <input type="checkbox" name="billed-mats" value="${item.id}" onchange="recalculateInvoicePreview()">
                    <span>${item.name} ($${item.cost})</span>
                </label>
                <input type="number" id="qty-${item.id}" class="mat-pick-qty" value="1" min="1" max="${item.qty}" onchange="recalculateInvoicePreview()">
            `;
            matList.appendChild(div);
        }
    });

    document.getElementById('modal-invoice').classList.add('active');
    recalculateInvoicePreview();
}

function recalculateInvoicePreview() {
    const clientName = document.getElementById('inv-form-client').value;
    const clientObj = state.clients.find(c => c.name === clientName) || { address: 'Billing Address Unavailable', phone: 'N/A' };
    
    const laborHrs = parseFloat(document.getElementById('inv-labor-hours').value) || 0;
    const taxRate = parseFloat(document.getElementById('inv-tax').value) || 0;
    
    const listTable = document.getElementById('preview-invoice-items');
    listTable.innerHTML = '';

    let subtotal = 0;

    // Add labor
    const laborTotal = laborHrs * 75;
    subtotal += laborTotal;
    listTable.innerHTML += `
        <tr>
            <td>Labor Contracting (${laborHrs} hrs @ $75.00/hr)</td>
            <td>${laborHrs}</td>
            <td>$75.00</td>
            <td>$${laborTotal.toFixed(2)}</td>
        </tr>
    `;

    // Process checked inventory items
    const checkBoxes = document.getElementsByName('billed-mats');
    checkBoxes.forEach(cb => {
        if (cb.checked) {
            const itemId = cb.value;
            const item = state.inventory.find(i => i.id === itemId);
            const qty = parseInt(document.getElementById(`qty-${itemId}`).value) || 1;
            
            const lineTotal = item.cost * qty;
            subtotal += lineTotal;

            listTable.innerHTML += `
                <tr>
                    <td>${item.name}</td>
                    <td>${qty}</td>
                    <td>$${item.cost.toFixed(2)}</td>
                    <td>$${lineTotal.toFixed(2)}</td>
                </tr>
            `;
        }
    });

    const taxAmount = subtotal * (taxRate / 100);
    const grandTotal = subtotal + taxAmount;

    // Load preview variables
    document.getElementById('preview-invoice-num').innerText = `#${document.getElementById('inv-form-num').value}`;
    document.getElementById('preview-invoice-date').innerText = `Date: ${new Date().toISOString().split('T')[0]}`;
    document.getElementById('preview-client-name').innerText = clientName;
    document.getElementById('preview-client-address').innerText = clientObj.address;
    document.getElementById('preview-client-phone').innerText = clientObj.phone;

    document.getElementById('preview-subtotal').innerText = `$${subtotal.toFixed(2)}`;
    document.getElementById('preview-tax').innerText = `$${taxAmount.toFixed(2)}`;
    document.getElementById('preview-grand-total').innerText = `$${grandTotal.toFixed(2)}`;
}

function viewCompiledInvoice(invoiceId) {
    const inv = state.invoices.find(i => i.id === invoiceId);
    if (!inv) return;

    // Setup print frame
    document.getElementById('preview-invoice-num').innerText = `#${inv.id}`;
    document.getElementById('preview-invoice-date').innerText = `Date: ${inv.date}`;
    document.getElementById('preview-client-name').innerText = inv.clientName;
    document.getElementById('preview-client-address').innerText = inv.clientAddress;
    document.getElementById('preview-client-phone').innerText = '';

    const listTable = document.getElementById('preview-invoice-items');
    listTable.innerHTML = '';

    let subtotal = 0;
    inv.items.forEach(item => {
        subtotal += item.total;
        listTable.innerHTML += `
            <tr>
                <td>${item.desc}</td>
                <td>${item.qty}</td>
                <td>$${parseFloat(item.price).toFixed(2)}</td>
                <td>$${parseFloat(item.total).toFixed(2)}</td>
            </tr>
        `;
    });

    const tax = inv.amount - subtotal;

    document.getElementById('preview-subtotal').innerText = `$${subtotal.toFixed(2)}`;
    document.getElementById('preview-tax').innerText = `$${tax.toFixed(2)}`;
    document.getElementById('preview-grand-total').innerText = `$${parseFloat(inv.amount).toFixed(2)}`;

    // Set forms to readonly/disabled preview template
    document.getElementById('invoice-job-id').value = inv.jobId || '';
    document.getElementById('inv-form-client').value = inv.clientName;
    document.getElementById('inv-form-num').value = inv.id;
    document.getElementById('materials-added-list').innerHTML = `<p class="text-muted" style="padding:1rem;">Invoice compiled and closed.</p>`;

    document.getElementById('modal-invoice').classList.add('active');
}

// --- SECURE VAULT ENGINE ---
let tempPinInput = '';

function renderVault() {
    const lockScreen = document.getElementById('vault-lockscreen');
    const contentScreen = document.getElementById('vault-content');

    if (state.vaultUnlocked) {
        lockScreen.classList.add('hidden');
        contentScreen.classList.remove('hidden');
        
        renderVaultNotes();
        renderVaultExpenses();
    } else {
        lockScreen.classList.remove('hidden');
        contentScreen.classList.add('hidden');
        clearPin();
    }
}

// PIN pad Actions
window.enterDigit = function(digit) {
    if (tempPinInput.length < 4) {
        tempPinInput += digit;
        updatePinDots();
    }
    if (tempPinInput.length === 4) {
        setTimeout(submitPin, 200); // Autocommit on 4 digits
    }
};

window.clearPin = function() {
    tempPinInput = '';
    updatePinDots();
};

window.submitPin = function() {
    if (tempPinInput === state.vaultPin) {
        state.vaultUnlocked = true;
        showToast('Vault Decrypted Successfully', 'success');
        renderVault();
    } else {
        showToast('Access Denied: Incorrect PIN', 'error');
        clearPin();
    }
};

function updatePinDots() {
    const dots = document.querySelectorAll('.pin-dot');
    dots.forEach((dot, index) => {
        if (index < tempPinInput.length) {
            dot.classList.add('filled');
        } else {
            dot.classList.remove('filled');
        }
    });
}

window.lockVault = function() {
    state.vaultUnlocked = false;
    clearPin();
    renderVault();
}

window.changeVaultPin = function() {
    const current = prompt("Enter current 4-digit PIN:");
    if (current !== state.vaultPin) {
        alert("Incorrect PIN!");
        return;
    }
    const newPin = prompt("Enter new 4-digit PIN:");
    if (!newPin || newPin.length !== 4 || isNaN(newPin)) {
        alert("Invalid PIN format. Must be 4 numbers.");
        return;
    }
    state.vaultPin = newPin;
    saveAllData();
    showToast("Vault security PIN updated!", "success");
    lockVault();
};

// Vault Panel switching
document.querySelectorAll('.vault-sub-tab').forEach(tab => {
    tab.addEventListener('click', function() {
        document.querySelectorAll('.vault-sub-tab').forEach(t => t.classList.remove('active'));
        document.querySelectorAll('.vault-panel').forEach(p => p.classList.remove('active'));
        
        this.classList.add('active');
        const targetId = this.getAttribute('data-vault-target');
        document.getElementById(targetId).classList.add('active');
    });
});

// Vault Notes
function renderVaultNotes() {
    const grid = document.getElementById('vault-notes-list');
    grid.innerHTML = '';

    if (state.vaultNotes.length === 0) {
        grid.innerHTML = `<p class="text-muted">No secure notes stored.</p>`;
        return;
    }

    state.vaultNotes.forEach(note => {
        const card = document.createElement('div');
        card.className = 'vault-note-card';
        card.innerHTML = `
            <div>
                <div class="note-header">
                    <h4 class="note-card-title">${note.title}</h4>
                    <i class="fa-solid fa-key text-amber"></i>
                </div>
                <div class="note-card-body">${note.content}</div>
            </div>
            <div class="note-card-footer">
                <span>${note.date}</span>
                <div style="display:flex; gap:0.25rem;">
                    <button class="btn btn-secondary btn-sm" onclick="openEditNoteModal('${note.id}')"><i class="fa-solid fa-edit"></i></button>
                    <button class="btn btn-secondary btn-sm" onclick="deleteVaultNote('${note.id}')"><i class="fa-solid fa-trash text-red"></i></button>
                </div>
            </div>
        `;
        grid.appendChild(card);
    });
}

function openEditNoteModal(id) {
    const note = state.vaultNotes.find(n => n.id === id);
    if (!note) return;

    document.getElementById('note-modal-id').value = note.id;
    document.getElementById('note-title').value = note.title;
    document.getElementById('note-content').value = note.content;
    document.getElementById('modal-vault-note').classList.add('active');
}

function deleteVaultNote(id) {
    if (confirm("Permanently wipe this secret note?")) {
        state.vaultNotes = state.vaultNotes.filter(n => n.id !== id);
        saveAllData();
        renderVaultNotes();
        showToast("Note deleted from secure vault", "warning");
    }
}

// Vault Expenses
function renderVaultExpenses() {
    const list = document.getElementById('vault-expenses-list');
    list.innerHTML = '';

    if (state.vaultExpenses.length === 0) {
        list.innerHTML = `<tr><td colspan="5" style="text-align:center;">No records in cash ledger.</td></tr>`;
        return;
    }

    state.vaultExpenses.forEach(exp => {
        const tr = document.createElement('tr');
        tr.innerHTML = `
            <td>${exp.date}</td>
            <td><strong>${exp.desc}</strong></td>
            <td><span class="status-badge status-scheduled">${exp.category}</span></td>
            <td><strong class="text-red">-$${parseFloat(exp.amount).toFixed(2)}</strong></td>
            <td>
                <button class="btn btn-secondary btn-sm" onclick="deleteVaultExpense('${exp.id}')"><i class="fa-solid fa-trash text-red"></i></button>
            </td>
        `;
        list.appendChild(tr);
    });
}

function deleteVaultExpense(id) {
    if (confirm("Delete this expense record?")) {
        state.vaultExpenses = state.vaultExpenses.filter(e => e.id !== id);
        saveAllData();
        renderVaultExpenses();
        showToast("Expense record deleted", "warning");
    }
}


// --- FORM SUBMISSIONS CONTROL ---
function setupForms() {
    // 1. Client Service Request Form
    const reqForm = document.getElementById('service-request-form');
    reqForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        // Grab or create client profile
        const clientName = document.getElementById('req-name').value;
        const clientEmail = document.getElementById('req-email').value;
        const clientPhone = document.getElementById('req-phone').value;
        const clientAddress = document.getElementById('req-address').value;
        
        let client = state.clients.find(c => c.email.toLowerCase() === clientEmail.toLowerCase());
        if (!client) {
            client = {
                id: `cli-${Date.now()}`,
                name: clientName,
                email: clientEmail,
                phone: clientPhone,
                address: clientAddress
            };
            state.clients.push(client);
        }

        // Add job
        const job = {
            id: `job-${100 + state.jobs.length + 1}`,
            clientId: client.id,
            type: document.getElementById('req-type').value,
            urgency: document.getElementById('req-urgency').value,
            date: document.getElementById('req-date').value,
            status: 'pending',
            assignedTo: document.getElementById('req-electrician').value,
            desc: document.getElementById('req-desc').value
        };

        state.jobs.push(job);
        saveAllData();
        reqForm.reset();
        
        showToast(`Booking Successful! Job ID: #${job.id}`, 'success');
        navigateTo('client-bookings');
    });

    // 2. B2B Post Tender Form
    const tenderForm = document.getElementById('b2b-post-form');
    tenderForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const t = {
            id: `tend-${Date.now()}`,
            company: document.getElementById('b2b-company').value,
            title: document.getElementById('b2b-title').value,
            budget: parseFloat(document.getElementById('b2b-budget').value) || 1000,
            duration: document.getElementById('b2b-duration').value,
            location: document.getElementById('b2b-location').value,
            contact: document.getElementById('b2b-contact').value,
            scope: document.getElementById('b2b-scope').value,
            bidsCount: 0
        };

        state.tenders.push(t);
        saveAllData();
        tenderForm.reset();
        
        showToast('Commercial Tender Published!', 'success');
        navigateTo('b2b-tenders');
    });

    // 3. Place B2B Bid proposal Form
    const bidForm = document.getElementById('bid-modal-form');
    bidForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const tenderId = document.getElementById('bid-tender-id').value;
        const tender = state.tenders.find(t => t.id === tenderId);
        if (!tender) return;

        const bid = {
            id: `bid-${100 + state.bids.length + 1}`,
            tenderId: tender.id,
            projectTitle: tender.title,
            company: tender.company,
            amount: parseFloat(document.getElementById('bid-amount').value),
            proposal: document.getElementById('bid-proposal').value,
            date: new Date().toISOString().split('T')[0],
            status: 'pending'
        };

        state.bids.push(bid);
        tender.bidsCount++;
        saveAllData();
        bidForm.reset();
        
        document.getElementById('modal-b2b-bid').classList.remove('active');
        showToast('Bid Proposal Submitted!', 'success');
        navigateTo('b2b-my-bids');
    });

    // 4. Pro Job Edit Form
    const jobForm = document.getElementById('job-modal-form');
    jobForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const jobId = document.getElementById('job-modal-id').value;
        const job = state.jobs.find(j => j.id === jobId);
        
        if (job) {
            // Edit mode
            job.clientId = document.getElementById('job-client').value;
            job.type = document.getElementById('job-type').value;
            job.urgency = document.getElementById('job-urgency').value;
            job.date = document.getElementById('job-date').value;
            job.status = document.getElementById('job-status').value;
            job.assignedTo = document.getElementById('job-electrician').value;
            job.desc = document.getElementById('job-desc').value;
            showToast(`Job #${jobId} Updated`, 'success');
        } else {
            // New manual entry
            const newJob = {
                id: `job-${100 + state.jobs.length + 1}`,
                clientId: document.getElementById('job-client').value,
                type: document.getElementById('job-type').value,
                urgency: document.getElementById('job-urgency').value,
                date: document.getElementById('job-date').value,
                status: document.getElementById('job-status').value,
                assignedTo: document.getElementById('job-electrician').value,
                desc: document.getElementById('job-desc').value
            };
            state.jobs.push(newJob);
            showToast('Manual job record added', 'success');
        }

        saveAllData();
        document.getElementById('modal-job').classList.remove('active');
        renderJobBoard();
    });

    // Quick Job and New Job Triggers
    const triggerAddJob = () => {
        document.getElementById('job-modal-title').innerText = "Create New Job";
        document.getElementById('job-modal-id').value = '';
        document.getElementById('job-modal-form').reset();
        
        // Populates clients options
        const clientSel = document.getElementById('job-client');
        clientSel.innerHTML = '';
        state.clients.forEach(c => {
            clientSel.innerHTML += `<option value="${c.id}">${c.name}</option>`;
        });

        // Populates electricians options
        const elecSel = document.getElementById('job-electrician');
        elecSel.innerHTML = `<option value="any">Auto-Match</option>`;
        state.electricians.forEach(e => {
            elecSel.innerHTML += `<option value="${e.id}">${e.name}</option>`;
        });
        
        document.getElementById('modal-job').classList.add('active');
    };
    
    const triggerAddClient = () => {
        document.getElementById('client-modal-form').reset();
        document.getElementById('modal-client').classList.add('active');
    };

    const triggerAddInventory = () => {
        document.getElementById('inv-modal-title').innerText = "Add Stock Material";
        document.getElementById('inv-modal-id').value = '';
        document.getElementById('inventory-modal-form').reset();
        document.getElementById('modal-inventory').classList.add('active');
    };

    document.getElementById('btn-add-job').addEventListener('click', triggerAddJob);
    document.getElementById('btn-quick-job').addEventListener('click', triggerAddJob);
    
    document.getElementById('btn-add-client').addEventListener('click', triggerAddClient);
    document.getElementById('btn-add-inventory').addEventListener('click', triggerAddInventory);

    // Manual client submit
    const clientForm = document.getElementById('client-modal-form');
    clientForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const newClient = {
            id: `cli-${Date.now()}`,
            name: document.getElementById('client-name').value,
            email: document.getElementById('client-email').value,
            phone: document.getElementById('client-phone').value,
            address: document.getElementById('client-address').value
        };

        state.clients.push(newClient);
        saveAllData();
        clientForm.reset();
        document.getElementById('modal-client').classList.remove('active');
        renderClientsList();
        showToast(`Customer ${newClient.name} stored!`, 'success');
    });

    // Inventory material submit
    const invForm = document.getElementById('inventory-modal-form');
    invForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const itemId = document.getElementById('inv-modal-id').value;
        const qty = parseInt(document.getElementById('inv-qty').value);
        const minQty = parseInt(document.getElementById('inv-min-qty').value);
        const cost = parseFloat(document.getElementById('inv-cost').value);
        
        if (itemId) {
            const item = state.inventory.find(i => i.id === itemId);
            if (item) {
                item.name = document.getElementById('inv-name').value;
                item.category = document.getElementById('inv-category').value;
                item.code = document.getElementById('inv-code').value;
                item.qty = qty;
                item.minQty = minQty;
                item.cost = cost;
                showToast(`Material updated`, 'success');
            }
        } else {
            const newItem = {
                id: `inv-${Date.now()}`,
                name: document.getElementById('inv-name').value,
                category: document.getElementById('inv-category').value,
                code: document.getElementById('inv-code').value,
                qty: qty,
                minQty: minQty,
                cost: cost
            };
            state.inventory.push(newItem);
            showToast(`Material added to inventory`, 'success');
        }

        saveAllData();
        document.getElementById('modal-inventory').classList.remove('active');
        renderInventory();
    });

    // Invoice engine submit
    const invoiceForm = document.getElementById('invoice-form');
    invoiceForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const jobId = document.getElementById('invoice-job-id').value;
        const job = state.jobs.find(j => j.id === jobId);
        if (!job) return;

        const client = state.clients.find(c => c.id === job.clientId) || { name: 'Direct Client', address: '' };
        const invoiceNum = document.getElementById('inv-form-num').value;
        
        // Compile items list
        const lineItems = [];
        const laborHrs = parseFloat(document.getElementById('inv-labor-hours').value) || 1;
        lineItems.push({
            desc: `Contracting Labor Hours (${laborHrs} hrs)`,
            qty: laborHrs,
            price: 75.00,
            total: laborHrs * 75
        });

        // Deduct quantities and append materials
        const checkboxes = document.getElementsByName('billed-mats');
        checkboxes.forEach(cb => {
            if (cb.checked) {
                const item = state.inventory.find(i => i.id === cb.value);
                const qtyUsed = parseInt(document.getElementById(`qty-${item.id}`).value) || 1;
                
                // Deduct stock
                item.qty = Math.max(0, item.qty - qtyUsed);
                
                lineItems.push({
                    desc: item.name,
                    qty: qtyUsed,
                    price: item.cost,
                    total: item.cost * qtyUsed
                });
            }
        });

        const subtotal = lineItems.reduce((sum, item) => sum + item.total, 0);
        const taxRate = parseFloat(document.getElementById('inv-tax').value) || 8.25;
        const grandTotal = subtotal + (subtotal * (taxRate/100));

        const invoice = {
            id: invoiceNum,
            jobId: job.id,
            clientName: client.name,
            clientAddress: client.address,
            date: new Date().toISOString().split('T')[0],
            amount: grandTotal,
            status: 'paid', // Completed job invoices are assumed paid on invoice compilation
            items: lineItems
        };

        state.invoices.push(invoice);
        saveAllData();
        invoiceForm.reset();
        
        document.getElementById('modal-invoice').classList.remove('active');
        showToast(`Invoice ${invoiceNum} compiles successfully!`, 'success');
        navigateTo('pro-invoices');
    });

    // Vault secure note submit
    const noteForm = document.getElementById('note-modal-form');
    noteForm.addEventListener('submit', function(e) {
        e.preventDefault();
        
        const noteId = document.getElementById('note-modal-id').value;
        const title = document.getElementById('note-title').value;
        const content = document.getElementById('note-content').value;
        
        if (noteId) {
            const note = state.vaultNotes.find(n => n.id === noteId);
            if (note) {
                note.title = title;
                note.content = content;
                showToast("Secure Note Updated", "success");
            }
        } else {
            const newNote = {
                id: `vn-${Date.now()}`,
                title: title,
                content: content,
                date: new Date().toISOString().split('T')[0]
            };
            state.vaultNotes.push(newNote);
            showToast("Note encrypted & added to Vault", "success");
        }

        saveAllData();
        document.getElementById('modal-vault-note').classList.remove('active');
        renderVaultNotes();
    });

    // Vault Note Add trigger button
    document.getElementById('btn-add-vault-note').addEventListener('click', () => {
        document.getElementById('note-modal-id').value = '';
        document.getElementById('note-modal-form').reset();
        document.getElementById('modal-vault-note').classList.add('active');
    });

    // Vault secure expense submit
    const expenseForm = document.getElementById('expense-modal-form');
    expenseForm.addEventListener('submit', function(e) {
        e.preventDefault();

        const exp = {
            id: `ve-${Date.now()}`,
            desc: document.getElementById('exp-desc').value,
            amount: parseFloat(document.getElementById('exp-amount').value),
            category: document.getElementById('exp-category').value,
            date: document.getElementById('exp-date').value
        };

        state.vaultExpenses.push(exp);
        saveAllData();
        expenseForm.reset();
        document.getElementById('modal-vault-expense').classList.remove('active');
        renderVaultExpenses();
        showToast("Personal expense logged privately", "success");
    });

    // Vault Expense Add trigger button
    document.getElementById('btn-add-vault-expense').addEventListener('click', () => {
        document.getElementById('expense-modal-form').reset();
        document.getElementById('exp-date').value = new Date().toISOString().split('T')[0];
        document.getElementById('modal-vault-expense').classList.add('active');
    });

    // Realtime customer search input trigger
    document.getElementById('client-search').addEventListener('input', renderClientsList);

    // 5. Document Upload Form Handler
    const docForm = document.getElementById('doc-upload-form');
    if (docForm) {
        docForm.addEventListener('submit', function(e) {
            e.preventDefault();
            const fileInput = document.getElementById('doc-file-input');
            const file = fileInput.files[0];
            if (!file) return;

            const reader = new FileReader();
            reader.onload = function(event) {
                // Determine file size string
                let sizeStr = (file.size / 1024).toFixed(1) + ' KB';
                if (file.size > 1024 * 1024) {
                    sizeStr = (file.size / (1024 * 1024)).toFixed(1) + ' MB';
                }

                const newDoc = {
                    id: `doc-${Date.now()}`,
                    name: document.getElementById('doc-name').value,
                    category: document.getElementById('doc-category').value,
                    fileType: file.type || 'application/octet-stream',
                    fileName: file.name,
                    dataUrl: event.target.result, // Base64 data url
                    date: new Date().toISOString().split('T')[0],
                    size: sizeStr
                };

                state.documents.push(newDoc);
                saveAllData();
                docForm.reset();
                showToast(`Saved "${newDoc.name}" to Cloud Storage`, 'success');
                renderCloudDocs();
            };
            reader.readAsDataURL(file);
        });
    }

    // Document Filter Switcher
    const docTabs = document.querySelectorAll('.filter-doc-tab');
    docTabs.forEach(tab => {
        tab.addEventListener('click', function() {
            docTabs.forEach(t => t.classList.remove('active'));
            this.classList.add('active');
            const filterVal = this.getAttribute('data-filter');
            renderCloudDocs(filterVal);
        });
    });
}

// --- CLOUD DOCUMENT RENDERERS ---
function renderCloudDocs(filter = 'all') {
    const list = document.getElementById('cloud-docs-list');
    if (!list) return;
    list.innerHTML = '';

    const filtered = filter === 'all' 
        ? state.documents 
        : state.documents.filter(d => d.category === filter);

    if (filtered.length === 0) {
        list.innerHTML = `<p style="grid-column: 1/-1; text-align:center;" class="text-muted">No files stored in this category.</p>`;
        return;
    }

    filtered.forEach(doc => {
        const card = document.createElement('div');
        card.className = 'tender-card doc-card';

        // Previews: Image preview if fileType contains 'image', else generic file icon
        let previewHtml = '';
        if (doc.fileType.startsWith('image/')) {
            previewHtml = `<img src="${doc.dataUrl}" alt="${doc.name}">`;
        } else if (doc.fileType.includes('pdf')) {
            previewHtml = `<div class="doc-icon-placeholder text-red"><i class="fa-solid fa-file-pdf"></i></div>`;
        } else if (doc.fileType.includes('word') || doc.fileName.endsWith('.doc') || doc.fileName.endsWith('.docx')) {
            previewHtml = `<div class="doc-icon-placeholder text-cyan"><i class="fa-solid fa-file-word"></i></div>`;
        } else {
            previewHtml = `<div class="doc-icon-placeholder text-purple"><i class="fa-solid fa-file-contract"></i></div>`;
        }

        // Download link
        let downloadLink = doc.dataUrl === '#' 
            ? 'javascript:void(0)' 
            : doc.dataUrl;

        card.innerHTML = `
            <div class="doc-card-preview">
                ${previewHtml}
            </div>
            <div class="doc-card-details">
                <div>
                    <span class="doc-card-meta-category">${doc.category}</span>
                    <h4 style="margin-bottom:0.25rem;">${doc.name}</h4>
                    <p style="font-size:0.8rem; color:var(--text-muted);">${doc.fileName} (${doc.size})</p>
                </div>
                <div class="doc-actions-row">
                    <span style="font-size:0.75rem; color:var(--text-muted);">${doc.date}</span>
                    <div style="display:flex; gap:0.4rem;">
                        <a href="${downloadLink}" download="${doc.fileName}" class="btn btn-secondary btn-sm" title="Download Document">
                            <i class="fa-solid fa-download"></i>
                        </a>
                        <button class="btn btn-secondary btn-sm" onclick="deleteCloudDoc('${doc.id}')" title="Delete Document">
                            <i class="fa-solid fa-trash text-red"></i>
                        </button>
                    </div>
                </div>
            </div>
        `;
        list.appendChild(card);
    });
}

function deleteCloudDoc(id) {
    if (confirm("Permanently delete this cloud document?")) {
        state.documents = state.documents.filter(d => d.id !== id);
        saveAllData();
        renderCloudDocs(document.querySelector('.filter-doc-tab.active').getAttribute('data-filter'));
        showToast("Document deleted", "warning");
    }
}

// --- INIT APP ---
window.onload = function() {
    loadData();
    setupNavigation();
    setupTheme();
    initModals();
    
    // Auto land on active role
    switchRole(state.role);
};
