/**
 * Virtual CFO Dashboard - Main JavaScript File
 * Handles financial data management, charts, and real-time updates
 * Now includes INR support, business questionnaire processing, and external JSON loading
 */

class VirtualCFODashboard {
    constructor() {
        this.financialData = this.loadFinancialData();
        this.businessProfile = this.loadBusinessProfile();
        this.currentCurrency = 'INR'; // Default to INR
        this.currencyRates = {
            INR: 1,
            USD: 0.012, // 1 INR = 0.012 USD (approximate)
            EUR: 0.011  // 1 INR = 0.011 EUR (approximate)
        };
        this.charts = {};
        this.notifications = [];
        this.init();
    }

    init() {
        this.loadCurrencyPreference();
        this.processBusinessProfile();
        this.generateAIInitialAnalysis();
        this.initializeCharts();
        this.updateDashboard();
        this.updateCurrencyDisplay();
        this.loadStoredProfileURL();
        this.loadLastLoadedTime(); // Load last loaded time
        this.autoLoadBusinessProfile(); // Auto-load on page load
    }

    setupEventListeners() {
        // Currency selector
        document.querySelectorAll('[onclick*="changeCurrency"]').forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const currency = e.target.getAttribute('onclick').match(/'([^']+)'/)[1];
                this.changeCurrency(currency);
            });
        });

        // Sample data controls
        document.querySelectorAll('[onclick*="loadSampleData"]').forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.loadSampleData();
            });
        });

        document.querySelectorAll('[onclick*="exportSampleData"]').forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.exportSampleData();
            });
        });

        document.querySelectorAll('[onclick*="clearAllData"]').forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                this.clearAllData();
            });
        });

        // Business profile URL input
        const profileUrlInput = document.getElementById('business-profile-url');
        if (profileUrlInput) {
            profileUrlInput.addEventListener('keypress', (e) => {
                if (e.key === 'Enter') {
                    this.loadBusinessProfileFromURL();
                }
            });
        }
    }

    // Business Profile Management
    loadBusinessProfile() {
        // Try to load from localStorage first
        const stored = localStorage.getItem('businessProfile');
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (e) {
                console.error('Error parsing stored business profile:', e);
            }
        }
        // If no stored profile, use default profile
        return this.getDefaultBusinessProfile();
    }

    getDefaultBusinessProfile() {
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
            annualRevenue: "₹5M+",
            currentFinancialTools: ["Excel/Spreadsheets"],
            accountingMethod: "Cash Basis",
            primaryGoals: ["Improve Cash Flow Management"],
            growthChallenges: "auditing with taxes",
            additionalNotes: "nil"
        };
    }

    async loadBusinessProfileFromURL() {
        const urlInput = document.getElementById('business-profile-url');
        const url = urlInput?.value?.trim();
        
        if (!url) {
            this.showMessage('Please enter a valid JSON URL', 'warning');
            return;
        }

        if (!this.isValidURL(url)) {
            this.showMessage('Please enter a valid URL', 'warning');
            return;
        }

        try {
            this.showMessage('Loading business profile from URL...', 'info');
            this.updateURLStatus('loading', 'Loading...');
            
            const response = await fetch(url);
            if (!response.ok) {
                throw new Error(`HTTP error! status: ${response.status}`);
            }
            
            const profileData = await response.json();
            
            if (this.validateBusinessProfile(profileData)) {
                this.businessProfile = profileData;
                this.saveBusinessProfile();
                this.saveProfileURL(url);
                this.processBusinessProfile();
                this.updateURLStatus('success', 'Connected');
                this.updateLastLoaded();
                this.showMessage('Business profile loaded successfully from URL!', 'success');
            } else {
                this.updateURLStatus('error', 'Invalid Format');
                this.showMessage('Invalid business profile format. Please check your JSON structure.', 'danger');
            }
            
        } catch (error) {
            console.error('Error loading business profile from URL:', error);
            this.updateURLStatus('error', 'Connection Failed');
            this.showMessage(`Error loading profile: ${error.message}`, 'danger');
        }
    }

    loadPresetURL(url) {
        const urlInput = document.getElementById('business-profile-url');
        if (urlInput) {
            urlInput.value = url;
        }
        this.loadBusinessProfileFromURL();
    }

    updateURLStatus(status, message) {
        const statusDisplay = document.getElementById('url-status-display');
        if (!statusDisplay) return;

        let badgeClass = 'bg-secondary';
        let icon = 'mdi-link';

        switch (status) {
            case 'loading':
                badgeClass = 'bg-warning';
                icon = 'mdi-loading mdi-spin';
                break;
            case 'success':
                badgeClass = 'bg-success';
                icon = 'mdi-check-circle';
                break;
            case 'error':
                badgeClass = 'bg-danger';
                icon = 'mdi-alert-circle';
                break;
            case 'disconnected':
                badgeClass = 'bg-secondary';
                icon = 'mdi-link-off';
                break;
        }

        statusDisplay.innerHTML = `
            <span class="badge ${badgeClass}">
                <i class="mdi ${icon} me-1"></i>
                ${message}
            </span>
        `;
    }

    updateLastLoaded() {
        const lastLoadedDisplay = document.getElementById('last-loaded-display');
        if (!lastLoadedDisplay) return;

        const now = new Date();
        const formattedTime = now.toLocaleString();
        
        lastLoadedDisplay.innerHTML = `
            <small class="text-success">
                <i class="mdi mdi-clock-check me-1"></i>
                ${formattedTime}
            </small>
        `;

        // Save to localStorage
        localStorage.setItem('lastProfileLoad', now.toISOString());
    }

    loadLastLoadedTime() {
        const lastLoadedDisplay = document.getElementById('last-loaded-display');
        if (!lastLoadedDisplay) return;

        const lastLoad = localStorage.getItem('lastProfileLoad');
        if (lastLoad) {
            const lastLoadDate = new Date(lastLoad);
            const formattedTime = lastLoadDate.toLocaleString();
            
            lastLoadedDisplay.innerHTML = `
                <small class="text-muted">
                    <i class="mdi mdi-clock me-1"></i>
                    ${formattedTime}
                </small>
            `;
        } else {
            lastLoadedDisplay.innerHTML = `
                <small class="text-muted">Never</small>
            `;
        }
    }

    loadDefaultBusinessProfile() {
        this.businessProfile = this.getDefaultBusinessProfile();
        this.saveBusinessProfile();
        this.clearProfileURL();
        this.updateURLStatus('disconnected', 'Using Default');
        this.processBusinessProfile();
        this.showMessage('Default business profile loaded successfully!', 'success');
    }

    validateBusinessProfile(profile) {
        // Basic validation for required fields
        const requiredFields = ['companyName', 'businessType', 'industry', 'contactName'];
        return requiredFields.every(field => profile[field] && typeof profile[field] === 'string');
    }

    saveBusinessProfile() {
        localStorage.setItem('businessProfile', JSON.stringify(this.businessProfile));
    }

    saveProfileURL(url) {
        localStorage.setItem('businessProfileURL', url);
    }

    loadStoredProfileURL() {
        const storedURL = localStorage.getItem('businessProfileURL');
        if (storedURL) {
            const urlInput = document.getElementById('business-profile-url');
            if (urlInput) {
                urlInput.value = storedURL;
            }
            // Update status to show it's configured but not necessarily connected
            this.updateURLStatus('disconnected', 'Configured');
        } else {
            this.updateURLStatus('disconnected', 'No URL configured');
        }
    }

    clearProfileURL() {
        localStorage.removeItem('businessProfileURL');
        const urlInput = document.getElementById('business-profile-url');
        if (urlInput) {
            urlInput.value = '';
        }
        this.updateURLStatus('disconnected', 'No URL configured');
    }

    isValidURL(string) {
        try {
            new URL(string);
            return true;
        } catch (_) {
            return false;
        }
    }

    // Auto-load business profile on page load
    async autoLoadBusinessProfile() {
        const storedURL = localStorage.getItem('businessProfileURL');
        if (storedURL && this.isValidURL(storedURL)) {
            try {
                this.showMessage('Auto-loading business profile...', 'info');
                const response = await fetch(storedURL);
                if (response.ok) {
                    const profileData = await response.json();
                    if (this.validateBusinessProfile(profileData)) {
                        this.businessProfile = profileData;
                        this.saveBusinessProfile();
                        this.processBusinessProfile();
                        this.updateURLStatus('success', 'Auto-connected');
                        this.updateLastLoaded();
                        this.showMessage('Business profile auto-loaded successfully!', 'success');
                    }
                }
            } catch (error) {
                console.error('Auto-load failed:', error);
                this.updateURLStatus('error', 'Auto-load Failed');
            }
        }
    }

    processBusinessProfile() {
        if (this.businessProfile) {
            this.updateBusinessDisplay();
            this.generateAIInitialAnalysis();
        }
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
        const welcomeCompanyName = document.getElementById('welcome-company-name');
        const welcomeIndustry = document.getElementById('welcome-industry');
        const welcomeBusinessType = document.getElementById('welcome-business-type');
        const welcomeYears = document.getElementById('welcome-years');
        const welcomeRevenue = document.getElementById('welcome-revenue');
        const welcomeGoal = document.getElementById('welcome-goal');

        if (welcomeCompanyName) welcomeCompanyName.textContent = this.businessProfile.companyName || 'Loading...';
        if (welcomeIndustry) welcomeIndustry.textContent = this.businessProfile.industry || 'Loading...';
        if (welcomeBusinessType) welcomeBusinessType.textContent = this.businessProfile.businessType || 'Loading...';
        if (welcomeYears) welcomeYears.textContent = this.businessProfile.yearsInBusiness || 'Loading...';
        if (welcomeRevenue) welcomeRevenue.textContent = this.businessProfile.annualRevenue || 'Loading...';
        if (welcomeGoal) welcomeGoal.textContent = this.businessProfile.primaryGoals?.[0] || 'Loading...';
    }

    generateAIInitialAnalysis() {
        const analysisContent = document.getElementById('ai-analysis-content');
        if (!analysisContent) return;

        // Simulate AI processing time
        setTimeout(() => {
            const analysis = this.createBusinessAnalysis();
            analysisContent.innerHTML = analysis;
        }, 2000);
    }

    createBusinessAnalysis() {
        const profile = this.businessProfile;
        let analysis = '<div class="row">';
        
        // Business Overview
        analysis += `
            <div class="col-lg-6 mb-4">
                <div class="card h-100">
                    <div class="card-body">
                        <h5 class="card-title text-primary">
                            <i class="mdi mdi-domain me-2"></i>Business Overview
                        </h5>
                        <div class="analysis-item mb-2">
                            <strong>Company Type:</strong> ${profile.businessType} (${profile.companySize})
                        </div>
                        <div class="analysis-item mb-2">
                            <strong>Industry:</strong> ${profile.industry}
                        </div>
                        <div class="analysis-item mb-2">
                            <strong>Experience:</strong> ${profile.yearsInBusiness}
                        </div>
                        <div class="analysis-item mb-2">
                            <strong>Revenue Scale:</strong> ${profile.annualRevenue}
                        </div>
                        <div class="analysis-item mb-2">
                            <strong>Accounting:</strong> ${profile.accountingMethod}
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Financial Goals & Challenges
        analysis += `
            <div class="col-lg-6 mb-4">
                <div class="card h-100">
                    <div class="card-body">
                        <h5 class="card-title text-success">
                            <i class="mdi mdi-target me-2"></i>Financial Goals & Challenges
                        </h5>
                        <div class="analysis-item mb-2">
                            <strong>Primary Goal:</strong> ${profile.primaryGoals?.[0] || 'Not specified'}
                        </div>
                        <div class="analysis-item mb-2">
                            <strong>Growth Challenge:</strong> ${profile.growthChallenges || 'Not specified'}
                        </div>
                        <div class="analysis-item mb-2">
                            <strong>Current Tools:</strong> ${profile.currentFinancialTools?.join(', ') || 'None'}
                        </div>
                    </div>
                </div>
            </div>
        `;

        // AI CFO Recommendations
        analysis += `
            <div class="col-12">
                <div class="card">
                    <div class="card-body">
                        <h5 class="card-title text-info">
                            <i class="mdi mdi-lightbulb me-2"></i>AI CFO Recommendations
                        </h5>
                        <div class="row">
                            <div class="col-md-6">
                                <h6 class="text-primary">Immediate Actions</h6>
                                <ul class="mb-0">
                                    <li>Implement proper cash flow tracking system</li>
                                    <li>Set up expense categorization for tax optimization</li>
                                    <li>Establish monthly financial review process</li>
                                    <li>Consider upgrading from Excel to dedicated financial software</li>
                                </ul>
                            </div>
                            <div class="col-md-6">
                                <h6 class="text-success">Strategic Opportunities</h6>
                                <ul class="mb-0">
                                    <li>Leverage ${profile.businessType} structure for tax benefits</li>
                                    <li>Implement R&D tracking for potential tax credits</li>
                                    <li>Develop growth funding strategy</li>
                                    <li>Establish financial forecasting models</li>
                                </ul>
                            </div>
                        </div>
                    </div>
                </div>
            </div>
        `;

        analysis += '</div>';
        return analysis;
    }

    // Currency Management
    changeCurrency(currency) {
        this.currentCurrency = currency;
        this.updateCurrencyDisplay();
        this.updateDashboard();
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

    // Sample Data Management
    loadSampleData() {
        if (typeof window.loadSampleData === 'function') {
            window.loadSampleData();
        } else {
            this.showMessage('Sample data functionality not available', 'warning');
        }
    }

    exportSampleData() {
        if (typeof window.exportSampleData === 'function') {
            window.exportSampleData();
        } else {
            this.showMessage('Export functionality not available', 'warning');
        }
    }

    clearAllData() {
        if (typeof window.clearAllData === 'function') {
            window.clearAllData();
        } else {
            this.showMessage('Clear data functionality not available', 'warning');
        }
    }

    // Chart Initialization
    initializeCharts() {
        this.createRevenueExpenseChart();
        this.createExpenseBreakdownChart();
    }

    createRevenueExpenseChart() {
        const ctx = document.getElementById('revenue-expense-chart');
        if (!ctx) return;

        this.charts.revenueExpense = new Chart(ctx, {
            type: 'line',
            data: {
                labels: this.getLast6Months(),
                datasets: [{
                    label: 'Revenue',
                    data: [0, 0, 0, 0, 0, 0],
                    borderColor: '#28a745',
                    backgroundColor: 'rgba(40, 167, 69, 0.1)',
                    tension: 0.4,
                    fill: true
                }, {
                    label: 'Expenses',
                    data: [0, 0, 0, 0, 0, 0],
                    borderColor: '#dc3545',
                    backgroundColor: 'rgba(220, 53, 69, 0.1)',
                    tension: 0.4,
                    fill: true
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
                                return dashboard.formatCurrency(value);
                            }
                        }
                    }
                }
            }
        });
    }

    createExpenseBreakdownChart() {
        const ctx = document.getElementById('expense-breakdown-chart');
        if (!ctx) return;

        this.charts.expenseBreakdown = new Chart(ctx, {
            type: 'doughnut',
            data: {
                labels: ['Salaries', 'Rent', 'Utilities', 'Marketing', 'R&D', 'Other'],
                datasets: [{
                    data: [0, 0, 0, 0, 0, 0],
                    backgroundColor: [
                        '#007bff', '#28a745', '#ffc107', '#dc3545', 
                        '#6f42c1', '#fd7e14'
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

    // Dashboard Updates
    updateDashboard() {
        this.updateFinancialMetrics();
        this.updateCharts();
        this.updateRecentTransactions();
    }

    updateFinancialMetrics() {
        const totalRevenue = this.calculateTotalRevenue();
        const totalExpenses = this.calculateTotalExpenses();
        const netProfit = totalRevenue - totalExpenses;
        const taxSavings = this.calculateTaxSavings();

        document.getElementById('total-revenue').textContent = this.formatCurrency(totalRevenue);
        document.getElementById('total-expenses').textContent = this.formatCurrency(totalExpenses);
        document.getElementById('net-profit').textContent = this.formatCurrency(netProfit);
        document.getElementById('tax-savings').textContent = this.formatCurrency(taxSavings);
    }

    updateCharts() {
        if (this.charts.revenueExpense) {
            const revenueData = this.getMonthlyRevenueData();
            const expenseData = this.getMonthlyExpenseData();
            
            this.charts.revenueExpense.data.datasets[0].data = revenueData;
            this.charts.revenueExpense.data.datasets[1].data = expenseData;
            this.charts.revenueExpense.update();
        }

        if (this.charts.expenseBreakdown) {
            const expenseBreakdown = this.getExpenseBreakdownData();
            this.charts.expenseBreakdown.data.datasets[0].data = expenseBreakdown;
            this.charts.expenseBreakdown.update();
        }
    }

    updateRecentTransactions() {
        const tbody = document.getElementById('recent-transactions-tbody');
        if (!tbody) return;

        const recentTransactions = this.getRecentTransactions(5);
        
        if (recentTransactions.length === 0) {
            tbody.innerHTML = `
                <tr>
                    <td colspan="6" class="text-center text-muted">
                        No transactions yet. Start by entering financial data or load sample data.
                    </td>
                </tr>
            `;
            return;
        }

        tbody.innerHTML = '';
        recentTransactions.forEach(transaction => {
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
                    <span class="badge bg-secondary">${transaction.category}</span>
                </td>
                <td class="${transaction.type === 'income' ? 'text-success' : 'text-danger'}">
                    ${this.formatCurrency(transaction.amount)}
                </td>
                <td>
                    <span class="badge bg-success">Completed</span>
                </td>
            `;
            tbody.appendChild(row);
        });
    }

    // Data Calculations
    calculateTotalRevenue() {
        return this.financialData.transactions
            .filter(t => t.type === 'income')
            .reduce((sum, t) => sum + t.amount, 0);
    }

    calculateTotalExpenses() {
        return this.financialData.transactions
            .filter(t => t.type === 'expense')
            .reduce((sum, t) => sum + t.amount, 0);
    }

    calculateTaxSavings() {
        let totalSavings = 0;
        const taxRate = this.businessProfile.businessType === 'corporation' ? 0.25 : 0.30;

        this.financialData.transactions.forEach(transaction => {
            if (transaction.type === 'expense' && transaction.taxExemptions) {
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
            }
        });

        return totalSavings;
    }

    getMonthlyRevenueData() {
        const months = this.getLast6Months();
        return months.map((_, index) => {
            const month = (new Date().getMonth() - 5 + index + 12) % 12;
            const year = new Date().getFullYear() - Math.floor((5 - index) / 12);
            return this.calculateMonthlyRevenue(month, year);
        });
    }

    getMonthlyExpenseData() {
        const months = this.getLast6Months();
        return months.map((_, index) => {
            const month = (new Date().getMonth() - 5 + index + 12) % 12;
            const year = new Date().getFullYear() - Math.floor((5 - index) / 12);
            return this.calculateMonthlyExpenses(month, year);
        });
    }

    getExpenseBreakdownData() {
        const categories = ['Salaries', 'Rent', 'Utilities', 'Marketing', 'R&D', 'Other'];
        return categories.map(category => 
            this.calculateExpensesByCategory(category)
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

    calculateExpensesByCategory(category) {
        return this.financialData.transactions
            .filter(t => t.type === 'expense' && t.category === category)
            .reduce((sum, t) => sum + t.amount, 0);
    }

    getRecentTransactions(limit = 5) {
        return this.financialData.transactions
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, limit);
    }

    // Utility Methods
    getLast6Months() {
        const months = [];
        const currentDate = new Date();
        for (let i = 5; i >= 0; i--) {
            const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
            months.push(date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }));
        }
        return months;
    }

    formatDate(dateString) {
        return new Date(dateString).toLocaleDateString('en-IN', {
            year: 'numeric',
            month: 'short',
            day: 'numeric'
        });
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

    // Report Generation
    generateFinancialReport() {
        const report = this.createFinancialReport();
        const blob = new Blob([report], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `financial-report-${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showMessage('Financial report downloaded successfully!', 'success');
    }

    createFinancialReport() {
        const currentDate = new Date().toLocaleDateString();
        const profile = this.businessProfile;
        
        let report = `Virtual CFO Dashboard - Financial Report\n`;
        report += `Generated on: ${currentDate}\n`;
        report += `Company: ${profile.companyName}\n`;
        report += `Industry: ${profile.industry}\n`;
        report += `Business Type: ${profile.businessType}\n\n`;
        
        report += `FINANCIAL SUMMARY\n`;
        report += `=================\n\n`;
        
        const totalRevenue = this.calculateTotalRevenue();
        const totalExpenses = this.calculateTotalExpenses();
        const netProfit = totalRevenue - totalExpenses;
        const taxSavings = this.calculateTaxSavings();
        
        report += `Total Revenue: ${this.formatCurrency(totalRevenue)}\n`;
        report += `Total Expenses: ${this.formatCurrency(totalExpenses)}\n`;
        report += `Net Profit: ${this.formatCurrency(netProfit)}\n`;
        report += `Tax Savings: ${this.formatCurrency(taxSavings)}\n\n`;
        
        report += `RECENT TRANSACTIONS\n`;
        report += `==================\n\n`;
        
        const recentTransactions = this.getRecentTransactions(10);
        recentTransactions.forEach(transaction => {
            report += `${this.formatDate(transaction.date)} - ${transaction.type.toUpperCase()} - ${transaction.description} - ${this.formatCurrency(transaction.amount)}\n`;
        });
        
        return report;
    }

    // Notifications
    setupNotifications() {
        // Initialize notification system
        this.notifications = [];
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

// Initialize the dashboard when the page loads
let dashboard;
document.addEventListener('DOMContentLoaded', () => {
    dashboard = new VirtualCFODashboard();
});

// Export for global access
window.VirtualCFODashboard = VirtualCFODashboard;
