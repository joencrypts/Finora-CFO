/**
 * Sample Financial Data for Virtual CFO Dashboard
 * This file contains realistic sample data to help users get started
 * Now includes INR currency support and business profile integration
 */

const SAMPLE_FINANCIAL_DATA = {
    transactions: [
        // Income Transactions - Current Month
        {
            id: "income_20241201_001",
            type: "income",
            description: "Software License Sales - Q4",
            amount: 250000.00, // ₹2.5 Lakhs
            category: "Sales",
            date: "2024-12-01",
            paymentMethod: "Bank Transfer",
            notes: "Q4 software license renewal revenue",
            taxExemptions: [],
            timestamp: "2024-12-01T09:00:00.000Z",
            hash: "hash_001",
            currency: "INR"
        },
        {
            id: "income_20241205_002",
            type: "income",
            description: "Consulting Services - Tech Solutions",
            amount: 150000.00, // ₹1.5 Lakhs
            category: "Services",
            date: "2024-12-05",
            paymentMethod: "Bank Transfer",
            notes: "Monthly consulting retainer for tech solutions",
            taxExemptions: [],
            timestamp: "2024-12-05T14:30:00.000Z",
            hash: "hash_002",
            currency: "INR"
        },
        {
            id: "income_20241210_003",
            type: "income",
            description: "Investment Dividend - Mutual Funds",
            amount: 25000.00, // ₹25,000
            category: "Investments",
            date: "2024-12-10",
            paymentMethod: "Bank Transfer",
            notes: "Quarterly dividend from mutual fund investments",
            taxExemptions: [],
            timestamp: "2024-12-10T11:15:00.000Z",
            hash: "hash_003",
            currency: "INR"
        },
        {
            id: "income_20241215_004",
            type: "income",
            description: "Support Contract Renewal",
            amount: 75000.00, // ₹75,000
            category: "Services",
            date: "2024-12-15",
            paymentMethod: "Bank Transfer",
            notes: "Annual support contract renewal for enterprise clients",
            taxExemptions: [],
            timestamp: "2024-12-15T16:45:00.000Z",
            hash: "hash_004",
            currency: "INR"
        },

        // Expense Transactions - Current Month
        {
            id: "expense_20241202_001",
            type: "expense",
            description: "Employee Salaries - December",
            amount: 800000.00, // ₹8 Lakhs
            category: "Salaries",
            date: "2024-12-02",
            paymentMethod: "Bank Transfer",
            notes: "Monthly salary payment for 8 employees",
            taxExemptions: [],
            timestamp: "2024-12-02T10:00:00.000Z",
            hash: "hash_005",
            currency: "INR"
        },
        {
            id: "expense_20241203_002",
            type: "expense",
            description: "Office Rent - Tech Park",
            amount: 120000.00, // ₹1.2 Lakhs
            category: "Rent",
            date: "2024-12-03",
            paymentMethod: "Bank Transfer",
            notes: "Monthly office rent for 2000 sq ft space",
            taxExemptions: [],
            timestamp: "2024-12-03T09:30:00.000Z",
            hash: "hash_006",
            currency: "INR"
        },
        {
            id: "expense_20241204_003",
            type: "expense",
            description: "Internet & Phone Services",
            amount: 15000.00, // ₹15,000
            category: "Utilities",
            date: "2024-12-04",
            paymentMethod: "Credit Card",
            notes: "High-speed internet and phone services for office",
            taxExemptions: [],
            timestamp: "2024-12-04T14:20:00.000Z",
            hash: "hash_007",
            currency: "INR"
        },
        {
            id: "expense_20241206_004",
            type: "expense",
            description: "Digital Marketing Campaign",
            amount: 50000.00, // ₹50,000
            category: "Marketing",
            date: "2024-12-06",
            paymentMethod: "Bank Transfer",
            notes: "Google Ads and social media marketing campaign",
            taxExemptions: [],
            timestamp: "2024-12-06T11:45:00.000Z",
            hash: "hash_008",
            currency: "INR"
        },
        {
            id: "expense_20241208_005",
            type: "expense",
            description: "R&D - AI Development Tools",
            amount: 100000.00, // ₹1 Lakh
            category: "R&D",
            date: "2024-12-08",
            paymentMethod: "Bank Transfer",
            notes: "AI development software licenses and tools",
            taxExemptions: ["R&D"],
            timestamp: "2024-12-08T15:30:00.000Z",
            hash: "hash_009",
            currency: "INR"
        },
        {
            id: "expense_20241212_006",
            type: "expense",
            description: "Professional Liability Insurance",
            amount: 45000.00, // ₹45,000
            category: "Insurance",
            date: "2024-12-12",
            paymentMethod: "Bank Transfer",
            notes: "Annual professional liability insurance premium",
            taxExemptions: [],
            timestamp: "2024-12-12T13:15:00.000Z",
            hash: "hash_010",
            currency: "INR"
        },
        {
            id: "expense_20241214_007",
            type: "expense",
            description: "Legal Consultation - Contract Review",
            amount: 35000.00, // ₹35,000
            category: "Legal",
            date: "2024-12-14",
            paymentMethod: "Bank Transfer",
            notes: "Legal consultation for client contract review",
            taxExemptions: [],
            timestamp: "2024-12-14T16:00:00.000Z",
            hash: "hash_011",
            currency: "INR"
        },
        {
            id: "expense_20241216_008",
            type: "expense",
            description: "Office Equipment - Laptops",
            amount: 200000.00, // ₹2 Lakhs
            category: "Other",
            date: "2024-12-16",
            paymentMethod: "Bank Transfer",
            notes: "New laptops for development team",
            taxExemptions: ["Equipment"],
            timestamp: "2024-12-16T10:30:00.000Z",
            hash: "hash_012",
            currency: "INR"
        },

        // Previous Month Transactions for Trend Analysis
        {
            id: "income_20241101_001",
            type: "income",
            description: "Software License Sales - November",
            amount: 220000.00, // ₹2.2 Lakhs
            category: "Sales",
            date: "2024-11-01",
            paymentMethod: "Bank Transfer",
            notes: "November software license sales",
            taxExemptions: [],
            timestamp: "2024-11-01T09:00:00.000Z",
            hash: "hash_013",
            currency: "INR"
        },
        {
            id: "expense_20241102_001",
            type: "expense",
            description: "Employee Salaries - November",
            amount: 800000.00, // ₹8 Lakhs
            category: "Salaries",
            date: "2024-11-02",
            paymentMethod: "Bank Transfer",
            notes: "Monthly salary payment for 8 employees",
            taxExemptions: [],
            timestamp: "2024-11-02T10:00:00.000Z",
            hash: "hash_014",
            currency: "INR"
        },
        {
            id: "expense_20241103_001",
            type: "expense",
            description: "Office Rent - November",
            amount: 120000.00, // ₹1.2 Lakhs
            category: "Rent",
            date: "2024-11-03",
            paymentMethod: "Bank Transfer",
            notes: "Monthly office rent",
            taxExemptions: [],
            timestamp: "2024-11-03T09:30:00.000Z",
            hash: "hash_015",
            currency: "INR"
        }
    ],
    categories: {
        income: ["Sales", "Services", "Investments", "Other Income"],
        expenses: ["Salaries", "Rent", "Utilities", "Marketing", "R&D", "Insurance", "Legal", "Other"]
    },
    taxSettings: {
        taxRate: 0.25, // 25% corporate tax rate
        exemptions: ["R&D", "Equipment", "Charitable Donations"]
    }
};

