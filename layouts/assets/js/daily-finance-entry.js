/**
 * Daily Finance Entry - JavaScript File
 * Handles financial data entry, validation, and integration with the main dashboard
 * Now includes INR support and business profile integration
 */

class DailyFinanceEntry {
    constructor() {
        this.financialData = this.loadFinancialData();
        this.businessProfile = this.loadBusinessProfile();
        this.currentEntry = null;
        this.currentCurrency = 'INR'; // Default to INR
        this.currencyRates = {
            INR: 1,
            USD: 0.012, // 1 INR = 0.012 USD (approximate)
            EUR: 0.011  // 1 INR = 0.011 EUR (approximate)
        };
        this.auditTrail = [];
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.setDefaultDates();
        this.updateBusinessDisplay();
        this.updateSummaryStats();
        this.loadRecentEntries();
        this.setupDataIntegrity();
        this.updateCurrencyDisplay();
    }

    setupEventListeners() {
        // Form submissions
        document.getElementById('income-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleIncomeSubmission();
        });

        document.getElementById('expense-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleExpenseSubmission();
        });

        // Currency selector
        document.querySelectorAll('[onclick*="changeCurrency"]').forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const currency = e.target.getAttribute('onclick').match(/'([^']+)'/)[1];
                this.changeCurrency(currency);
            });
        });

        // Tax exemption checkboxes
        document.querySelectorAll('input[type="checkbox"][id^="tax-exemption-"]').forEach(checkbox => {
            checkbox.addEventListener('change', () => {
                this.updateTaxSavingsCalculation();
            });
        });

        // Real-time amount validation
        document.getElementById('income-amount')?.addEventListener('input', (e) => {
            this.validateAmount(e.target);
        });

        document.getElementById('expense-amount')?.addEventListener('input', (e) => {
            this.validateAmount(e.target);
        });
    }

    // Business Profile Integration
    loadBusinessProfile() {
        const stored = localStorage.getItem('businessProfile');
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (e) {
                console.error('Error parsing stored business profile:', e);
            }
        }

        // Default profile matching the JSON structure
        return {
            companyName: "sketch",
            businessType: "corporation",
            industry: "club",
            yearsInBusiness: "2-5 years",
            companySize: "1-10 employees",
            contactName: "shanjo",
            position: "lead",
            email: "abc@gmail.com",
            phone: "8610349415",
            address: "34,87th street,ashok nagar,chennai",
            annualRevenue: "$5M+",
            currentFinancialTools: ["Excel/Spreadsheets"],
            accountingMethod: "Cash Basis",
            primaryGoals: ["Improve Cash Flow Management"],
            growthChallenges: "auditing with taxes",
            additionalNotes: "nil"
        };
    }

    updateBusinessDisplay() {
        // Update header business info
        const contactName = document.getElementById('business-contact-name');
        const businessName = document.getElementById('business-name');
        const businessIndustry = document.getElementById('business-industry');

        if (contactName) contactName.textContent = this.businessProfile.contactName || 'Business Owner';
        if (businessName) businessName.textContent = this.businessProfile.companyName || 'Company';
        if (businessIndustry) businessIndustry.textContent = this.businessProfile.industry || 'Industry';

        // Update welcome section
        const welcomeContactName = document.getElementById('welcome-contact-name');
        const welcomeCompanyName = document.getElementById('welcome-company-name');
        const welcomeIndustry = document.getElementById('welcome-industry');
        const welcomeBusinessType = document.getElementById('welcome-business-type');
        const welcomeRevenue = document.getElementById('welcome-revenue');

        if (welcomeContactName) welcomeContactName.textContent = this.businessProfile.contactName || 'Business Owner';
        if (welcomeCompanyName) welcomeCompanyName.textContent = this.businessProfile.companyName || 'Company';
        if (welcomeIndustry) welcomeIndustry.textContent = this.businessProfile.industry || 'Industry';
        if (welcomeBusinessType) welcomeBusinessType.textContent = this.businessProfile.businessType || 'Type';
        if (welcomeRevenue) welcomeRevenue.textContent = this.businessProfile.annualRevenue || 'Scale';
    }

    // Currency Management
    changeCurrency(currency) {
        this.currentCurrency = currency;
        this.updateCurrencyDisplay();
        this.updateSummaryStats();
        this.loadRecentEntries();
        this.saveCurrencyPreference();
    }

    updateCurrencyDisplay() {
        const currencySelector = document.getElementById('selected-currency');
        if (currencySelector) {
            currencySelector.textContent = this.currentCurrency;
        }

        // Update currency icon
        const currencyIcon = document.querySelector('#currency-selector i');
        if (currencyIcon) {
            currencyIcon.className = `mdi mdi-currency-${this.currentCurrency.toLowerCase()} me-1`;
        }

        // Update form labels
        const incomeAmountLabel = document.querySelector('label[for="income-amount"]');
        const expenseAmountLabel = document.querySelector('label[for="expense-amount"]');
        
        if (incomeAmountLabel) incomeAmountLabel.textContent = `Amount (${this.getCurrencySymbol()}) *`;
        if (expenseAmountLabel) expenseAmountLabel.textContent = `Amount (${this.getCurrencySymbol()}) *`;

        // Update input group symbols
        const incomeSymbol = document.querySelector('#income-amount').parentNode.querySelector('.input-group-text');
        const expenseSymbol = document.querySelector('#expense-amount').parentNode.querySelector('.input-group-text');
        
        if (incomeSymbol) incomeSymbol.textContent = this.getCurrencySymbol();
        if (expenseSymbol) expenseSymbol.textContent = this.getCurrencySymbol();
    }

    getCurrencySymbol() {
        const symbols = {
            'INR': '₹',
            'USD': '$',
            'EUR': '€'
        };
        return symbols[this.currentCurrency] || '₹';
    }

    saveCurrencyPreference() {
        localStorage.setItem('preferredCurrency', this.currentCurrency);
    }

    loadCurrencyPreference() {
        const stored = localStorage.getItem('preferredCurrency');
        if (stored && this.currencyRates[stored]) {
            this.currentCurrency = stored;
        }
    }

    formatCurrency(amount, currency = null) {
        const targetCurrency = currency || this.currentCurrency;
        const convertedAmount = this.convertCurrency(amount, targetCurrency);
        
        const formatters = {
            INR: new Intl.NumberFormat('en-IN', {
                style: 'currency',
                currency: 'INR',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }),
            USD: new Intl.NumberFormat('en-US', {
                style: 'currency',
                currency: 'USD',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            }),
            EUR: new Intl.NumberFormat('de-DE', {
                style: 'currency',
                currency: 'EUR',
                minimumFractionDigits: 0,
                maximumFractionDigits: 0
            })
        };

        return formatters[targetCurrency]?.format(convertedAmount) || `${convertedAmount.toLocaleString()}`;
    }

    convertCurrency(amount, targetCurrency) {
        if (targetCurrency === 'INR') {
            return amount; // Base currency
        }
        
        const rate = this.currencyRates[targetCurrency];
        return amount * rate;
    }

    // Form Handling
    handleIncomeSubmission() {
        const formData = this.collectIncomeFormData();
        if (this.validateFormData(formData)) {
            this.saveIncomeEntry(formData);
            this.resetForm('income-form');
            this.updateSummaryStats();
            this.loadRecentEntries();
            this.showSuccessMessage('Income entry added successfully!');
        }
    }

    handleExpenseSubmission() {
        const formData = this.collectExpenseFormData();
        if (this.validateFormData(formData)) {
            this.saveExpenseEntry(formData);
            this.resetForm('expense-form');
            this.updateSummaryStats();
            this.loadRecentEntries();
            this.showSuccessMessage('Expense entry added successfully!');
        }
    }

    collectIncomeFormData() {
        return {
            description: document.getElementById('income-description').value.trim(),
            amount: parseFloat(document.getElementById('income-amount').value),
            category: document.getElementById('income-category').value,
            date: document.getElementById('income-date').value,
            paymentMethod: document.getElementById('income-payment-method').value,
            notes: document.getElementById('income-notes').value.trim(),
            taxExemptions: []
        };
    }

    collectExpenseFormData() {
        const taxExemptions = [];
        document.querySelectorAll('input[type="checkbox"][id^="tax-exemption-"]:checked').forEach(checkbox => {
            taxExemptions.push(checkbox.value);
        });

        return {
            description: document.getElementById('expense-description').value.trim(),
            amount: parseFloat(document.getElementById('expense-amount').value),
            category: document.getElementById('expense-category').value,
            date: document.getElementById('expense-date').value,
            paymentMethod: document.getElementById('expense-payment-method').value,
            notes: document.getElementById('expense-notes').value.trim(),
            taxExemptions: taxExemptions
        };
    }

    validateFormData(data) {
        if (!data.description) {
            this.showErrorMessage('Description is required');
            return false;
        }
        if (!data.amount || data.amount <= 0) {
            this.showErrorMessage('Amount must be greater than 0');
            return false;
        }
        if (!data.category) {
            this.showErrorMessage('Category is required');
            return false;
        }
        if (!data.date) {
            this.showErrorMessage('Date is required');
            return false;
        }
        return true;
    }

    validateAmount(input) {
        const value = parseFloat(input.value);
        if (value < 0) {
            input.setCustomValidity('Amount cannot be negative');
            input.classList.add('is-invalid');
        } else {
            input.setCustomValidity('');
            input.classList.remove('is-invalid');
        }
    }

    // Data Management
    saveIncomeEntry(formData) {
        const entry = {
            id: this.generateEntryId('income'),
            type: 'income',
            ...formData,
            timestamp: new Date().toISOString(),
            hash: this.generateHash(formData),
            currency: this.currentCurrency
        };

        this.financialData.transactions.push(entry);
        this.saveFinancialData();
        this.addToAuditTrail('income_entry', entry);
    }

    saveExpenseEntry(formData) {
        const entry = {
            id: this.generateEntryId('expense'),
            type: 'expense',
            ...formData,
            timestamp: new Date().toISOString(),
            hash: this.generateHash(formData),
            currency: this.currentCurrency
        };

        this.financialData.transactions.push(entry);
        this.saveFinancialData();
        this.addToAuditTrail('expense_entry', entry);
    }

    generateEntryId(type) {
        const timestamp = Date.now();
        const random = Math.floor(Math.random() * 1000);
        return `${type}_${timestamp}_${random}`;
    }

    generateHash(data) {
        const dataString = JSON.stringify(data);
        let hash = 0;
        for (let i = 0; i < dataString.length; i++) {
            const char = dataString.charCodeAt(i);
            hash = ((hash << 5) - hash) + char;
            hash = hash & hash; // Convert to 32-bit integer
        }
        return `hash_${Math.abs(hash)}`;
    }

    // Summary Statistics
    updateSummaryStats() {
        const today = new Date().toISOString().split('T')[0];
        
        const todayIncome = this.calculateTodayIncome(today);
        const todayExpenses = this.calculateTodayExpenses(today);
        const todayProfitLoss = todayIncome - todayExpenses;
        const todayTaxSavings = this.calculateTodayTaxSavings(today);

        document.getElementById('today-income').textContent = this.formatCurrency(todayIncome);
        document.getElementById('today-expenses').textContent = this.formatCurrency(todayExpenses);
        document.getElementById('today-profit-loss').textContent = this.formatCurrency(todayProfitLoss);
        document.getElementById('today-tax-savings').textContent = this.formatCurrency(todayTaxSavings);

        // Color coding for profit/loss
        const profitLossElement = document.getElementById('today-profit-loss');
        if (profitLossElement) {
            if (todayProfitLoss > 0) {
                profitLossElement.className = 'mb-0 text-success';
            } else if (todayProfitLoss < 0) {
                profitLossElement.className = 'mb-0 text-danger';
            } else {
                profitLossElement.className = 'mb-0 text-muted';
            }
        }
    }

    calculateTodayIncome(date) {
        return this.financialData.transactions
            .filter(t => t.type === 'income' && t.date === date)
            .reduce((sum, t) => sum + t.amount, 0);
    }

    calculateTodayExpenses(date) {
        return this.financialData.transactions
            .filter(t => t.type === 'expense' && t.date === date)
            .reduce((sum, t) => sum + t.amount, 0);
    }

    calculateTodayTaxSavings(date) {
        let totalSavings = 0;
        const taxRate = this.businessProfile.businessType === 'corporation' ? 0.25 : 0.30;

        this.financialData.transactions
            .filter(t => t.type === 'expense' && t.date === date && t.taxExemptions)
            .forEach(transaction => {
                transaction.taxExemptions.forEach(exemption => {
                    let exemptionAmount = 0;
                    if (exemption === 'R&D') {
                        exemptionAmount = transaction.amount * 0.2;
                    } else if (exemption === 'Equipment') {
                        exemptionAmount = transaction.amount * 0.1;
                    } else if (exemption === 'Charitable Donation') {
                        exemptionAmount = transaction.amount * 0.35;
                    }
                    totalSavings += exemptionAmount * taxRate;
                });
            });

        return totalSavings;
    }

    updateTaxSavingsCalculation() {
        // This would update real-time tax savings calculation as user checks/unchecks exemptions
        // For now, we'll just update the summary stats
        this.updateSummaryStats();
    }

    // Recent Entries Display
    loadRecentEntries() {
        const tbody = document.getElementById('recent-entries-tbody');
        if (!tbody) return;

        const recentEntries = this.getRecentEntries(10);
        
        if (recentEntries.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="7" class="text-center text-muted">
                        No entries yet. Start by adding income or expense entries above.
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = '';
        recentEntries.forEach(entry => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${this.formatDate(entry.date)}</td>
                <td>
                    <span class="badge bg-${entry.type === 'income' ? 'success' : 'danger'}">
                        ${entry.type}
                    </span>
                </td>
                <td>${entry.description}</td>
                <td>
                    <span class="badge bg-secondary">${entry.category}</span>
                </td>
                <td class="${entry.type === 'income' ? 'text-success' : 'text-danger'}">
                    ${this.formatCurrency(entry.amount)}
                </td>
                <td>
                    ${entry.taxExemptions && entry.taxExemptions.length > 0 
                        ? entry.taxExemptions.map(ex => `<span class="badge bg-info me-1">${ex}</span>`).join('')
                        : '<span class="text-muted">None</span>'
                    }
                </td>
                <td>
                    <button class="btn btn-sm btn-outline-primary me-1" onclick="dailyFinance.editEntry('${entry.id}')">
                        <i class="mdi mdi-pencil"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="dailyFinance.deleteEntry('${entry.id}')">
                        <i class="mdi mdi-delete"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    getRecentEntries(limit = 10) {
        return this.financialData.transactions
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, limit);
    }

    // Utility Methods
    setDefaultDates() {
        const today = new Date().toISOString().split('T')[0];
        document.getElementById('income-date').value = today;
        document.getElementById('expense-date').value = today;
    }

    resetForm(formId) {
        const form = document.getElementById(formId);
        if (form) {
            form.reset();
            this.setDefaultDates();
            
            // Reset tax exemption checkboxes
            if (formId === 'expense-form') {
                document.querySelectorAll('input[type="checkbox"][id^="tax-exemption-"]').forEach(checkbox => {
                    checkbox.checked = false;
                });
            }
        }
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    // Data Integrity
    setupDataIntegrity() {
        this.auditTrail = this.loadAuditTrail();
        this.verifyDataIntegrity();
    }

    addToAuditTrail(action, data) {
        const auditEntry = {
            timestamp: new Date().toISOString(),
            action: action,
            data: data,
            userAgent: navigator.userAgent
        };
        
        this.auditTrail.push(auditEntry);
        this.saveAuditTrail();
    }

    loadAuditTrail() {
        const stored = localStorage.getItem('auditTrail');
        return stored ? JSON.parse(stored) : [];
    }

    saveAuditTrail() {
        localStorage.setItem('auditTrail', JSON.stringify(this.auditTrail));
    }

    verifyDataIntegrity() {
        // Verify all transaction hashes
        const integrityCheck = this.financialData.transactions.every(transaction => {
            const expectedHash = this.generateHash({
                description: transaction.description,
                amount: transaction.amount,
                category: transaction.category,
                date: transaction.date,
                paymentMethod: transaction.paymentMethod,
                notes: transaction.notes,
                taxExemptions: transaction.taxExemptions
            });
            return transaction.hash === expectedHash;
        });

        if (!integrityCheck) {
            console.warn('Data integrity check failed - some transactions may have been tampered with');
            this.showErrorMessage('Data integrity warning detected');
        }
    }

    // Data Management
    loadFinancialData() {
        const stored = localStorage.getItem('virtualCFOData');
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (e) {
                console.error('Error parsing stored data:', e);
            }
        }
        return {
            transactions: [],
            categories: {
                income: ['Sales', 'Services', 'Investments', 'Other Income'],
                expenses: ['Salaries', 'Rent', 'Utilities', 'Marketing', 'R&D', 'Insurance', 'Legal', 'Other']
            },
            taxSettings: {
                taxRate: 0.25,
                exemptions: ['R&D', 'Equipment', 'Charitable Donations']
            }
        };
    }

    saveFinancialData() {
        localStorage.setItem('virtualCFOData', JSON.stringify(this.financialData));
    }

    // Entry Management
    editEntry(id) {
        const entry = this.financialData.transactions.find(t => t.id === id);
        if (entry) {
            this.currentEntry = entry;
            this.populateFormForEdit(entry);
            this.showSuccessMessage('Entry loaded for editing');
        }
    }

    deleteEntry(id) {
        if (confirm('Are you sure you want to delete this entry? This action cannot be undone.')) {
            this.financialData.transactions = this.financialData.transactions.filter(t => t.id !== id);
            this.saveFinancialData();
            this.addToAuditTrail('entry_deleted', { id: id });
            this.updateSummaryStats();
            this.loadRecentEntries();
            this.showSuccessMessage('Entry deleted successfully');
        }
    }

    populateFormForEdit(entry) {
        // This would populate the appropriate form with entry data for editing
        // Implementation depends on the specific form structure
        console.log('Editing entry:', entry);
    }

    // Notifications
    showSuccessMessage(message) {
        this.showMessage(message, 'success');
    }

    showErrorMessage(message) {
        this.showMessage(message, 'danger');
    }

    showMessage(message, type = 'info') {
        // Create toast notification
        const toast = `
            <div class="toast align-items-center text-white bg-${type} border-0" role="alert" aria-live="assertive" aria-atomic="true">
                <div class="d-flex">
                    <div class="toast-body">
                        ${message}
                    </div>
                    <button type="button" class="btn-close btn-close-white me-2 m-auto" data-bs-dismiss="toast" aria-label="Close"></button>
                </div>
            </div>
        `;

        // Add toast to page
        const toastContainer = document.getElementById('toast-container') || this.createToastContainer();
        toastContainer.insertAdjacentHTML('beforeend', toast);

        // Show toast
        const toastElement = toastContainer.lastElementChild;
        const bsToast = new bootstrap.Toast(toastElement);
        bsToast.show();

        // Auto-remove after showing
        setTimeout(() => {
            if (toastElement.parentNode) {
                toastElement.remove();
            }
        }, 5000);
    }

    createToastContainer() {
        const container = document.createElement('div');
        container.id = 'toast-container';
        container.className = 'toast-container position-fixed top-0 end-0 p-3';
        container.style.zIndex = '9999';
        document.body.appendChild(container);
        return container;
    }
}

// Initialize the daily finance entry when the page loads
let dailyFinance;
document.addEventListener('DOMContentLoaded', () => {
    dailyFinance = new DailyFinanceEntry();
});

// Export for global access
window.DailyFinanceEntry = DailyFinanceEntry;
