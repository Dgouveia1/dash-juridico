/**
 * Processes View
 * Handles Kanban Board and Detail Modal
 */

import { store } from '../state.js';
import { formatCNJ, formatDate, truncateString } from '../utils.js';

const PHASES = ['Inicial', 'Citação', 'Instrução', 'Sentença', 'Recurso', 'Baixa/Arquivado'];

// Render the Kanban Board
const renderKanban = (lawsuits) => {
    if (lawsuits.length === 0) {
        return `
            <div class="card" style="text-align: center; padding: var(--spacing-xl);">
                <div style="font-size: 3rem; color: var(--text-muted); margin-bottom: var(--spacing-md);">
                    <i class="ph ph-magnifying-glass"></i>
                </div>
                <div class="h3">Nenhum processo encontrado</div>
                <p class="text-secondary">Tente ajustar seus filtros ou adicione um novo processo.</p>
            </div>
        `;
    }

    const columns = PHASES.map(phase => {
        const items = lawsuits.filter(l => l.response_data.phase === phase);
        return { phase, items };
    });

    return `
        <div class="kanban-board">
            ${columns.map(col => `
                <div class="kanban-column">
                    <div class="kanban-header">
                        <span>${col.phase}</span>
                        <span class="kanban-count">${col.items.length}</span>
                    </div>
                    <div class="kanban-body">
                        ${col.items.length > 0 ? col.items.map(lawsuit => {
        const activeParty = lawsuit.response_data.parties.find(p => p.side === 'Active')?.name || '-';
        const lastStep = lawsuit.response_data.last_step;

        return `
                                <div class="kanban-card" onclick="window.openProcessDetails('${lawsuit.tracking_id}')">
                                    <div class="kanban-card-header">
                                        <span class="status-badge ${lawsuit.status === 'active' ? 'active' : 'pending'}" style="padding: 2px 6px; font-size: 0.65rem;">
                                            ${lawsuit.status === 'active' ? 'Ativo' : 'Pausado'}
                                        </span>
                                        <span class="text-xs text-secondary">${lawsuit.response_data.tribunal_acronym}</span>
                                    </div>
                                    <div class="kanban-card-title">${lawsuit.response_data.code}</div>
                                    <div class="kanban-card-subtitle">${truncateString(activeParty, 20)}</div>
                                    
                                    <div class="kanban-card-footer">
                                        <span>${lastStep ? formatDate(lastStep.step_date).split(' ')[0] : '-'}</span>
                                        <i class="ph ph-caret-right"></i>
                                    </div>
                                </div>
                            `;
    }).join('') : `
                            <div class="kanban-empty-state">
                                <i class="ph ph-tray kanban-empty-icon"></i>
                                <span class="kanban-empty-text">Sem processos</span>
                            </div>
                        `}
                    </div>
                </div>
            `).join('')}
        </div>
    `;
};
export const renderDetailContent = (lawsuit) => {
    const data = lawsuit.response_data;
    const activeParty = data.parties.find(p => p.side === 'Active');
    const passiveParty = data.parties.find(p => p.side === 'Passive');

    return `
        < div class= "process-header" style = "margin-bottom: var(--spacing-md); padding: var(--spacing-md);" >
        <div style="flex: 1;">
            <div class="flex items-center gap-md" style="margin-bottom: var(--spacing-sm);">
                <div class="h2 text-primary" style="font-size: 1.25rem;">${data.code}</div>
                <span class="status-badge ${lawsuit.status === 'active' ? 'active' : 'pending'}">
                    ${lawsuit.status === 'active' ? 'Monitorando' : 'Pausado'}
                </span>
            </div>
            <div class="process-meta" style="grid-template-columns: repeat(3, 1fr); gap: var(--spacing-sm);">
                <div class="meta-item">
                    <span class="meta-label">Fase</span>
                    <span class="meta-value">${data.phase || 'Inicial'}</span>
                </div>
                <div class="meta-item">
                    <span class="meta-label">Tribunal</span>
                    <span class="meta-value">${data.tribunal_acronym}</span>
                </div>
                <div class="meta-item">
                    <span class="meta-label">Valor</span>
                    <span class="meta-value">${new Intl.NumberFormat('pt-BR', { style: 'currency', currency: 'BRL' }).format(data.amount)}</span>
                </div>
            </div>
        </div>
        </div >

    <div class="process-content" style="grid-template-columns: 1.5fr 1fr; gap: var(--spacing-md);">
        <!-- Left Column: Timeline -->
        <div class="card" style="max-height: 400px; overflow-y: auto;">
            <div class="h3" style="margin-bottom: var(--spacing-md);">Movimentações</div>
            <div class="timeline" style="padding-left: var(--spacing-lg);">
                ${data.steps.map(step => `
                        <div class="timeline-item" style="margin-bottom: var(--spacing-lg);">
                            <div class="timeline-dot"></div>
                            <div class="timeline-date">${formatDate(step.step_date)}</div>
                            <div class="timeline-content" style="padding: var(--spacing-sm);">
                                <div class="timeline-title" style="font-size: 0.875rem;">${step.content}</div>
                            </div>
                        </div>
                    `).join('')}
            </div>
        </div>

        <!-- Right Column: Details -->
        <div class="flex" style="flex-direction: column; gap: var(--spacing-md);">
            <!-- Parties -->
            <div class="card">
                <div class="h3" style="margin-bottom: var(--spacing-sm);">Partes</div>

                <div style="margin-bottom: var(--spacing-sm);">
                    <div class="text-xs text-secondary uppercase font-bold mb-1">Polo Ativo</div>
                    <div class="font-medium text-sm">${activeParty?.name || '-'}</div>
                </div>

                <div>
                    <div class="text-xs text-secondary uppercase font-bold mb-1">Polo Passivo</div>
                    <div class="font-medium text-sm">${passiveParty?.name || '-'}</div>
                </div>
            </div>

            <!-- Attachments (Mock) -->
            <div class="card">
                <div class="h3" style="margin-bottom: var(--spacing-sm);">Anexos</div>
                <div class="flex" style="flex-direction: column; gap: var(--spacing-xs);">
                    <div class="flex items-center gap-sm p-2 rounded hover:bg-gray-50 cursor-pointer border border-gray-100">
                        <i class="ph ph-file-pdf text-danger"></i>
                        <div style="flex: 1;">
                            <div class="text-sm font-medium">Petição.pdf</div>
                        </div>
                        <i class="ph ph-download text-primary"></i>
                    </div>
                </div>
            </div>
        </div>
    </div>
`;
};

// Main Render Function
export const renderProcesses = () => {
    const state = store.getState();
    const { lawsuits, searchQuery } = state;

    // Filter lawsuits
    const filteredLawsuits = lawsuits.filter(l => {
        const searchLower = searchQuery.toLowerCase();
        return (
            l.response_data.code.includes(searchLower) ||
            l.response_data.parties.some(p => p.name.toLowerCase().includes(searchLower))
        );
    });

    // Render Kanban View
    return `
    < div class="filters-bar" >
            <div class="filter-group" style="flex: 1;">
                <div class="header-search" style="width: 100%; max-width: 400px;">
                    <i class="ph ph-magnifying-glass"></i>
                    <input type="text" placeholder="Buscar por CNJ ou nome..." 
                           value="${searchQuery}"
                           oninput="store.setSearchQuery(this.value)">
                </div>
            </div>
            <div class="filter-group">
                <button class="btn-secondary">
                    <i class="ph ph-funnel"></i> Filtros
                </button>
            </div>
        </div >

    ${renderKanban(filteredLawsuits)}
`;
};
