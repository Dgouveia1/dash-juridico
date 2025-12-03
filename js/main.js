/**
 * Main Application Entry Point
 */

import { store } from './state.js';
import { renderDashboard } from './views/dashboard.js';
import { renderProcesses } from './views/processes.js';

// DOM Elements
const viewContainer = document.getElementById('view-container');
const navItems = document.querySelectorAll('.nav-item');

// Router Logic
const routes = {
    'dashboard': renderDashboard,
    'processes': renderProcesses,
    'monitor': () => '<div class="card"><div class="h2">Monitoramento</div><p class="text-secondary">Funcionalidade em desenvolvimento.</p></div>',
    'documents': () => '<div class="card"><div class="h2">Documentos</div><p class="text-secondary">Funcionalidade em desenvolvimento.</p></div>',
    'team': () => '<div class="card"><div class="h2">Equipe</div><p class="text-secondary">Funcionalidade em desenvolvimento.</p></div>',
    'settings': () => '<div class="card"><div class="h2">Configurações</div><p class="text-secondary">Funcionalidade em desenvolvimento.</p></div>'
};

const updateActiveNavItem = (viewName) => {
    navItems.forEach(item => {
        if (item.dataset.view === viewName) {
            item.classList.add('active');
        } else {
            item.classList.remove('active');
        }
    });
};

const navigateTo = (viewName) => {
    store.setCurrentView(viewName);
    updateActiveNavItem(viewName);

    const renderer = routes[viewName];
    if (renderer) {
        // Check if renderer returns a string or modifies DOM directly
        const content = renderer();
        if (typeof content === 'string') {
            viewContainer.innerHTML = content;
        }
    }
};

// Event Listeners
document.addEventListener('DOMContentLoaded', () => {
    // Handle Navigation Clicks
    navItems.forEach(item => {
        item.addEventListener('click', (e) => {
            e.preventDefault();
            const view = item.dataset.view;
            navigateTo(view);
        });
    });

    // Initial Load
    navigateTo('dashboard');

    // Modal Logic
    const modal = document.getElementById('modal-add-process');
    const btnNewProcess = document.getElementById('btn-new-process');
    const btnCloseModal = document.getElementById('btn-close-modal');
    const btnCancelModal = document.getElementById('btn-cancel-modal');
    const btnSaveProcess = document.getElementById('btn-save-process');
    const formAddProcess = document.getElementById('form-add-process');

    const openModal = () => {
        modal.classList.add('open');
    };

    const closeModal = () => {
        modal.classList.remove('open');
        formAddProcess.reset();
    };

    btnNewProcess.addEventListener('click', openModal);
    btnCloseModal.addEventListener('click', closeModal);
    btnCancelModal.addEventListener('click', closeModal);

    modal.addEventListener('click', (e) => {
        if (e.target === modal) closeModal();
    });

    btnSaveProcess.addEventListener('click', () => {
        const formData = new FormData(formAddProcess);
        const searchKey = document.querySelector('input[name="search_key"]').value;

        if (!searchKey) {
            alert('Por favor, informe o número do processo.');
            return;
        }

        // Create mock new process
        const newProcess = {
            tracking_id: Math.random().toString(36).substr(2, 12),
            status: 'active',
            search: {
                search_key: searchKey,
                search_type: document.querySelector('select[name="search_type"]').value
            },
            response_data: {
                code: searchKey,
                instance: 1,
                tribunal_acronym: 'TJ-NOVO',
                county: 'VARA CÍVEL',
                state: 'XX',
                distribution_date: new Date().toISOString(),
                last_step: {
                    step_date: new Date().toISOString(),
                    content: 'Monitoramento Iniciado',
                    step_id: 'init'
                },
                steps: [
                    {
                        step_date: new Date().toISOString(),
                        content: 'Monitoramento Iniciado',
                        step_id: 'init'
                    }
                ],
                parties: [
                    { side: 'Active', name: 'Novo Cliente', person_type: 'AUTOR' },
                    { side: 'Passive', name: 'Parte Contrária', person_type: 'RÉU' }
                ],
                amount: 0,
                subjects: []
            },
            created_at: new Date().toISOString(),
            updated_at: new Date().toISOString()
        };

        store.addLawsuit(newProcess);
        closeModal();

        // Navigate to processes view to see the new item
        navigateTo('processes');
    });

    // Process Details Modal Logic
    const detailsModal = document.getElementById('modal-process-details');
    const btnCloseDetails = document.getElementById('btn-close-details');
    const detailsContent = document.getElementById('process-details-content');

    const closeDetailsModal = () => {
        detailsModal.classList.remove('open');
        store.setSelectedProcess(null);
    };

    btnCloseDetails.addEventListener('click', closeDetailsModal);
    detailsModal.addEventListener('click', (e) => {
        if (e.target === detailsModal) closeDetailsModal();
    });

    // Global handler to open details
    window.openProcessDetails = (id) => {
        store.setSelectedProcess(id);
        const lawsuit = store.getLawsuitById(id);
        if (lawsuit) {
            // Import dynamically to avoid circular dependencies if possible, 
            // or just rely on the module being loaded. 
            // Since we are in main.js, we can import renderDetailContent from processes.js
            import('./views/processes.js').then(module => {
                detailsContent.innerHTML = module.renderDetailContent(lawsuit);
                detailsModal.classList.add('open');
            });
        }
    };
});

// Subscribe to state changes if needed
store.subscribe((state) => {
    // console.log('State updated:', state);
});

// Expose navigateTo for other modules
window.navigateTo = navigateTo;
