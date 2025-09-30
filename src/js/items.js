import { showLoading, hideLoading, showToast, escapeHtml } from './utils.js';
import Sortable from 'sortablejs';

export class ItemManager {
    constructor(apiClient) {
        this.api = apiClient;
        this.currentListId = null;
        this.items = [];
        this.sortable = null;
        this.initializeEventListeners();
    }

    initializeEventListeners() {
        // Add item button
        document.getElementById('add-item-btn').addEventListener('click', () => {
            this.showNewItemModal();
        });

        // New item form
        document.getElementById('new-item-form').addEventListener('submit', (e) => {
            e.preventDefault();
            this.addItem();
        });

        // Listen for list selection events
        document.addEventListener('listSelected', (e) => {
            this.loadItems(e.detail.list);
        });

        // Modal close events for item modal
        const itemModal = document.getElementById('new-item-modal');
        itemModal.querySelectorAll('.modal-close, .modal-cancel').forEach(button => {
            button.addEventListener('click', () => {
                this.closeModal(itemModal);
            });
        });

        // Click outside modal to close
        itemModal.addEventListener('click', (e) => {
            if (e.target === itemModal) {
                this.closeModal(itemModal);
            }
        });
    }

    async loadItems(list) {
        this.currentListId = list.id;
        this.items = list.items || [];
        this.renderItems();
        this.initializeSortable();
    }

    renderItems() {
        const container = document.getElementById('items-container');

        if (this.items.length === 0) {
            container.innerHTML = '<li class="no-items">No items in this list yet. Add your first item!</li>';
            return;
        }

        container.innerHTML = this.items.map(item => `
            <li class="item" data-item-id="${item.id}">
                <span class="drag-handle">⋮⋮</span>
                <div class="item-content">${escapeHtml(item.content)}</div>
                <div class="item-actions">
                    <button class="btn btn-danger btn-sm delete-item" data-item-id="${item.id}">
                        Delete
                    </button>
                </div>
            </li>
        `).join('');

        // Add event listeners for delete buttons
        container.querySelectorAll('.delete-item').forEach(button => {
            button.addEventListener('click', (e) => {
                e.stopPropagation();
                const itemId = parseInt(button.dataset.itemId);
                this.deleteItem(itemId);
            });
        });
    }

    initializeSortable() {
        const container = document.getElementById('items-container');

        // Destroy existing sortable instance
        if (this.sortable) {
            this.sortable.destroy();
        }

        // Only initialize if we have items
        if (this.items.length === 0) return;

        this.sortable = Sortable.create(container, {
            handle: '.drag-handle',
            animation: 150,
            ghostClass: 'sortable-ghost',
            onEnd: (evt) => {
                this.handleReorder(evt);
            }
        });
    }

    async handleReorder(evt) {
        const { oldIndex, newIndex } = evt;

        if (oldIndex === newIndex) return;

        // Update local items array
        const movedItem = this.items.splice(oldIndex, 1)[0];
        this.items.splice(newIndex, 0, movedItem);

        // Create item orders array for API
        const itemOrders = this.items.map((item, index) => ({
            id: item.id,
            position: index + 1
        }));

        try {
            showLoading();
            const response = await this.api.reorderItems(this.currentListId, itemOrders);

            // Update items with new positions from API
            this.items = response.data || this.items;

            showToast('Items reordered successfully!', 'success');

        } catch (error) {
            showToast('Failed to reorder items: ' + error.message, 'error');

            // Revert the local change
            const revertedItem = this.items.splice(newIndex, 1)[0];
            this.items.splice(oldIndex, 0, revertedItem);
            this.renderItems();
            this.initializeSortable();
        } finally {
            hideLoading();
        }
    }

    showNewItemModal() {
        if (!this.currentListId) {
            showToast('Please select a list first', 'warning');
            return;
        }

        const modal = document.getElementById('new-item-modal');
        modal.classList.remove('hidden');

        // Clear form
        document.getElementById('new-item-form').reset();

        // Focus on content input
        document.getElementById('item-content').focus();
    }

    closeModal(modal) {
        modal.classList.add('hidden');
    }

    async addItem() {
        if (!this.currentListId) {
            showToast('Please select a list first', 'warning');
            return;
        }

        const form = document.getElementById('new-item-form');
        const formData = new FormData(form);

        const itemData = {
            content: formData.get('content').trim()
        };

        if (!itemData.content) {
            showToast('Item content is required', 'error');
            return;
        }

        try {
            showLoading();
            const response = await this.api.addItem(this.currentListId, itemData);
            const newItem = response.data;

            // Add to items array
            this.items.push(newItem);

            // Re-render items
            this.renderItems();
            this.initializeSortable();

            // Close modal
            this.closeModal(document.getElementById('new-item-modal'));

            showToast('Item added successfully!', 'success');

        } catch (error) {
            showToast('Failed to add item: ' + error.message, 'error');
        } finally {
            hideLoading();
        }
    }

    async deleteItem(itemId) {
        const item = this.items.find(i => i.id === itemId);
        if (!item) return;

        if (!confirm(`Are you sure you want to delete "${item.content}"?`)) {
            return;
        }

        try {
            showLoading();
            await this.api.deleteItem(this.currentListId, itemId);

            // Remove from items array
            this.items = this.items.filter(i => i.id !== itemId);

            // Re-render items
            this.renderItems();
            this.initializeSortable();

            showToast('Item deleted successfully!', 'success');

        } catch (error) {
            showToast('Failed to delete item: ' + error.message, 'error');
        } finally {
            hideLoading();
        }
    }

    getCurrentItems() {
        return this.items;
    }
}