class ApiClient {
    constructor(baseUrl = '/api') {
        this.baseUrl = baseUrl;
    }

    async request(endpoint, options = {}) {
        const url = `${this.baseUrl}${endpoint}`;
        const config = {
            headers: {
                'Content-Type': 'application/json',
                ...options.headers
            },
            ...options
        };

        try {
            const response = await fetch(url, config);
            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.error || `HTTP error! status: ${response.status}`);
            }

            return data;
        } catch (error) {
            console.error('API request failed:', error);
            throw error;
        }
    }

    // Lists endpoints
    async getLists() {
        return this.request('/lists');
    }

    async getList(id) {
        return this.request(`/lists/${id}`);
    }

    async createList(data) {
        return this.request('/lists', {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async deleteList(id) {
        return this.request(`/lists/${id}`, {
            method: 'DELETE'
        });
    }

    // List items endpoints
    async getListItems(listId) {
        return this.request(`/lists/${listId}/items`);
    }

    async addItem(listId, data) {
        return this.request(`/lists/${listId}/items`, {
            method: 'POST',
            body: JSON.stringify(data)
        });
    }

    async deleteItem(listId, itemId) {
        return this.request(`/lists/${listId}/items/${itemId}`, {
            method: 'DELETE'
        });
    }

    async reorderItems(listId, itemOrders) {
        return this.request(`/lists/${listId}/items/reorder`, {
            method: 'POST',
            body: JSON.stringify({ item_orders: itemOrders })
        });
    }
}

export default ApiClient;