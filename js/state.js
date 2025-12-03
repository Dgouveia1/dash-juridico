/**
 * State Management
 * Simple store pattern for managing app state
 */

import { generateMockLawsuits, MOCK_USER, MOCK_STATS } from './mock-data.js';

class Store {
    constructor() {
        this.state = {
            user: MOCK_USER,
            stats: MOCK_STATS,
            lawsuits: [],
            currentView: 'dashboard',
            selectedProcessId: null,
            isLoading: false,
            searchQuery: ''
        };

        this.listeners = [];

        // Initialize with mock data
        this.loadInitialData();
    }

    loadInitialData() {
        // Simulate API delay
        this.state.lawsuits = generateMockLawsuits(25);
    }

    getState() {
        return this.state;
    }

    subscribe(listener) {
        this.listeners.push(listener);
        return () => {
            this.listeners = this.listeners.filter(l => l !== listener);
        };
    }

    notify() {
        this.listeners.forEach(listener => listener(this.state));
    }

    // Actions
    setLoading(loading) {
        this.state.isLoading = loading;
        this.notify();
    }

    setCurrentView(view) {
        this.state.currentView = view;
        if (view !== 'processes') {
            this.state.selectedProcessId = null;
        }
        this.notify();
    }

    setSelectedProcess(id) {
        this.state.selectedProcessId = id;
        this.notify();
    }

    setSearchQuery(query) {
        this.state.searchQuery = query;
        this.notify();
    }

    addLawsuit(lawsuitData) {
        this.state.lawsuits.unshift(lawsuitData);
        this.state.stats.total_monitored++;
        this.notify();
    }

    deleteLawsuit(trackingId) {
        this.state.lawsuits = this.state.lawsuits.filter(l => l.tracking_id !== trackingId);
        this.state.stats.total_monitored--;
        this.notify();
    }

    getLawsuitById(trackingId) {
        return this.state.lawsuits.find(l => l.tracking_id === trackingId);
    }
}

export const store = new Store();
