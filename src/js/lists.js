import { showLoading, hideLoading, showToast, formatDate, escapeHtml } from './utils.js';

export class ListManager {
    constructor(apiClient) {
        this.api = apiClient;
        this.currentListId = null;
        this.lists = [];
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // New list button
        document.getElementById('new-list-btn').addEventListener('click', () => {
            this.showNewListModal();
        });

        // New list form
        document.getElementById('new-list-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.createList();
        });

        // Modal close events
        document.querySelectorAll('.modal-close, .modal-cancel').forEach(button => {
            button.addEventListener('click', (e) => {
                this.closeModal(e.target.closest('.modal'));
            });
        });

        // Click outside modal to close
        document.querySelectorAll('.modal').forEach(modal => {
            modal.addEventListener('click', (e) => {
                if (e.target === modal) {
                    this.closeModal(modal);
                }
            });
        });

        // Delete list button
        document.getElementById('delete-list-btn').addEventListener('click', () => {
            this.deleteCurrentList();
        });
    }

    async loadLists() {
        try {
            showLoading();
            const response = await this.api.getLists();
            this.lists = response.data || [];
            this.renderLists();

            if (this.lists.length === 0) {
                this.showWelcomeView();
            }
        } catch (error) {
            showToast('Failed to load lists: ' + error.message, 'error');
        } finally {
            hideLoading();
        }
    }

    renderLists() {
        const container = document.getElementById('lists-container');

        if (this.lists.length === 0) {
            container.innerHTML = '<p class="text-muted">No lists yet. Create your first list!</p>';
            return;
        }

        container.innerHTML = this.lists.map(list => `
            <div class="list-item ${list.id === this.currentListId ? 'active' : ''}"
                 data-list-id="${list.id}">
                <div class="list-name">${escapeHtml(list.name)}</div>
                ${list.description ? `<div class="list-description">${escapeHtml(list.description)}</div>` : ''}
                <div class="list-meta">Created: ${formatDate(list.created_at)}</div>
            </div>
        `).join('');

        // Add click event listeners to list items
        container.querySelectorAll('.list-item').forEach(item => {
            item.addEventListener('click', () => {
                const listId = parseInt(item.dataset.listId);
                this.selectList(listId);
            });
        });
    }

    async selectList(listId) {
        try {
            showLoading();
            this.currentListId = listId;

            // Update active state in sidebar
            document.querySelectorAll('.list-item').forEach(item => {
                item.classList.toggle('active', parseInt(item.dataset.listId) === listId);
            });

            // Load list details
            const response = await this.api.getList(listId);
            const list = response.data;

            this.showListView(list);

            // Trigger custom event for other components
            document.dispatchEvent(new CustomEvent('listSelected', {
                detail: { list }
            }));

        } catch (error) {
            showToast('Failed to load list: ' + error.message, 'error');
        } finally {
            hideLoading();
        }
    }

    showListView(list) {
        // Hide welcome view and show list view
        document.getElementById('welcome-view').classList.add('hidden');
        document.getElementById('list-view').classList.remove('hidden');

        // Update list title
        document.getElementById('list-title').textContent = list.name;
    }

    showWelcomeView() {
        document.getElementById('list-view').classList.add('hidden');
        document.getElementById('welcome-view').classList.remove('hidden');
        this.currentListId = null;

        // Update sidebar selection
        document.querySelectorAll('.list-item').forEach(item => {
            item.classList.remove('active');
        });
    }

    showNewListModal() {
        const modal = document.getElementById('new-list-modal');
        modal.classList.remove('hidden');

        // Clear form
        document.getElementById('new-list-form').reset();

        // Focus on name input
        document.getElementById('list-name').focus();
    }

    closeModal(modal) {
        modal.classList.add('hidden');
    }

    async createList() {
        const form = document.getElementById('new-list-form');
        const formData = new FormData(form);

        const listData = {
            name: formData.get('name').trim(),
            description: formData.get('description').trim()
        };

        if (!listData.name) {
            showToast('List name is required', 'error');
            return;
        }

        try {
            showLoading();
            const response = await this.api.createList(listData);
            const newList = response.data;

            // Add to lists array
            this.lists.unshift(newList);

            // Re-render lists
            this.renderLists();

            // Close modal
            this.closeModal(document.getElementById('new-list-modal'));

            // Select the new list
            this.selectList(newList.id);

            showToast('List created successfully!', 'success');

        } catch (error) {
            showToast('Failed to create list: ' + error.message, 'error');
        } finally {
            hideLoading();
        }
    }

    async deleteCurrentList() {
        if (!this.currentListId) return;

        const list = this.lists.find(l => l.id === this.currentListId);
        if (!list) return;

        if (!confirm(`Are you sure you want to delete "${list.name}"? This will also delete all items in the list.`)) {
            return;
        }

        try {
            showLoading();
            await this.api.deleteList(this.currentListId);

            // Remove from lists array
            this.lists = this.lists.filter(l => l.id !== this.currentListId);

            // Re-render lists
            this.renderLists();

            // Show welcome view
            this.showWelcomeView();

            showToast('List deleted successfully!', 'success');

        } catch (error) {
            showToast('Failed to delete list: ' + error.message, 'error');
        } finally {
            hideLoading();
        }
    }

    getCurrentListId() {
        return this.currentListId;
    }

    getCurrentList() {
        return this.lists.find(l => l.id === this.currentListId);
    }
}