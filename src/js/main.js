import ApiClient from './api.js';
import { ListManager } from './lists.js';
import { ItemManager } from './items.js';
import { showToast } from './utils.js';

class App {
    constructor() {
        this.api = new ApiClient();
        this.listManager = new ListManager(this.api);
        this.itemManager = new ItemManager(this.api);

        this.init();
    }

    async init() {
        try {
            // Load initial data
            await this.listManager.loadLists();

            showToast('Application loaded successfully!', 'success');
        } catch (error) {
            console.error('Failed to initialize application:', error);
            showToast('Failed to initialize application: ' + error.message, 'error');
        }
    }
}

// Initialize the application when DOM is loaded
document.addEventListener('DOMContentLoaded', () => {
    new App();
});