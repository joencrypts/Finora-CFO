/**
 * Financial Calendar - JavaScript File
 * Handles calendar display, period analysis, and financial insights
 */

class FinancialCalendar {
    constructor() {
        this.financialData = this.loadFinancialData();
        this.calendar = null;
        this.currentView = 'dayGridMonth';
        this.currentDate = new Date();
        this.selectedPeriod = 'current-month';
        this.charts = {};
        this.init();
    }

    init() {
        this.initializeCalendar();
        this.initializeCharts();
        this.updatePeriodSummary();
        this.loadPeriodTransactions();
        this.updateTopCategories();
        this.updateTaxAnalysis();
        this.updateTaxTips();
    }

    initializeCalendar() {
        const calendarEl = document.getElementById('financial-calendar');
        if (!calendarEl) return;

        this.calendar = new FullCalendar.Calendar(calendarEl, {
            initialView: this.currentView,
            initialDate: this.currentDate,
            headerToolbar: false, // We're using custom controls
            height: 'auto',
            events: this.getCalendarEvents(),
            eventClick: (info) => {
                this.showTransactionDetails(info.event);
            },
            dayCellDidMount: (arg) => {
                this.customizeDayCell(arg);
            },
            eventDidMount: (info) => {
                this.customizeEvent(info.event);
            },
            datesSet: (dateInfo) => {
                this.onDatesSet(dateInfo);
            }
        });

        this.calendar.render();
    }

    initializeCharts() {
        this.createRevenueTrendsChart();
        this.createExpenseBreakdownChart();
        this.createCashFlowChart();
    }

