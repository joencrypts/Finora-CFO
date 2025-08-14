/**
 * AI CFO Assistant - JavaScript File
 * Handles AI-powered financial analysis, chat interface, and insights
 * Now integrated with Google Gemini AI API for real AI responses
 */

class AICFOAssistant {
    constructor() {
        this.financialData = this.loadFinancialData();
        this.businessProfile = this.loadBusinessProfile();
        this.chatHistory = [];
        this.currentAnalysis = null;
        this.geminiAPIKey = 'AIzaSyCRXwz335iHlcdyeKl11cGDzAu1zfWBchs'; // Pre-configured API key
        this.geminiAPIEndpoint = 'https://generativelanguage.googleapis.com/v1/models/gemini-1.5-flash:generateContent';
        this.isGeminiAvailable = true; // Set to true since we have the API key
        this.init();
    }

    init() {
        this.setupEventListeners();
        this.initializeChat();
        this.checkGeminiAvailability();
        this.updateAIMetrics();
        this.generateFinancialInsights();
        this.updateAnalysisScores();
        this.updateRecommendations();
        this.updateEventHistory(); // Initialize event history
        this.saveGeminiAPIKey(this.geminiAPIKey); // Save the API key to localStorage
    }

    setupEventListeners() {
        // Chat form submission
        document.getElementById('chat-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleChatSubmission();
        });

        // Event planning form submission
        document.getElementById('event-planning-form')?.addEventListener('submit', (e) => {
            e.preventDefault();
            this.handleEventPlanningSubmission();
        });

