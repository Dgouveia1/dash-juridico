/**
 * Dashboard View
 */

import { store } from '../state.js';
import { formatCurrency } from '../utils.js';

export const renderDashboard = () => {
    const state = store.getState();
    const { stats, lawsuits } = state;

    // Calculate some derived stats
    const activeLawsuits = lawsuits.filter(l => l.status === 'active').length;
    const pausedLawsuits = lawsuits.filter(l => l.status === 'paused').length;

    // Get recent activities (flatten steps from all lawsuits)
    const allSteps = lawsuits.flatMap(l => l.response_data.steps.map(s => ({
        ...s,
        lawsuit_code: l.response_data.code,
        lawsuit_id: l.tracking_id
    })));

    // Sort by date desc and take top 5
    const recentActivities = allSteps
        .sort((a, b) => new Date(b.step_date) - new Date(a.step_date))
        .slice(0, 5);

    const html = `
        <div class="h2" style="margin-bottom: var(--spacing-lg);">Visão Geral</div>
        
        <!-- Stats Grid -->
        <div class="dashboard-grid">
            <div class="card stats-card">
                <div class="stats-info">
                    <h3>Processos Monitorados</h3>
                    <div class="stats-value">${stats.total_monitored}</div>
                    <div class="stats-trend positive">
                        <i class="ph ph-trend-up"></i>
                        <span>+12% este mês</span>
                    </div>
                </div>
                <div class="stats-icon blue">
                    <i class="ph ph-gavel"></i>
                </div>
            </div>

            <div class="card stats-card">
                <div class="stats-info">
                    <h3>Novas Movimentações</h3>
                    <div class="stats-value">${stats.new_movements_24h}</div>
                    <div class="stats-trend neutral">
                        <i class="ph ph-minus"></i>
                        <span>Últimas 24h</span>
                    </div>
                </div>
                <div class="stats-icon orange">
                    <i class="ph ph-lightning"></i>
                </div>
            </div>

            <div class="card stats-card">
                <div class="stats-info">
                    <h3>Publicações</h3>
                    <div class="stats-value">${stats.publications_24h}</div>
                    <div class="stats-trend positive">
                        <i class="ph ph-trend-up"></i>
                        <span>+5% vs ontem</span>
                    </div>
                </div>
                <div class="stats-icon purple">
                    <i class="ph ph-newspaper"></i>
                </div>
            </div>

            <div class="card stats-card">
                <div class="stats-info">
                    <h3>Prazos Próximos</h3>
                    <div class="stats-value">${stats.deadlines_upcoming}</div>
                    <div class="stats-trend negative">
                        <i class="ph ph-warning"></i>
                        <span>Atenção requerida</span>
                    </div>
                </div>
                <div class="stats-icon green">
                    <i class="ph ph-calendar-check"></i>
                </div>
            </div>
        </div>

        <div class="dashboard-main">
            <!-- Recent Activity -->
            <div class="card">
                <div class="flex justify-between items-center" style="margin-bottom: var(--spacing-lg);">
                    <div class="h3">Últimas Movimentações</div>
                    <button class="btn-secondary text-sm" onclick="window.navigateTo('processes')">Ver todos</button>
                </div>
                
                <div class="timeline">
                    ${recentActivities.map(step => `
                        <div class="timeline-item">
                            <div class="timeline-dot"></div>
                            <div class="timeline-date">${new Date(step.step_date).toLocaleDateString('pt-BR')}</div>
                            <div class="timeline-content">
                                <div class="timeline-title">${step.content}</div>
                                <div class="timeline-desc">
                                    Processo: <span class="text-primary font-medium">${step.lawsuit_code}</span>
                                </div>
                            </div>
                        </div>
                    `).join('')}
                </div>
            </div>

            <!-- Quick Actions / Mini Widgets -->
            <div class="flex" style="flex-direction: column; gap: var(--spacing-lg);">
                <div class="card">
                    <div class="h3" style="margin-bottom: var(--spacing-md);">Status dos Processos</div>
                    <div style="display: flex; flex-direction: column; gap: var(--spacing-md);">
                        <div class="flex justify-between items-center">
                            <span class="text-secondary">Ativos</span>
                            <span class="status-badge active">${activeLawsuits}</span>
                        </div>
                        <div class="flex justify-between items-center">
                            <span class="text-secondary">Pausados</span>
                            <span class="status-badge pending">${pausedLawsuits}</span>
                        </div>
                        <div class="flex justify-between items-center">
                            <span class="text-secondary">Arquivados</span>
                            <span class="status-badge archived">0</span>
                        </div>
                    </div>
                </div>

                <div class="card" style="background: linear-gradient(135deg, var(--primary-color), #60a5fa); color: white; border: none;">
                    <div class="h3" style="margin-bottom: var(--spacing-sm);">Precisa de ajuda?</div>
                    <p class="text-sm" style="opacity: 0.9; margin-bottom: var(--spacing-md);">
                        Nossa equipe de suporte especializado está disponível para auxiliar.
                    </p>
                    <button style="background: white; color: var(--primary-color); padding: 0.5rem 1rem; border-radius: var(--radius-md); font-weight: 600;">
                        Falar com Suporte
                    </button>
                </div>
            </div>
        </div>
    `;

    return html;
};