    createRevenueTrendsChart() {
        const ctx = document.getElementById('revenueTrendsChart');
        if (!ctx) return;

        this.charts.revenueTrends = new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.getLast12Months(),
                datasets: [{
                    label: 'Revenue',
                    data: this.getMonthlyRevenueData(),
                    borderColor: '#28a745',
                    backgroundColor: 'rgba(40, 167, 69, 0.1)',
                    tension: 0.4,
                    fill: true
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        display: false
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }

    createExpenseBreakdownChart() {
        const ctx = document.getElementById('expenseBreakdownChart');
        if (!ctx) return;

        this.charts.expenseBreakdown = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: this.getExpenseCategories(),
                datasets: [{
                    data: this.getExpenseCategoryData(),
                    backgroundColor: [
                        '#007bff', '#28a745', '#ffc107', '#dc3545', 
                        '#6f42c1', '#fd7e14', '#20c997', '#e83e8c'
                    ],
                    borderWidth: 2,
                    borderColor: '#fff'
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'bottom'
                    }
                }
            }
        });
    }

    createCashFlowChart() {
        const ctx = document.getElementById('cashFlowChart');
        if (!ctx) return;

        this.charts.cashFlow = new Chart(ctx, {
            type: 'bar',
            data: {
                labels: this.getLast12Months(),
                datasets: [{
                    label: 'Cash Inflow',
                    data: this.getMonthlyRevenueData(),
                    backgroundColor: '#28a745',
                    borderColor: '#28a745',
                    borderWidth: 1
                }, {
                    label: 'Cash Outflow',
                    data: this.getMonthlyExpenseData(),
                    backgroundColor: '#dc3545',
                    borderColor: '#dc3545',
                    borderWidth: 1
                }]
            },
            options: {
                responsive: true,
                maintainAspectRatio: false,
                plugins: {
                    legend: {
                        position: 'top'
                    }
                },
                scales: {
                    y: {
                        beginAtZero: true,
                        ticks: {
                            callback: function(value) {
                                return '$' + value.toLocaleString();
                            }
                        }
                    }
                }
            }
        });
    }

    // Calendar Navigation Methods
    previousPeriod() {
        if (this.currentView === 'dayGridMonth') {
            this.currentDate.setMonth(this.currentDate.getMonth() - 1);
        } else if (this.currentView === 'dayGridWeek') {
            this.currentDate.setDate(this.currentDate.getDate() - 7);
        } else if (this.currentView === 'dayGridDay') {
            this.currentDate.setDate(this.currentDate.getDate() - 1);
        }
        this.calendar.gotoDate(this.currentDate);
    }

    nextPeriod() {
        if (this.currentView === 'dayGridMonth') {
            this.currentDate.setMonth(this.currentDate.getMonth() + 1);
        } else if (this.currentView === 'dayGridWeek') {
            this.currentDate.setDate(this.currentDate.getDate() + 7);
        } else if (this.currentView === 'dayGridDay') {
            this.currentDate.setDate(this.currentDate.getDate() + 1);
        }
        this.calendar.gotoDate(this.currentDate);
    }

    today() {
        this.currentDate = new Date();
        this.calendar.gotoDate(this.currentDate);
    }

    changeView(view) {
        this.currentView = view;
        this.calendar.changeView(view);
    }

    // Calendar Event Methods
    getCalendarEvents() {
        const events = [];
        this.financialData.transactions.forEach(transaction => {
            const event = {
                id: transaction.id,
                title: `${transaction.type === 'income' ? '+' : '-'}$${transaction.amount.toLocaleString()}`,
                start: transaction.date,
                backgroundColor: transaction.type === 'income' ? '#28a745' : '#dc3545',
                borderColor: transaction.type === 'income' ? '#28a745' : '#dc3545',
                extendedProps: {
                    type: transaction.type,
                    description: transaction.description,
                    category: transaction.category,
                    amount: transaction.amount,
                    paymentMethod: transaction.paymentMethod,
                    taxExemptions: transaction.taxExemptions,
                    notes: transaction.notes
                }
            };
            events.push(event);
        });
        return events;
    }

    customizeDayCell(arg) {
        const date = arg.date;
        const dayTransactions = this.getTransactionsForDate(date);
        
        if (dayTransactions.length > 0) {
            const totalIncome = dayTransactions
                .filter(t => t.type === 'income')
                .reduce((sum, t) => sum + t.amount, 0);
            const totalExpenses = dayTransactions
                .filter(t => t.type === 'expense')
                .reduce((sum, t) => sum + t.amount, 0);
            
            const netAmount = totalIncome - totalExpenses;
            const color = netAmount >= 0 ? '#28a745' : '#dc3545';
            
            arg.el.style.backgroundColor = color + '20';
            arg.el.style.borderLeft = `3px solid ${color}`;
        }
    }

    customizeEvent(event) {
        // Add tooltip with transaction details
        const tooltip = `
            <div class="event-tooltip">
                <strong>${event.extendedProps.description}</strong><br>
                Category: ${event.extendedProps.category}<br>
                Amount: ${event.extendedProps.type === 'income' ? '+' : '-'}$${event.extendedProps.amount.toLocaleString()}<br>
                Payment: ${event.extendedProps.paymentMethod}
            </div>
        `;
        
        event.el.setAttribute('title', tooltip);
    }

    onDatesSet(dateInfo) {
        this.currentDate = dateInfo.start;
        this.updatePeriodSummary();
        this.loadPeriodTransactions();
        this.updateCharts();
    }

    // Period Analysis Methods
    updatePeriodSummary() {
        const periodData = this.getPeriodData(this.selectedPeriod);
        
        document.getElementById('period-revenue').textContent = this.formatCurrency(periodData.revenue);
        document.getElementById('period-expenses').textContent = this.formatCurrency(periodData.expenses);
        document.getElementById('period-profit').textContent = this.formatCurrency(periodData.profit);
        document.getElementById('period-margin').textContent = periodData.margin + '%';
        document.getElementById('period-tax').textContent = this.formatCurrency(periodData.taxObligation);
        document.getElementById('period-savings').textContent = this.formatCurrency(periodData.taxSavings);
    }

    getPeriodData(period) {
        const { startDate, endDate } = this.getPeriodDates(period);
        const periodTransactions = this.financialData.transactions.filter(t => {
            const transactionDate = new Date(t.date);
            return transactionDate >= startDate && transactionDate <= endDate;
        });

        const revenue = periodTransactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
        
        const expenses = periodTransactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);
        
        const profit = revenue - expenses;
        const margin = revenue > 0 ? ((profit / revenue) * 100).toFixed(1) : 0;
        
        const taxObligation = this.calculateTaxObligation(periodTransactions);
        const taxSavings = this.calculateTaxSavings(periodTransactions);

        return {
            revenue,
            expenses,
            profit,
            margin,
            taxObligation,
            taxSavings,
            transactions: periodTransactions
        };
    }

    getPeriodDates(period) {
        const now = new Date();
        const currentYear = now.getFullYear();
        const currentMonth = now.getMonth();
        
        let startDate, endDate;
        
        switch (period) {
            case 'current-month':
                startDate = new Date(currentYear, currentMonth, 1);
                endDate = new Date(currentYear, currentMonth + 1, 0);
                break;
            case 'current-quarter':
                const quarterStartMonth = Math.floor(currentMonth / 3) * 3;
                startDate = new Date(currentYear, quarterStartMonth, 1);
                endDate = new Date(currentYear, quarterStartMonth + 3, 0);
                break;
            case 'current-year':
                startDate = new Date(currentYear, 0, 1);
                endDate = new Date(currentYear, 11, 31);
                break;
            case 'last-month':
                startDate = new Date(currentYear, currentMonth - 1, 1);
                endDate = new Date(currentYear, currentMonth, 0);
                break;
            case 'last-quarter':
                const lastQuarterStartMonth = Math.floor((currentMonth - 1) / 3) * 3;
                startDate = new Date(currentYear, lastQuarterStartMonth, 1);
                endDate = new Date(currentYear, lastQuarterStartMonth + 3, 0);
                break;
            case 'last-year':
                startDate = new Date(currentYear - 1, 0, 1);
                endDate = new Date(currentYear - 1, 11, 31);
                break;
            default:
                startDate = new Date(currentYear, currentMonth, 1);
                endDate = new Date(currentYear, currentMonth + 1, 0);
        }
        
        return { startDate, endDate };
    }

    // Transaction Management Methods
    getTransactionsForDate(date) {
        const dateString = date.toISOString().split('T')[0];
        return this.financialData.transactions.filter(t => t.date === dateString);
    }

    loadPeriodTransactions() {
        const periodData = this.getPeriodData(this.selectedPeriod);
        const tbody = document.getElementById('period-transactions-tbody');
        if (!tbody) return;

        tbody.innerHTML = '';
        periodData.transactions.forEach(transaction => {
            const row = document.createElement('tr');
            row.innerHTML = `
                <td>${this.formatDate(transaction.date)}</td>
                <td>
                    <span class="badge bg-${transaction.type === 'income' ? 'success' : 'danger'}">
                        ${transaction.type}
                    </span>
                </td>
                <td>${transaction.description}</td>
                <td>
                    <span class="badge bg-${this.getCategoryColor(transaction.category)}">
                        ${transaction.category}
                    </span>
                </td>
                <td class="${transaction.type === 'income' ? 'text-success' : 'text-danger'}">
                    ${transaction.type === 'income' ? '+' : '-'}${this.formatCurrency(transaction.amount)}
                </td>
                <td>
                    ${transaction.taxExemptions.map(exemption => 
                        `<span class="badge bg-info me-1">${exemption}</span>`
                    ).join('')}
                </td>
                <td>
                    <button class="btn btn-sm btn-outline-primary" onclick="financialCalendar.viewTransaction('${transaction.id}')">
                        <i class="mdi mdi-eye"></i>
                    </button>
                    <button class="btn btn-sm btn-outline-danger" onclick="financialCalendar.deleteTransaction('${transaction.id}')">
                        <i class="mdi mdi-delete"></i>
                    </button>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    showTransactionDetails(event) {
        const transaction = {
            id: event.id,
            type: event.extendedProps.type,
            description: event.extendedProps.description,
            category: event.extendedProps.category,
            amount: event.extendedProps.amount,
            date: event.startStr,
            paymentMethod: event.extendedProps.paymentMethod,
            taxExemptions: event.extendedProps.taxExemptions,
            notes: event.extendedProps.notes
        };

        const modal = document.getElementById('transactionDetailModal');
        const content = document.getElementById('transaction-detail-content');
        
        content.innerHTML = `
            <div class="row">
                <div class="col-md-6">
                    <p><strong>Description:</strong> ${transaction.description}</p>
                    <p><strong>Type:</strong> 
                        <span class="badge bg-${transaction.type === 'income' ? 'success' : 'danger'}">
                            ${transaction.type}
                        </span>
                    </p>
                    <p><strong>Category:</strong> 
                        <span class="badge bg-${this.getCategoryColor(transaction.category)}">
                            ${transaction.category}
                        </span>
                    </p>
                    <p><strong>Amount:</strong> 
                        <span class="${transaction.type === 'income' ? 'text-success' : 'text-danger'} fw-bold">
                            ${transaction.type === 'income' ? '+' : '-'}${this.formatCurrency(transaction.amount)}
                        </span>
                    </p>
                </div>
                <div class="col-md-6">
                    <p><strong>Date:</strong> ${this.formatDate(transaction.date)}</p>
                    <p><strong>Payment Method:</strong> ${transaction.paymentMethod}</p>
                    <p><strong>Tax Exemptions:</strong> 
                        ${transaction.taxExemptions.length > 0 ? 
                            transaction.taxExemptions.map(exemption => 
                                `<span class="badge bg-info me-1">${exemption}</span>`
                            ).join('') : 'None'
                        }
                    </p>
                    <p><strong>Notes:</strong> ${transaction.notes || 'No notes'}</p>
                </div>
            </div>
        `;

        const bsModal = new bootstrap.Modal(modal);
        bsModal.show();
    }

    viewTransaction(id) {
        const transaction = this.financialData.transactions.find(t => t.id === id);
        if (transaction) {
            // Create a mock event object for the modal
            const event = {
                id: transaction.id,
                startStr: transaction.date,
                extendedProps: {
                    type: transaction.type,
                    description: transaction.description,
                    category: transaction.category,
                    amount: transaction.amount,
                    paymentMethod: transaction.paymentMethod,
                    taxExemptions: transaction.taxExemptions,
                    notes: transaction.notes
                }
            };
            this.showTransactionDetails(event);
        }
    }

    editTransaction() {
        // Redirect to daily finance entry page for editing
        window.location.href = 'daily-finance.html';
    }

    deleteTransaction(id) {
        if (confirm('Are you sure you want to delete this transaction? This action cannot be undone.')) {
            this.financialData.transactions = this.financialData.transactions.filter(t => t.id !== id);
            this.saveFinancialData();
            this.refreshCalendar();
            this.updatePeriodSummary();
            this.loadPeriodTransactions();
            this.showSuccessMessage('Transaction deleted successfully!');
        }
    }

    // Chart Update Methods
    updateCharts() {
        this.updateRevenueTrendsChart();
        this.updateExpenseBreakdownChart();
        this.updateCashFlowChart();
    }

    updateRevenueTrendsChart() {
        if (!this.charts.revenueTrends) return;
        
        const data = this.getMonthlyRevenueData();
        this.charts.revenueTrends.data.datasets[0].data = data;
        this.charts.revenueTrends.update();
    }

    updateExpenseBreakdownChart() {
        if (!this.charts.expenseBreakdown) return;
        
        const data = this.getExpenseCategoryData();
        this.charts.expenseBreakdown.data.datasets[0].data = data;
        this.charts.expenseBreakdown.update();
    }

    updateCashFlowChart() {
        if (!this.charts.cashFlow) return;
        
        const revenueData = this.getMonthlyRevenueData();
        const expenseData = this.getMonthlyExpenseData();
        
        this.charts.cashFlow.data.datasets[0].data = revenueData;
        this.charts.cashFlow.data.datasets[1].data = expenseData;
        this.charts.cashFlow.update();
    }

    // Data Calculation Methods
    getMonthlyRevenueData() {
        const months = this.getLast12Months();
        return months.map((_, index) => {
            const month = (new Date().getMonth() - 11 + index + 12) % 12;
            const year = new Date().getFullYear() - Math.floor((11 - index) / 12);
            return this.calculateMonthlyRevenue(month, year);
        });
    }

    getMonthlyExpenseData() {
        const months = this.getLast12Months();
        return months.map((_, index) => {
            const month = (new Date().getMonth() - 11 + index + 12) % 12;
            const year = new Date().getFullYear() - Math.floor((11 - index) / 12);
            return this.calculateMonthlyExpenses(month, year);
        });
    }

    getExpenseCategories() {
        return ['Salaries', 'Rent', 'Utilities', 'Marketing', 'R&D', 'Insurance', 'Legal', 'Other'];
    }

    getExpenseCategoryData() {
        const currentMonth = new Date().getMonth();
        const currentYear = new Date().getFullYear();
        const categories = this.getExpenseCategories();
        
        return categories.map(category => 
            this.calculateMonthlyExpensesByCategory(currentMonth, currentYear, category)
        );
    }

    calculateMonthlyRevenue(month, year) {
        return this.financialData.transactions
            .filter(t => t.type === 'income' && 
                new Date(t.date).getMonth() === month && 
                new Date(t.date).getFullYear() === year)
            .reduce((sum, t) => sum + t.amount, 0);
    }

    calculateMonthlyExpenses(month, year) {
        return this.financialData.transactions
            .filter(t => t.type === 'expense' && 
                new Date(t.date).getMonth() === month && 
                new Date(t.date).getFullYear() === year)
            .reduce((sum, t) => sum + t.amount, 0);
    }

    calculateMonthlyExpensesByCategory(month, year, category) {
        return this.financialData.transactions
            .filter(t => t.type === 'expense' && 
                t.category === category &&
                new Date(t.date).getMonth() === month && 
                new Date(t.date).getFullYear() === year)
            .reduce((sum, t) => sum + t.amount, 0);
    }

    calculateTaxObligation(transactions) {
        const revenue = transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
        
        const expenses = transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);
        
        const taxableIncome = revenue - expenses;
        const taxRate = this.financialData.taxSettings?.taxRate || 0.25;
        
        return Math.max(0, taxableIncome * taxRate);
    }

    calculateTaxSavings(transactions) {
        let totalSavings = 0;
        const taxRate = this.financialData.taxSettings?.taxRate || 0.25;

        transactions.forEach(transaction => {
            if (transaction.type === 'expense' && transaction.taxExemptions.length > 0) {
                let exemptionAmount = 0;
                
                if (transaction.taxExemptions.includes('R&D')) {
                    exemptionAmount += transaction.amount * 0.2;
                }
                if (transaction.taxExemptions.includes('Equipment')) {
                    exemptionAmount += transaction.amount * 0.1;
                }
                if (transaction.taxExemptions.includes('Charitable Donation')) {
                    exemptionAmount += transaction.amount * 0.35;
                }
                
                totalSavings += exemptionAmount * taxRate;
            }
        });

        return totalSavings;
    }

    // Top Categories and Tax Analysis
    updateTopCategories() {
        const periodData = this.getPeriodData(this.selectedPeriod);
        const categoryTotals = {};
        
        periodData.transactions.forEach(transaction => {
            if (!categoryTotals[transaction.category]) {
                categoryTotals[transaction.category] = 0;
            }
            categoryTotals[transaction.category] += transaction.amount;
        });

        const sortedCategories = Object.entries(categoryTotals)
            .sort(([,a], [,b]) => b - a)
            .slice(0, 5);

        const container = document.getElementById('top-categories');
        if (!container) return;

        container.innerHTML = '';
        sortedCategories.forEach(([category, amount]) => {
            const categoryElement = document.createElement('div');
            categoryElement.className = 'd-flex justify-content-between mb-2';
            categoryElement.innerHTML = `
                <span>${category}:</span>
                <span class="fw-bold">${this.formatCurrency(amount)}</span>
            `;
            container.appendChild(categoryElement);
        });
    }

    updateTaxAnalysis() {
        const periodData = this.getPeriodData(this.selectedPeriod);
        const taxableIncome = periodData.revenue - periodData.expenses;
        const taxRate = this.financialData.taxSettings?.taxRate || 0.25;
        const baseTax = Math.max(0, taxableIncome * taxRate);
        const deductions = periodData.taxSavings;
        const credits = 0; // Could be enhanced with actual tax credit calculations
        const finalTax = Math.max(0, baseTax - deductions - credits);

        document.getElementById('taxable-income').textContent = this.formatCurrency(taxableIncome);
        document.getElementById('tax-rate').textContent = (taxRate * 100) + '%';
        document.getElementById('base-tax').textContent = this.formatCurrency(baseTax);
        document.getElementById('tax-deductions').textContent = this.formatCurrency(deductions);
        document.getElementById('tax-credits').textContent = this.formatCurrency(credits);
        document.getElementById('final-tax').textContent = this.formatCurrency(finalTax);
    }

    updateTaxTips() {
        const periodData = this.getPeriodData(this.selectedPeriod);
        const container = document.getElementById('tax-tips');
        if (!container) return;

        const tips = [];
        
        if (periodData.taxSavings < periodData.expenses * 0.1) {
            tips.push('Consider increasing R&D expenses to maximize tax credits');
        }
        
        if (periodData.expenses > periodData.revenue * 0.8) {
            tips.push('High expense ratio detected. Review cost structure for optimization');
        }
        
        if (periodData.profit < 0) {
            tips.push('Negative profit detected. Focus on revenue growth and cost control');
        }

        if (tips.length === 0) {
            tips.push('Your financial position looks good! Keep up the excellent work.');
        }

        container.innerHTML = '';
        tips.forEach(tip => {
            const tipElement = document.createElement('div');
            tipElement.className = 'alert alert-info mb-2';
            tipElement.innerHTML = `<i class="mdi mdi-lightbulb me-2"></i>${tip}`;
            container.appendChild(tipElement);
        });
    }

    // Utility Methods
    getLast12Months() {
        const months = [];
        const currentDate = new Date();
        for (let i = 11; i >= 0; i--) {
            const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
            months.push(date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }));
        }
        return months;
    }

    formatCurrency(amount) {
        return new Intl.NumberFormat('en-US', {
            style: 'currency',
            currency: 'USD'
        }).format(amount);
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-US', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
    }

    getCategoryColor(category) {
        const colors = {
            'Salaries': 'primary',
            'Rent': 'warning',
            'Utilities': 'info',
            'Marketing': 'success',
            'R&D': 'purple',
            'Sales': 'success',
            'Services': 'info',
            'Investments': 'primary'
        };
        return colors[category] || 'secondary';
    }

    // Data Management Methods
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

    refreshCalendar() {
        if (this.calendar) {
            this.calendar.removeAllEvents();
            this.calendar.addEventSource(this.getCalendarEvents());
        }
    }

    showSuccessMessage(message) {
        // Create toast notification
        const toast = `
            <div class="toast align-items-center text-white bg-success border-0" role="alert" aria-live="assertive" aria-atomic="true">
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

// Initialize the financial calendar when the page loads
let financialCalendar;
document.addEventListener('DOMContentLoaded', () => {
    financialCalendar = new FinancialCalendar();
});

// Export for global access
window.FinancialCalendar = FinancialCalendar;