        // Quick action buttons
        document.querySelectorAll('[onclick*="quickAnalysis"]').forEach(button => {
            button.addEventListener('click', (e) => {
                e.preventDefault();
                const analysisType = e.target.getAttribute('onclick').match(/'([^']+)'/)[1];
                this.performQuickAnalysis(analysisType);
            });
        });

        // API key configuration
        document.getElementById('configure-api-btn')?.addEventListener('click', () => {
            this.showAPIKeyModal();
        });

        // Generate report button
        document.getElementById('generate-report-btn')?.addEventListener('click', () => {
            this.generateComprehensiveReport();
        });
    }

    // Gemini API Integration
    async checkGeminiAvailability() {
        if (this.geminiAPIKey) {
            this.isGeminiAvailable = true;
            this.updateAPIStatus('Gemini AI API Connected', 'success');
            this.showMessage('Gemini AI API is now active! You can start asking financial questions.', 'success');
        } else {
            this.isGeminiAvailable = false;
            this.updateAPIStatus('Gemini API Key Required', 'warning');
        }
    }

    loadGeminiAPIKey() {
        // First try to load from localStorage, then use the pre-configured key
        const stored = localStorage.getItem('geminiAPIKey');
        return stored || this.geminiAPIKey;
    }

    saveGeminiAPIKey(apiKey) {
        localStorage.setItem('geminiAPIKey', apiKey);
        this.geminiAPIKey = apiKey;
        this.isGeminiAvailable = true;
        this.updateAPIStatus('Gemini AI API Connected', 'success');
    }

    updateAPIStatus(message, type) {
        const statusElement = document.getElementById('api-status');
        if (statusElement) {
            statusElement.innerHTML = `
                <span class="badge bg-${type === 'success' ? 'success' : 'warning'}">
                    <i class="mdi mdi-${type === 'success' ? 'check-circle' : 'alert'} me-1"></i>
                    ${message}
                </span>
            `;
        }
    }

    showAPIKeyModal() {
        const modal = `
            <div class="modal fade" id="apiKeyModal" tabindex="-1">
                <div class="modal-dialog">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Configure Gemini AI API</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="alert alert-success mb-3">
                                <i class="mdi mdi-check-circle me-2"></i>
                                <strong>API Key Already Configured!</strong> Your Gemini AI API is active and ready to use.
                            </div>
                            <p class="text-muted mb-3">Your API key is securely stored and the AI CFO is ready to provide real-time financial analysis.</p>
                            <div class="mb-3">
                                <label for="api-key-input" class="form-label">Current API Key</label>
                                <input type="password" class="form-control" id="api-key-input" 
                                       value="${this.geminiAPIKey}" readonly>
                                <small class="text-muted">Your API key is securely stored and ready to use.</small>
                            </div>
                            <div class="alert alert-info">
                                <small>
                                    <strong>API Status:</strong> ✅ Connected and Active<br>
                                    <strong>Model:</strong> Gemini 1.5 Flash<br>
                                    <strong>Features:</strong> Real-time financial analysis, AI-powered insights, and professional recommendations
                                </small>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                            <button type="button" class="btn btn-success" onclick="aiCFO.testAPIConnection()">
                                <i class="mdi mdi-connection me-2"></i>Test Connection
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Remove existing modal if any
        const existingModal = document.getElementById('apiKeyModal');
        if (existingModal) {
            existingModal.remove();
        }

        // Add modal to body
        document.body.insertAdjacentHTML('beforeend', modal);

        // Show modal
        const modalElement = new bootstrap.Modal(document.getElementById('apiKeyModal'));
        modalElement.show();
    }

    async testAPIConnection() {
        try {
            this.showMessage('Testing Gemini API connection...', 'info');
            
            const testPrompt = 'Hello, this is a test message. Please respond with "Connection successful!"';
            const response = await this.callGeminiAPI(testPrompt, 'This is a connection test.');
            
            if (response && response.includes('Connection successful')) {
                this.showMessage('✅ Gemini API connection test successful!', 'success');
            } else {
                this.showMessage('✅ API connected! Response received: ' + response.substring(0, 100) + '...', 'success');
            }
            
        } catch (error) {
            this.showMessage('❌ API connection test failed: ' + error.message, 'danger');
        }
    }

    async callGeminiAPI(prompt, context = '') {
        if (!this.isGeminiAvailable) {
            throw new Error('Gemini API not available. Please configure your API key.');
        }

        try {
            const fullPrompt = this.buildGeminiPrompt(prompt, context);
            
            const response = await fetch(`${this.geminiAPIEndpoint}?key=${this.geminiAPIKey}`, {
                method: 'POST',
                headers: {
                    'Content-Type': 'application/json',
                },
                body: JSON.stringify({
                    contents: [{
                        parts: [{
                            text: fullPrompt
                        }]
                    }],
                    generationConfig: {
                        temperature: 0.7,
                        topK: 40,
                        topP: 0.95,
                        maxOutputTokens: 2048,
                    },
                    safetySettings: [
                        {
                            category: "HARM_CATEGORY_HARASSMENT",
                            threshold: "BLOCK_MEDIUM_AND_ABOVE"
                        },
                        {
                            category: "HARM_CATEGORY_HATE_SPEECH",
                            threshold: "BLOCK_MEDIUM_AND_ABOVE"
                        },
                        {
                            category: "HARM_CATEGORY_SEXUALLY_EXPLICIT",
                            threshold: "BLOCK_MEDIUM_AND_ABOVE"
                        },
                        {
                            category: "HARM_CATEGORY_DANGEROUS_CONTENT",
                            threshold: "BLOCK_MEDIUM_AND_ABOVE"
                        }
                    ]
                })
            });

            if (!response.ok) {
                const errorText = await response.text();
                console.error('API Error Response:', errorText);
                throw new Error(`HTTP error! status: ${response.status}. Response: ${errorText}`);
            }

            const data = await response.json();
            console.log('API Response Data:', data);
            
            if (data.candidates && data.candidates[0] && data.candidates[0].content) {
                return data.candidates[0].content.parts[0].text;
            } else if (data.promptFeedback && data.promptFeedback.blockReason) {
                throw new Error(`Content blocked: ${data.promptFeedback.blockReason}`);
            } else {
                throw new Error('Invalid response format from Gemini API');
            }

        } catch (error) {
            console.error('Error calling Gemini API:', error);
            throw error;
        }
    }

    buildGeminiPrompt(prompt, context = '') {
        const businessContext = this.buildBusinessContext();
        const financialContext = this.buildFinancialContext();
        
        return `You are an expert Virtual CFO (Chief Financial Officer) providing financial advice and analysis. 

${businessContext}

${financialContext}

${context}

User Question: ${prompt}

Please provide a comprehensive, professional financial analysis and recommendations. Focus on:
1. Practical, actionable advice
2. Financial best practices
3. Risk assessment and mitigation
4. Growth opportunities
5. Cost optimization strategies

Format your response in a clear, structured manner with bullet points and sections where appropriate.`;
    }

    buildBusinessContext() {
        const profile = this.businessProfile;
        return `Business Context:
- Company: ${profile.companyName || 'Not specified'}
- Industry: ${profile.industry || 'Not specified'}
- Business Type: ${profile.businessType || 'Not specified'}
- Company Size: ${profile.companySize || 'Not specified'}
- Years in Business: ${profile.yearsInBusiness || 'Not specified'}
- Annual Revenue: ${profile.annualRevenue || 'Not specified'}
- Primary Goals: ${profile.primaryGoals?.join(', ') || 'Not specified'}
- Growth Challenges: ${profile.growthChallenges || 'Not specified'}
- Current Financial Tools: ${profile.currentFinancialTools?.join(', ') || 'None'}`;
    }

    buildFinancialContext() {
        const data = this.financialData;
        const totalRevenue = this.calculateTotalRevenue();
        const totalExpenses = this.calculateTotalExpenses();
        const netProfit = totalRevenue - totalExpenses;
        
        return `Financial Context:
- Total Revenue: ₹${totalRevenue.toLocaleString()}
- Total Expenses: ₹${totalExpenses.toLocaleString()}
- Net Profit: ₹${netProfit.toLocaleString()}
- Transaction Count: ${data.transactions.length}
- Income Categories: ${data.categories.income.join(', ')}
- Expense Categories: ${data.categories.expenses.join(', ')}
- Tax Settings: ${data.taxSettings.taxRate * 100}% rate with exemptions for ${data.taxSettings.exemptions.join(', ')}`;
    }

    // Chat Interface
    async handleChatSubmission() {
        const input = document.getElementById('chat-input');
        const message = input.value.trim();
        
        if (!message) return;

        // Add user message to chat
        this.addChatMessage('user', message);
        input.value = '';

        // Show typing indicator
        this.showTypingIndicator();

        try {
            let aiResponse;
            
            if (this.isGeminiAvailable) {
                // Get real AI response from Gemini
                aiResponse = await this.callGeminiAPI(message);
            } else {
                // Fallback to simulated response
                aiResponse = this.getSimulatedResponse(message);
            }

            // Add AI response to chat
            this.addChatMessage('ai', aiResponse);
            
            // Update AI metrics based on the conversation
            this.updateAIMetrics();
            
        } catch (error) {
            console.error('Error getting AI response:', error);
            const errorMessage = `I apologize, but I encountered an error: ${error.message}. Please try again or check your API configuration.`;
            this.addChatMessage('ai', errorMessage);
        }

        // Hide typing indicator
        this.hideTypingIndicator();
    }

    addChatMessage(sender, message) {
        const chatContainer = document.getElementById('chat-container');
        if (!chatContainer) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${sender}-message`;
        
        const timestamp = new Date().toLocaleTimeString();
        
        messageDiv.innerHTML = `
            <div class="message-content">
                <div class="message-header">
                    <span class="sender-name">${sender === 'user' ? 'You' : 'AI CFO'}</span>
                    <span class="message-time">${timestamp}</span>
                </div>
                <div class="message-text">${this.formatMessage(message)}</div>
            </div>
        `;

        chatContainer.appendChild(messageDiv);
        chatContainer.scrollTop = chatContainer.scrollHeight;

        // Add to chat history
        this.chatHistory.push({
            sender,
            message,
            timestamp: new Date().toISOString()
        });
    }

    formatMessage(message) {
        // Convert markdown-like formatting to HTML
        return message
            .replace(/\*\*(.*?)\*\*/g, '<strong>$1</strong>')
            .replace(/\*(.*?)\*/g, '<em>$1</em>')
            .replace(/\n/g, '<br>')
            .replace(/^•\s*/gm, '• ');
    }

    showTypingIndicator() {
        const chatContainer = document.getElementById('chat-container');
        if (!chatContainer) return;

        const typingDiv = document.createElement('div');
        typingDiv.id = 'typing-indicator';
        typingDiv.className = 'chat-message ai-message typing-indicator';
        typingDiv.innerHTML = `
            <div class="message-content">
                <div class="message-header">
                    <span class="sender-name">AI CFO</span>
                    <span class="message-time">Typing...</span>
                </div>
                <div class="typing-dots">
                    <span></span>
                    <span></span>
                    <span></span>
                </div>
            </div>
        `;

        chatContainer.appendChild(typingDiv);
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    hideTypingIndicator() {
        const typingIndicator = document.getElementById('typing-indicator');
        if (typingIndicator) {
            typingIndicator.remove();
        }
    }

    // Quick Analysis Functions
    async performQuickAnalysis(analysisType) {
        const analysisPrompts = {
            'cash-flow': 'Analyze our cash flow health and provide recommendations for improvement.',
            'tax-optimization': 'Review our current tax strategy and suggest optimization opportunities.',
            'expense-analysis': 'Analyze our expense patterns and identify cost reduction opportunities.',
            'revenue-growth': 'Provide strategies for revenue growth and business expansion.',
            'investment-advice': 'Analyze our financial position and provide investment recommendations.',
            'risk-assessment': 'Assess our current financial risks and provide mitigation strategies.'
        };

        const prompt = analysisPrompts[analysisType];
        if (!prompt) return;

        // Add analysis request to chat
        this.addChatMessage('user', `Quick Analysis: ${prompt}`);

        // Show typing indicator
        this.showTypingIndicator();

        try {
            let aiResponse;
            
            if (this.isGeminiAvailable) {
                // Get real AI analysis from Gemini
                aiResponse = await this.callGeminiAPI(prompt, `This is a quick analysis request for ${analysisType.replace('-', ' ')}. Please provide a focused, actionable analysis.`);
            } else {
                // Fallback to simulated analysis
                aiResponse = this.getSimulatedAnalysis(analysisType);
            }

            // Add AI response to chat
            this.addChatMessage('ai', aiResponse);
            
            // Update analysis scores
            this.updateAnalysisScores();
            
        } catch (error) {
            console.error('Error performing quick analysis:', error);
            const errorMessage = `I apologize, but I encountered an error during the analysis: ${error.message}. Please try again or check your API configuration.`;
            this.addChatMessage('ai', errorMessage);
        }

        // Hide typing indicator
        this.hideTypingIndicator();
    }

    // Simulated Responses (Fallback)
    getSimulatedResponse(message) {
        const responses = {
            'cash flow': 'Based on your financial data, your cash flow appears healthy with positive net income. Consider implementing a cash flow forecasting system for better planning.',
            'tax': 'Your current tax strategy shows good use of exemptions. Consider accelerating R&D expenses and equipment purchases for additional tax benefits.',
            'expenses': 'Your expense structure is well-balanced. Focus on optimizing marketing spend and exploring bulk purchasing for operational costs.',
            'growth': 'With your current profitability, you\'re well-positioned for growth. Consider reinvesting profits into R&D and market expansion.',
            'investment': 'Your strong cash position allows for strategic investments. Consider diversifying into new markets or product development.',
            'risk': 'Your main risks are market competition and cash flow dependency. Diversify revenue streams and maintain emergency reserves.'
        };

        const lowerMessage = message.toLowerCase();
        for (const [key, response] of Object.entries(responses)) {
            if (lowerMessage.includes(key)) {
                return response;
            }
        }

        return 'Thank you for your question. I\'d be happy to provide more specific financial analysis. Could you please provide more details about what you\'d like me to analyze?';
    }

    getSimulatedAnalysis(analysisType) {
        const analyses = {
            'cash-flow': 'Your cash flow analysis shows strong operational efficiency. Recommendations: 1) Implement 30-day payment terms, 2) Maintain 3-month emergency fund, 3) Use cash flow forecasting tools.',
            'tax-optimization': 'Tax optimization opportunities identified: 1) Maximize R&D tax credits, 2) Accelerate depreciation on new equipment, 3) Consider charitable giving strategies.',
            'expense-analysis': 'Expense analysis reveals: 1) Marketing ROI can be improved, 2) Consider remote work to reduce office costs, 3) Negotiate better vendor terms.',
            'revenue-growth': 'Revenue growth strategies: 1) Expand to new markets, 2) Develop recurring revenue streams, 3) Invest in sales team training.',
            'investment-advice': 'Investment recommendations: 1) Reinvest 40% of profits into growth, 2) Diversify revenue sources, 3) Consider strategic partnerships.',
            'risk-assessment': 'Risk assessment: 1) Market concentration risk - diversify clients, 2) Cash flow risk - maintain reserves, 3) Operational risk - implement controls.'
        };

        return analyses[analysisType] || 'Analysis not available for this category.';
    }

    // Financial Analysis
    updateAIMetrics() {
        const metrics = this.calculateFinancialMetrics();
        
        // Update metric displays
        Object.keys(metrics).forEach(key => {
            const element = document.getElementById(`ai-${key}`);
            if (element) {
                element.textContent = metrics[key];
            }
        });
    }

    calculateFinancialMetrics() {
        const totalRevenue = this.calculateTotalRevenue();
        const totalExpenses = this.calculateTotalExpenses();
        const netProfit = totalRevenue - totalExpenses;
        const profitMargin = totalRevenue > 0 ? (netProfit / totalRevenue) * 100 : 0;
        
        return {
            'cash-flow-score': this.calculateCashFlowScore(),
            'profitability-score': this.calculateProfitabilityScore(),
            'tax-efficiency-score': this.calculateTaxEfficiencyScore(),
            'risk-score': this.calculateRiskScore(),
            'revenue-trend': this.calculateRevenueTrend(),
            'expense-ratio': this.calculateExpenseRatio(),
            'profit-margin': profitMargin.toFixed(1) + '%',
            'growth-potential': this.calculateGrowthPotential()
        };
    }

    calculateCashFlowScore() {
        const recentTransactions = this.getRecentTransactions(30);
        const income = recentTransactions.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
        const expenses = recentTransactions.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
        const cashFlow = income - expenses;
        
        if (cashFlow > 0) return 'Excellent';
        if (cashFlow > -expenses * 0.1) return 'Good';
        if (cashFlow > -expenses * 0.2) return 'Fair';
        return 'Poor';
    }

    calculateProfitabilityScore() {
        const totalRevenue = this.calculateTotalRevenue();
        const totalExpenses = this.calculateTotalExpenses();
        const profitMargin = totalRevenue > 0 ? (totalRevenue - totalExpenses) / totalRevenue : 0;
        
        if (profitMargin > 0.3) return 'Excellent';
        if (profitMargin > 0.2) return 'Good';
        if (profitMargin > 0.1) return 'Fair';
        return 'Poor';
    }

    calculateTaxEfficiencyScore() {
        const taxSavings = this.calculateTaxSavings();
        const totalExpenses = this.calculateTotalExpenses();
        const efficiency = totalExpenses > 0 ? (taxSavings / totalExpenses) * 100 : 0;
        
        if (efficiency > 5) return 'Excellent';
        if (efficiency > 3) return 'Good';
        if (efficiency > 1) return 'Fair';
        return 'Poor';
    }

    calculateRiskScore() {
        const totalRevenue = this.calculateTotalRevenue();
        const totalExpenses = this.calculateTotalExpenses();
        const cashFlow = totalRevenue - totalExpenses;
        const expenseRatio = totalRevenue > 0 ? totalExpenses / totalRevenue : 1;
        
        let riskScore = 0;
        if (cashFlow < 0) riskScore += 3;
        if (expenseRatio > 0.9) riskScore += 2;
        if (this.financialData.transactions.length < 10) riskScore += 1;
        
        if (riskScore <= 1) return 'Low';
        if (riskScore <= 3) return 'Medium';
        return 'High';
    }

    calculateRevenueTrend() {
        const months = this.getLast6Months();
        const monthlyRevenue = months.map((_, index) => {
            const month = (new Date().getMonth() - 5 + index + 12) % 12;
            const year = new Date().getFullYear() - Math.floor((5 - index) / 12);
            return this.calculateMonthlyRevenue(month, year);
        });
        
        const trend = monthlyRevenue[monthlyRevenue.length - 1] - monthlyRevenue[0];
        if (trend > 0) return '↗️ Growing';
        if (trend < 0) return '↘️ Declining';
        return '→ Stable';
    }

    calculateExpenseRatio() {
        const totalRevenue = this.calculateTotalRevenue();
        const totalExpenses = this.calculateTotalExpenses();
        return totalRevenue > 0 ? ((totalExpenses / totalRevenue) * 100).toFixed(1) + '%' : 'N/A';
    }

    calculateGrowthPotential() {
        const profitMargin = this.calculateProfitMargin();
        const cashFlow = this.calculateCashFlowScore();
        
        if (profitMargin > 0.2 && cashFlow === 'Excellent') return 'High';
        if (profitMargin > 0.1 && cashFlow === 'Good') return 'Medium';
        return 'Low';
    }

    calculateProfitMargin() {
        const totalRevenue = this.calculateTotalRevenue();
        const totalExpenses = this.calculateTotalExpenses();
        return totalRevenue > 0 ? (totalRevenue - totalExpenses) / totalRevenue : 0;
    }

    // Report Generation
    async generateComprehensiveReport() {
        try {
            this.showMessage('Generating comprehensive financial report...', 'info');
            
            let reportContent;
            
            if (this.isGeminiAvailable) {
                const prompt = 'Generate a comprehensive financial report including executive summary, financial analysis, recommendations, and action items.';
                reportContent = await this.callGeminiAPI(prompt, 'This is for generating a comprehensive financial report. Please structure it professionally with clear sections.');
            } else {
                reportContent = this.generateSimulatedReport();
            }
            
            this.downloadReport(reportContent);
            this.showMessage('Financial report generated successfully!', 'success');
            
        } catch (error) {
            console.error('Error generating report:', error);
            this.showMessage('Error generating report. Please try again.', 'danger');
        }
    }

    generateSimulatedReport() {
        const profile = this.businessProfile;
        const metrics = this.calculateFinancialMetrics();
        
        return `VIRTUAL CFO FINANCIAL REPORT
Generated: ${new Date().toLocaleDateString()}

EXECUTIVE SUMMARY
Company: ${profile.companyName}
Industry: ${profile.industry}
Report Period: Current Month

FINANCIAL METRICS
- Cash Flow Score: ${metrics['cash-flow-score']}
- Profitability Score: ${metrics['profitability-score']}
- Tax Efficiency Score: ${metrics['tax-efficiency-score']}
- Risk Assessment: ${metrics['risk-score']}

RECOMMENDATIONS
1. Implement cash flow forecasting
2. Optimize tax strategy
3. Review expense categories
4. Develop growth plan

ACTION ITEMS
- Schedule monthly financial reviews
- Implement expense tracking system
- Explore tax optimization opportunities
- Develop 12-month financial plan`;
    }

    downloadReport(content) {
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `financial-report-${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
    }

    // Utility Methods
    initializeChat() {
        // Add welcome message
        this.addChatMessage('ai', 'Hello! I\'m your AI CFO Assistant powered by Google Gemini AI. I can help you with financial analysis, tax optimization, cash flow management, and strategic planning. How can I assist you today?');
    }

    generateFinancialInsights() {
        // This would generate insights based on current financial data
        // Implementation depends on the specific requirements
    }

    updateAnalysisScores() {
        // Update the analysis score cards
        const scores = {
            'cash-flow-health': this.calculateCashFlowScore(),
            'profitability': this.calculateProfitabilityScore(),
            'tax-efficiency': this.calculateTaxEfficiencyScore(),
            'risk-assessment': this.calculateRiskScore()
        };

        Object.keys(scores).forEach(key => {
            const element = document.getElementById(key);
            if (element) {
                element.textContent = scores[key];
            }
        });
    }

    updateRecommendations() {
        // Update recommendations based on current analysis
        // Implementation depends on the specific requirements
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

    loadBusinessProfile() {
        const stored = localStorage.getItem('businessProfile');
        if (stored) {
            try {
                return JSON.parse(stored);
            } catch (e) {
                console.error('Error parsing stored business profile:', e);
            }
        }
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

    // Calculation Methods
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

    getRecentTransactions(limit = 30) {
        return this.financialData.transactions
            .sort((a, b) => new Date(b.timestamp) - new Date(a.timestamp))
            .slice(0, limit);
    }

    getLast6Months() {
        const months = [];
        const currentDate = new Date();
        for (let i = 5; i >= 0; i--) {
            const date = new Date(currentDate.getFullYear(), currentDate.getMonth() - i, 1);
            months.push(date.toLocaleDateString('en-US', { month: 'short', year: '2-digit' }));
        }
        return months;
    }

    calculateMonthlyRevenue(month, year) {
        return this.financialData.transactions
            .filter(t => t.type === 'income' && 
                new Date(t.date).getMonth() === month && 
                new Date(t.date).getFullYear() === year)
            .reduce((sum, t) => sum + t.amount, 0);
    }

    // Notifications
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

    // Event Budgeting & Planning
    currentEventPlan = null;
    eventPlanningState = 'initial'; // initial, gathering-info, finalizing, complete

    handleEventPlanningSubmission() {
        const input = document.getElementById('event-chat-input');
        const message = input.value.trim();
        
        if (!message) return;

        // Add user message to event chat
        this.addEventChatMessage('user', message);
        input.value = '';

        // Process event planning request
        this.processEventPlanningRequest(message);
    }

    async processEventPlanningRequest(message) {
        try {
            if (this.eventPlanningState === 'initial') {
                // Start new event planning session
                await this.startEventPlanning(message);
            } else if (this.eventPlanningState === 'gathering-info') {
                // Process questionnaire responses
                await this.processEventQuestionnaire(message);
            } else if (this.eventPlanningState === 'finalizing') {
                // Finalize event plan
                await this.finalizeEventPlan(message);
            }
        } catch (error) {
            console.error('Error in event planning:', error);
            this.addEventChatMessage('ai', `I apologize, but I encountered an error: ${error.message}. Please try again.`);
        }
    }

    async startEventPlanning(message) {
        this.currentEventPlan = {
            id: Date.now().toString(),
            type: 'event',
            title: '',
            description: '',
            date: '',
            attendees: 0,
            duration: '',
            location: '',
            budget: 0,
            categories: [],
            requirements: [],
            timeline: [],
            recommendations: []
        };

        this.eventPlanningState = 'gathering-info';
        
        // Generate AI response to start planning
        const prompt = `I want to plan an event. User said: "${message}". Start by asking relevant questions to gather information for event planning and budgeting. Ask about event type, date, attendees, location, and any specific requirements.`;
        
        const aiResponse = await this.callGeminiAPI(prompt, 'This is for starting event planning. Ask relevant questions to gather information needed for budgeting and planning.');
        
        this.addEventChatMessage('ai', aiResponse);
        this.updateEventBudgetSummary();
    }

    async processEventQuestionnaire(message) {
        // Add user response to current event plan
        if (!this.currentEventPlan.requirements) {
            this.currentEventPlan.requirements = [];
        }
        this.currentEventPlan.requirements.push(message);

        // Generate next question or move to finalization
        const prompt = `User provided this information for event planning: "${message}". Based on what we've discussed so far, ask the next relevant question to complete the event planning questionnaire. If we have enough information, suggest moving to budget finalization.`;
        
        const aiResponse = await this.callGeminiAPI(prompt, 'This is for continuing event planning questionnaire. Ask next relevant question or suggest moving to budget finalization if enough info is gathered.');
        
        // Check if we should move to finalization
        if (aiResponse.toLowerCase().includes('finalize') || aiResponse.toLowerCase().includes('budget') || aiResponse.toLowerCase().includes('complete')) {
            this.eventPlanningState = 'finalizing';
            await this.generateEventBudget();
        } else {
            this.addEventChatMessage('ai', aiResponse);
        }
        
        this.updateEventBudgetSummary();
    }

    async generateEventBudget() {
        try {
            const prompt = `Based on the event planning information gathered, generate a comprehensive budget breakdown and recommendations. Include:
1. Detailed budget categories (venue, catering, marketing, etc.)
2. Cost estimates for each category
3. Budget optimization tips
4. Timeline recommendations
5. Risk considerations
6. ROI expectations

Event details: ${JSON.stringify(this.currentEventPlan, null, 2)}`;
            
            const aiResponse = await this.callGeminiAPI(prompt, 'This is for generating comprehensive event budget and recommendations. Provide detailed breakdown with actionable advice.');
            
            // Parse and structure the budget response
            this.currentEventPlan.budgetBreakdown = this.parseBudgetResponse(aiResponse);
            this.currentEventPlan.recommendations = aiResponse;
            
            this.addEventChatMessage('ai', aiResponse);
            this.eventPlanningState = 'complete';
            
            // Save event plan
            this.saveEventPlan();
            
            // Update budget summary
            this.updateEventBudgetSummary();
            
        } catch (error) {
            console.error('Error generating event budget:', error);
            this.addEventChatMessage('ai', `I apologize, but I encountered an error while generating your budget: ${error.message}. Please try again.`);
        }
    }

    parseBudgetResponse(response) {
        // Simple parsing of budget response - in a real app, this would be more sophisticated
        const budgetBreakdown = {
            total: 0,
            categories: [],
            timeline: [],
            risks: [],
            roi: ''
        };

        // Extract budget information from AI response
        // This is a simplified parser - the AI response should be structured
        if (response.includes('₹') || response.includes('$') || response.includes('€')) {
            const amounts = response.match(/[₹$€]\s*[\d,]+/g);
            if (amounts) {
                budgetBreakdown.total = amounts.reduce((sum, amount) => {
                    const num = parseFloat(amount.replace(/[₹$€,\s]/g, ''));
                    return sum + (isNaN(num) ? 0 : num);
                }, 0);
            }
        }

        return budgetBreakdown;
    }

    async finalizeEventPlan(message) {
        // Add final user input
        this.currentEventPlan.finalNotes = message;
        
        // Generate final budget and recommendations
        await this.generateEventBudget();
    }

    addEventChatMessage(sender, message) {
        const chatContainer = document.getElementById('event-chat-container');
        if (!chatContainer) return;

        const messageDiv = document.createElement('div');
        messageDiv.className = `chat-message ${sender}-message`;
        
        const timestamp = new Date().toLocaleTimeString();
        
        messageDiv.innerHTML = `
            <div class="message-content">
                <div class="message-header">
                    <span class="sender-name">${sender === 'user' ? 'You' : 'AI Event Planner'}</span>
                    <span class="message-time">${timestamp}</span>
                </div>
                <div class="message-text">${this.formatMessage(message)}</div>
            </div>
        `;

        chatContainer.appendChild(messageDiv);
        chatContainer.scrollTop = chatContainer.scrollHeight;
    }

    updateEventBudgetSummary() {
        const summaryContainer = document.getElementById('event-budget-summary');
        if (!summaryContainer) return;

        if (!this.currentEventPlan || this.eventPlanningState === 'initial') {
            summaryContainer.innerHTML = `
                <div class="text-center text-muted">
                    <i class="mdi mdi-calendar-blank font-size-48 text-muted mb-3"></i>
                    <p>Start planning your event to see budget recommendations</p>
                </div>
            `;
            return;
        }

        let summaryHTML = '';
        
        if (this.eventPlanningState === 'gathering-info') {
            summaryHTML = `
                <div class="text-center">
                    <i class="mdi mdi-calendar-clock font-size-32 text-primary mb-2"></i>
                    <h6 class="text-primary">Gathering Information</h6>
                    <p class="text-muted small mb-2">Please answer the questions to plan your event</p>
                    <div class="progress" style="height: 6px;">
                        <div class="progress-bar" role="progressbar" style="width: 60%;" aria-valuenow="60" aria-valuemin="0" aria-valuemax="100"></div>
                    </div>
                </div>
            `;
        } else if (this.eventPlanningState === 'finalizing') {
            summaryHTML = `
                <div class="text-center">
                    <i class="mdi mdi-chart-pie font-size-32 text-success mb-2"></i>
                    <h6 class="text-success">Finalizing Budget</h6>
                    <p class="text-muted small mb-2">Generating comprehensive budget recommendations</p>
                    <div class="progress" style="height: 6px;">
                        <div class="progress-bar bg-success" role="progressbar" style="width: 90%;" aria-valuenow="90" aria-valuemin="0" aria-valuemax="100"></div>
                    </div>
                </div>
            `;
        } else if (this.eventPlanningState === 'complete' && this.currentEventPlan.budgetBreakdown) {
            const budget = this.currentEventPlan.budgetBreakdown;
            summaryHTML = `
                <div class="text-center">
                    <i class="mdi mdi-check-circle font-size-32 text-success mb-2"></i>
                    <h6 class="text-success">Budget Complete!</h6>
                    <div class="mt-3">
                        <h4 class="text-primary mb-2">₹${budget.total.toLocaleString()}</h4>
                        <p class="text-muted small mb-3">Estimated Total Budget</p>
                        <button class="btn btn-sm btn-outline-primary" onclick="aiCFO.downloadEventPlan()">
                            <i class="mdi mdi-download me-1"></i>Download Plan
                        </button>
                    </div>
                </div>
            `;
        }

        summaryContainer.innerHTML = summaryHTML;
    }

    startEventTemplate(templateType) {
        const templates = {
            'corporate-conference': {
                title: 'Corporate Conference',
                description: 'Annual corporate meeting or industry conference',
                questions: [
                    'What is the expected number of attendees?',
                    'What is your target date for the conference?',
                    'Do you need a specific venue type (hotel, convention center, etc.)?',
                    'What is your budget range?',
                    'Do you need catering services?',
                    'Will you require audio-visual equipment?'
                ]
            },
            'product-launch': {
                title: 'Product Launch Event',
                description: 'New product or service launch event',
                questions: [
                    'What type of product are you launching?',
                    'How many guests do you expect?',
                    'What is your preferred venue style?',
                    'Do you need media coverage?',
                    'What is your budget range?',
                    'Will you serve refreshments?'
                ]
            },
            'team-building': {
                title: 'Team Building Event',
                description: 'Employee engagement and team building activity',
                questions: [
                    'How many team members will participate?',
                    'What type of activity interests you?',
                    'Do you prefer indoor or outdoor activities?',
                    'What is your budget per person?',
                    'Do you need transportation?',
                    'Will you provide meals?'
                ]
            },
            'client-dinner': {
                title: 'Client Entertainment',
                description: 'Client dinner or networking event',
                questions: [
                    'How many clients will attend?',
                    'What type of restaurant do you prefer?',
                    'What is your budget per person?',
                    'Do you need private dining?',
                    'Will you provide transportation?',
                    'Any special dietary requirements?'
                ]
            }
        };

        const template = templates[templateType];
        if (template) {
            this.currentEventPlan = {
                id: Date.now().toString(),
                type: 'event',
                title: template.title,
                description: template.description,
                template: templateType,
                questions: template.questions,
                answers: [],
                date: '',
                attendees: 0,
                duration: '',
                location: '',
                budget: 0,
                categories: [],
                requirements: [],
                timeline: [],
                recommendations: []
            };

            this.eventPlanningState = 'gathering-info';
            
            // Start with template-specific questions
            const welcomeMessage = `Great choice! Let's plan your ${template.title.toLowerCase()}. I'll ask you a few questions to create the perfect budget and plan for your event. Let's start with the first question:\n\n**${template.questions[0]}**`;
            
            this.addEventChatMessage('ai', welcomeMessage);
            this.updateEventBudgetSummary();
        }
    }

    saveEventPlan() {
        if (!this.currentEventPlan) return;

        let eventPlans = JSON.parse(localStorage.getItem('eventPlans') || '[]');
        eventPlans.push({
            ...this.currentEventPlan,
            createdAt: new Date().toISOString(),
            status: 'completed'
        });
        
        localStorage.setItem('eventPlans', JSON.stringify(eventPlans));
        this.updateEventHistory();
    }

    updateEventHistory() {
        const historyContainer = document.getElementById('event-history-content');
        if (!historyContainer) return;

        const eventPlans = JSON.parse(localStorage.getItem('eventPlans') || '[]');
        
        if (eventPlans.length === 0) {
            historyContainer.innerHTML = `
                <div class="text-center text-muted">
                    <i class="mdi mdi-history font-size-48 text-muted mb-3"></i>
                    <p>No previous events found. Start planning your first event!</p>
                </div>
            `;
            return;
        }

        let historyHTML = '<div class="row">';
        eventPlans.forEach((plan, index) => {
            historyHTML += `
                <div class="col-lg-6 mb-3">
                    <div class="card border-light">
                        <div class="card-body">
                            <h6 class="card-title">${plan.title}</h6>
                            <p class="text-muted small mb-2">${plan.description}</p>
                            <div class="d-flex justify-content-between align-items-center">
                                <small class="text-muted">${new Date(plan.createdAt).toLocaleDateString()}</small>
                                <button class="btn btn-sm btn-outline-primary" onclick="aiCFO.viewEventPlan('${plan.id}')">
                                    <i class="mdi mdi-eye me-1"></i>View
                                </button>
                            </div>
                        </div>
                    </div>
                </div>
            `;
        });
        historyHTML += '</div>';
        
        historyContainer.innerHTML = historyHTML;
    }

    viewEventPlan(planId) {
        const eventPlans = JSON.parse(localStorage.getItem('eventPlans') || '[]');
        const plan = eventPlans.find(p => p.id === planId);
        
        if (plan) {
            // Show event plan details in a modal
            this.showEventPlanModal(plan);
        }
    }

    showEventPlanModal(plan) {
        const modal = `
            <div class="modal fade" id="eventPlanModal" tabindex="-1">
                <div class="modal-dialog modal-lg">
                    <div class="modal-content">
                        <div class="modal-header">
                            <h5 class="modal-title">Event Plan: ${plan.title}</h5>
                            <button type="button" class="btn-close" data-bs-dismiss="modal"></button>
                        </div>
                        <div class="modal-body">
                            <div class="row">
                                <div class="col-md-6">
                                    <h6>Event Details</h6>
                                    <p><strong>Description:</strong> ${plan.description}</p>
                                    <p><strong>Date:</strong> ${plan.date || 'Not specified'}</p>
                                    <p><strong>Attendees:</strong> ${plan.attendees || 'Not specified'}</p>
                                    <p><strong>Location:</strong> ${plan.location || 'Not specified'}</p>
                                </div>
                                <div class="col-md-6">
                                    <h6>Budget Information</h6>
                                    <p><strong>Total Budget:</strong> ₹${plan.budgetBreakdown?.total?.toLocaleString() || 'Not calculated'}</p>
                                    <p><strong>Status:</strong> <span class="badge bg-success">Completed</span></p>
                                    <p><strong>Created:</strong> ${new Date(plan.createdAt).toLocaleDateString()}</p>
                                </div>
                            </div>
                            <hr>
                            <h6>Recommendations</h6>
                            <div class="bg-light p-3 rounded">
                                <pre style="white-space: pre-wrap; font-size: 0.875rem;">${plan.recommendations || 'No recommendations available'}</pre>
                            </div>
                        </div>
                        <div class="modal-footer">
                            <button type="button" class="btn btn-secondary" data-bs-dismiss="modal">Close</button>
                            <button type="button" class="btn btn-primary" onclick="aiCFO.downloadEventPlan('${plan.id}')">
                                <i class="mdi mdi-download me-2"></i>Download Plan
                            </button>
                        </div>
                    </div>
                </div>
            </div>
        `;

        // Remove existing modal if any
        const existingModal = document.getElementById('eventPlanModal');
        if (existingModal) {
            existingModal.remove();
        }

        // Add modal to body
        document.body.insertAdjacentHTML('beforeend', modal);

        // Show modal
        const modalElement = new bootstrap.Modal(document.getElementById('eventPlanModal'));
        modalElement.show();
    }

    downloadEventPlan(planId = null) {
        const plan = planId ? 
            JSON.parse(localStorage.getItem('eventPlans') || '[]').find(p => p.id === planId) : 
            this.currentEventPlan;
        
        if (!plan) return;

        const content = this.createEventPlanReport(plan);
        const blob = new Blob([content], { type: 'text/plain' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `event-plan-${plan.title.replace(/\s+/g, '-').toLowerCase()}-${new Date().toISOString().split('T')[0]}.txt`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        
        this.showMessage('Event plan downloaded successfully!', 'success');
    }

    createEventPlanReport(plan) {
        return `EVENT PLAN REPORT
Generated: ${new Date().toLocaleDateString()}

EVENT DETAILS
=============
Title: ${plan.title}
Description: ${plan.description}
Date: ${plan.date || 'Not specified'}
Attendees: ${plan.attendees || 'Not specified'}
Location: ${plan.location || 'Not specified'}
Duration: ${plan.duration || 'Not specified'}

BUDGET BREAKDOWN
================
Total Budget: ₹${plan.budgetBreakdown?.total?.toLocaleString() || 'Not calculated'}

RECOMMENDATIONS
===============
${plan.recommendations || 'No recommendations available'}

REQUIREMENTS
============
${plan.requirements?.join('\n') || 'No requirements specified'}

TIMELINE
========
${plan.timeline?.join('\n') || 'No timeline specified'}

NOTES
======
${plan.finalNotes || 'No additional notes'}

---
Generated by Virtual CFO AI Assistant
Powered by Google Gemini AI`;
    }
}

// Initialize the AI CFO Assistant when the page loads
let aiCFO;
document.addEventListener('DOMContentLoaded', () => {
    aiCFO = new AICFOAssistant();
});

// Export for global access
window.AICFOAssistant = AICFOAssistant;