// Business Profile Data
const SAMPLE_BUSINESS_PROFILE = {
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

/**
 * Load sample financial data into localStorage
 */
function loadSampleData() {
    try {
        // Load financial data
        localStorage.setItem('virtualCFOData', JSON.stringify(SAMPLE_FINANCIAL_DATA));
        
        // Load business profile
        localStorage.setItem('businessProfile', JSON.stringify(SAMPLE_BUSINESS_PROFILE));
        
        // Show success message
        showToastMessage('Sample data loaded successfully! You can now explore all dashboard features.', 'success');
        
        // Refresh dashboard if available
        if (window.dashboard) {
            window.dashboard.updateDashboard();
        }
        
        // Refresh daily finance if available
        if (window.dailyFinance) {
            window.dailyFinance.updateSummaryStats();
            window.dailyFinance.loadRecentEntries();
        }
        
        // Refresh financial calendar if available
        if (window.financialCalendar) {
            window.financialCalendar.updateCalendar();
        }
        
        // Refresh AI CFO if available
        if (window.aiCFO) {
            window.aiCFO.updateAIMetrics();
        }
        
        console.log('Sample data loaded successfully');
        
    } catch (error) {
        console.error('Error loading sample data:', error);
        showToastMessage('Error loading sample data. Please try again.', 'danger');
    }
}

/**
 * Export current data as JSON file
 */
function exportSampleData() {
    try {
        const currentData = localStorage.getItem('virtualCFOData');
        const businessProfile = localStorage.getItem('businessProfile');
        
        if (!currentData) {
            showToastMessage('No data to export. Please load sample data first.', 'warning');
            return;
        }
        
        const exportData = {
            financialData: JSON.parse(currentData),
            businessProfile: businessProfile ? JSON.parse(businessProfile) : null,
            exportDate: new Date().toISOString(),
            exportSource: 'Virtual CFO Dashboard'
        };
        
        const dataStr = JSON.stringify(exportData, null, 2);
        const dataBlob = new Blob([dataStr], { type: 'application/json' });
        const url = URL.createObjectURL(dataBlob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `virtual-cfo-data-${new Date().toISOString().split('T')[0]}.json`;
        document.body.appendChild(link);
        link.click();
        document.body.removeChild(link);
        URL.revokeObjectURL(url);
        
        showToastMessage('Data exported successfully!', 'success');
        
    } catch (error) {
        console.error('Error exporting data:', error);
        showToastMessage('Error exporting data. Please try again.', 'danger');
    }
}

/**
 * Clear all data from localStorage
 */
function clearAllData() {
    if (confirm('Are you sure you want to clear all data? This action cannot be undone.')) {
        try {
            // Clear financial data
            localStorage.removeItem('virtualCFOData');
            
            // Clear business profile
            localStorage.removeItem('businessProfile');
            
            // Clear other related data
            localStorage.removeItem('auditTrail');
            localStorage.removeItem('preferredCurrency');
            
            // Show success message
            showToastMessage('All data cleared successfully!', 'success');
            
            // Refresh dashboard if available
            if (window.dashboard) {
                window.dashboard.updateDashboard();
            }
            
            // Refresh daily finance if available
            if (window.dailyFinance) {
                window.dailyFinance.updateSummaryStats();
                window.dailyFinance.loadRecentEntries();
            }
            
            // Refresh financial calendar if available
            if (window.financialCalendar) {
                window.financialCalendar.updateCalendar();
            }
            
            // Refresh AI CFO if available
            if (window.aiCFO) {
                window.aiCFO.updateAIMetrics();
            }
            
            console.log('All data cleared successfully');
            
        } catch (error) {
            console.error('Error clearing data:', error);
            showToastMessage('Error clearing data. Please try again.', 'danger');
        }
    }
}

/**
 * Show toast notification message
 */
function showToastMessage(message, type = 'info') {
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
    let toastContainer = document.getElementById('toast-container');
    if (!toastContainer) {
        toastContainer = document.createElement('div');
        toastContainer.id = 'toast-container';
        toastContainer.className = 'toast-container position-fixed top-0 end-0 p-3';
        toastContainer.style.zIndex = '9999';
        document.body.appendChild(toastContainer);
    }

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

/**
 * Get sample data summary for display
 */
function getSampleDataSummary() {
    const incomeTotal = SAMPLE_FINANCIAL_DATA.transactions
        .filter(t => t.type === 'income')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const expenseTotal = SAMPLE_FINANCIAL_DATA.transactions
        .filter(t => t.type === 'expense')
        .reduce((sum, t) => sum + t.amount, 0);
    
    const netProfit = incomeTotal - expenseTotal;
    
    return {
        totalIncome: incomeTotal,
        totalExpenses: expenseTotal,
        netProfit: netProfit,
        transactionCount: SAMPLE_FINANCIAL_DATA.transactions.length,
        incomeCount: SAMPLE_FINANCIAL_DATA.transactions.filter(t => t.type === 'income').length,
        expenseCount: SAMPLE_FINANCIAL_DATA.transactions.filter(t => t.type === 'expense').length
    };
}

/**
 * Check if sample data is already loaded
 */
function isSampleDataLoaded() {
    const currentData = localStorage.getItem('virtualCFOData');
    if (!currentData) return false;
    
    try {
        const data = JSON.parse(currentData);
        return data.transactions && data.transactions.length > 0;
    } catch (error) {
        return false;
    }
}

// Export functions for global access
window.loadSampleData = loadSampleData;
window.exportSampleData = exportSampleData;
window.clearAllData = clearAllData;
window.getSampleDataSummary = getSampleDataSummary;
window.isSampleDataLoaded = isSampleDataLoaded;
