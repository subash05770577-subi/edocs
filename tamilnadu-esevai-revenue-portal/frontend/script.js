// ==================== GLOBAL VARIABLES ====================
let currentLanguage = 'en';
let currentUser = null;
let translations = {};
let selectedCertificate = null;
// Base URL for API (change if backend runs on a different host/port)
const API_BASE = window.location.origin;

// Certificate Database - Revenue Department Standards
const certificateDatabase = {
    birth: {
        name: 'Birth Certificate',
        nameTa: 'பிறப்புச் சான்றிதழ்',
        purpose: 'Official proof of birth for school admission, passport, etc.',
        purposeTa: 'பள்ளி சேர்க்கை, பாஸ்போர்ட் போன்றவற்றுக்கான அதிகாரப்பூர்வ பிறப்புச் சான்று',
        department: 'Revenue Department',
        requiredDocs: [
            'Hospital Discharge Summary',
            'Parent Aadhar Card',
            'Doctor Certificate',
            'Birth Notification from Hospital'
        ]
    },
    death: {
        name: 'Death Certificate',
        nameTa: 'இறப்புச் சான்றிதழ்',
        purpose: 'Legal proof of death for property transfer, insurance claims',
        purposeTa: 'சொத்து பரிமாற்றம், காப்பீடு கோரிக்கைகளுக்கான சட்டப்பூர்வ இறப்புச் சான்று',
        department: 'Revenue Department',
        requiredDocs: [
            'Hospital Death Summary',
            'Doctor Certificate',
            'Witness Affidavit',
            'Deceased Person Photo'
        ]
    },
    income: {
        name: 'Income Certificate',
        nameTa: 'வருமானச் சான்றிதழ்',
        purpose: 'Proof of income for government schemes, education loans',
        purposeTa: 'அரசு திட்டங்கள், கல்விக் கடன்களுக்கான வருமானச் சான்று',
        department: 'Revenue Department',
        requiredDocs: [
            'Salary Slip (last 3 months)',
            'Employer Certificate',
            'Bank Statement (last 6 months)',
            'Ration Card',
            'Aadhar Card'
        ]
    },
    community: {
        name: 'Community Certificate',
        nameTa: 'சாதிச் சான்றிதழ்',
        purpose: 'Caste proof for education and job reservations',
        purposeTa: 'கல்வி மற்றும் வேலை இட ஒதுக்கீட்டிற்கான சாதிச் சான்று',
        department: 'Revenue Department',
        requiredDocs: [
            'Parent Community Certificate',
            'School Records',
            'Gazette Notification (if applicable)',
            'Aadhar Card',
            'Ration Card'
        ]
    },
    residence: {
        name: 'Residence Certificate',
        nameTa: 'குடியிருப்புச் சான்றிதழ்',
        purpose: 'Address proof for various government services',
        purposeTa: 'பல்வேறு அரசு சேவைகளுக்கான முகவரிச் சான்று',
        department: 'Revenue Department',
        requiredDocs: [
            'Aadhar Card',
            'Ration Card',
            'Electricity Bill (last 3 months)',
            'Voter ID',
            'Rental Agreement (if rented)'
        ]
    },
    chitta: {
        name: 'Chitta / Adangal',
        nameTa: 'சிட்டா / அடங்கல்',
        purpose: 'Land record copy for property transactions',
        purposeTa: 'சொத்து பரிவர்த்தனைகளுக்கான நிலப் பதிவு நகல்',
        department: 'Revenue Department',
        requiredDocs: [
            'Patta Copy',
            'Previous Chitta',
            'Land Tax Receipt',
            'Survey Number Details',
            'Aadhar Card'
        ]
    },
    patta: {
        name: 'Patta Transfer',
        nameTa: 'பட்டா மாற்றம்',
        purpose: 'Transfer land ownership through sale/gift/inheritance',
        purposeTa: 'விற்பனை/பரிசு/மரபுரிமை மூலம் நில உரிமையை மாற்றுதல்',
        department: 'Revenue Department',
        requiredDocs: [
            'Sale Deed / Gift Deed',
            'Previous Patta',
            'Encumbrance Certificate',
            'Chitta / Adangal',
            'Aadhar Card of both parties'
        ]
    },
    fmb: {
        name: 'FMB / Survey Sketch',
        nameTa: 'எஃப்.எம்.பி / அளவை வரைபடம்',
        purpose: 'Land measurement map for construction/boundary disputes',
        purposeTa: 'கட்டுமானம்/எல்லை தகராறுகளுக்கான நில அளவீட்டு வரைபடம்',
        department: 'Survey Department',
        requiredDocs: [
            'Patta Copy',
            'Survey Number',
            'Land Tax Receipt',
            'Previous FMB Copy',
            'Aadhar Card'
        ]
    },
    legalheir: {
        name: 'Legal Heir Certificate',
        nameTa: 'சட்ட வாரிசுச் சான்றிதழ்',
        purpose: 'Succession proof for property transfer after death',
        purposeTa: 'இறப்பிற்குப் பின் சொத்து பரிமாற்றத்திற்கான வாரிசுச் சான்று',
        department: 'Revenue Department',
        requiredDocs: [
            'Death Certificate',
            'Relationship Proof',
            'Voter ID of deceased',
            'Affidavit from relatives',
            'Aadhar Card of all legal heirs'
        ]
    },
    destitute: {
        name: 'Destitute Certificate',
        nameTa: 'ஆதரவற்றோர் சான்றிதழ்',
        purpose: 'For welfare schemes and financial assistance',
        purposeTa: 'நலத்திட்டங்கள் மற்றும் நிதி உதவிக்காக',
        department: 'Social Welfare Department',
        requiredDocs: [
            'Income Certificate',
            'Community Certificate',
            'Photo',
            'Residence Certificate',
            'Welfare Officer Report'
        ]
    },
    agricultural: {
        name: 'Agricultural Income',
        nameTa: 'விவசாய வருமானம்',
        purpose: 'Farmer income proof for loans and subsidies',
        purposeTa: 'கடன் மற்றும் மானியங்களுக்கான விவசாயி வருமானச் சான்று',
        department: 'Agriculture Department',
        requiredDocs: [
            'Land Records',
            'Crop Details',
            'Bank Passbook',
            'Farmer Registration',
            'Aadhar Card'
        ]
    },
    cultivation: {
        name: 'Cultivation Certificate',
        nameTa: 'பயிரிடுதல் சான்றிதழ்',
        purpose: 'Proof of cultivation for agricultural benefits',
        purposeTa: 'விவசாயப் பலன்களுக்கான பயிரிடுதல் சான்று',
        department: 'Agriculture Department',
        requiredDocs: [
            'Patta Copy',
            'Crop Inspection Report',
            'Field Photos',
            'Farmer ID',
            'Aadhar Card'
        ]
    }
};

// ==================== LANGUAGE FUNCTIONS ====================
async function setLanguage(lang) {
    currentLanguage = lang;
    
    document.querySelectorAll('.lang-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    const langBtn = document.getElementById(`lang-${lang}`);
    if (langBtn) {
        langBtn.classList.add('active');
    }
    
    try {
        const response = await fetch(`lang/${lang}.json`);
        translations = await response.json();
        
        document.querySelectorAll('[data-i18n]').forEach(element => {
            const key = element.getAttribute('data-i18n');
            if (translations[key]) {
                element.textContent = translations[key];
            }
        });
    } catch (error) {
        console.log('Language file not found, using defaults');
    }
}

// ==================== CERTIFICATE GUIDE FUNCTIONS ====================
function loadCertificateGuide() {
    const grid = document.getElementById('certificateGrid');
    if (!grid) return;
    
    grid.innerHTML = '';
    
    for (let [key, cert] of Object.entries(certificateDatabase)) {
        const card = document.createElement('div');
        card.className = 'certificate-card';
        card.setAttribute('data-cert-type', key);
        card.onclick = () => selectCertificate(key);
        
        const icon = getCertificateIcon(key);
        const name = currentLanguage === 'ta' ? cert.nameTa : cert.name;
        const purpose = currentLanguage === 'ta' ? cert.purposeTa : cert.purpose;
        
        let docsHtml = '';
        cert.requiredDocs.forEach(doc => {
            docsHtml += `<li><i class="fas fa-check-circle"></i> ${doc}</li>`;
        });
        
        card.innerHTML = `
            <div class="certificate-icon">${icon}</div>
            <h4>${name}</h4>
            <span class="department-tag">${cert.department}</span>
            <p class="purpose">${purpose}</p>
            <div class="required-docs">
                <h5><i class="fas fa-file-alt"></i> Required Documents:</h5>
                <ul>${docsHtml}</ul>
            </div>
        `;
        
        grid.appendChild(card);
    }
}

function getCertificateIcon(type) {
    const icons = {
        birth: '👶',
        death: '⚰️',
        income: '💰',
        community: '👥',
        residence: '🏠',
        chitta: '📜',
        patta: '📄',
        fmb: '🗺️',
        legalheir: '👪',
        destitute: '🤝',
        agricultural: '🌾',
        cultivation: '🌱'
    };
    return icons[type] || '📋';
}

function selectCertificate(type) {
    selectedCertificate = certificateDatabase[type];
    
    // Update UI
    document.querySelectorAll('.certificate-card').forEach(card => {
        card.classList.remove('selected');
    });
    event.currentTarget.classList.add('selected');
    
    // Update form
    document.getElementById('certificateType').value = type;
    updateRequiredDocs();
    
    // Show selected info
    const infoDiv = document.getElementById('selectedCertInfo');
    const nameSpan = document.getElementById('selectedCertName');
    const purposeSpan = document.getElementById('selectedCertPurpose');
    
    if (infoDiv) {
        infoDiv.style.display = 'block';
        nameSpan.textContent = currentLanguage === 'ta' ? selectedCertificate.nameTa : selectedCertificate.name;
        purposeSpan.textContent = currentLanguage === 'ta' ? selectedCertificate.purposeTa : selectedCertificate.purpose;
    }
}

function updateRequiredDocs() {
    const type = document.getElementById('certificateType').value;
    const guideDiv = document.getElementById('requiredDocsGuide');
    const listDiv = document.getElementById('requiredDocsList');
    
    if (!type || !certificateDatabase[type]) {
        guideDiv.style.display = 'none';
        return;
    }
    
    const cert = certificateDatabase[type];
    guideDiv.style.display = 'block';
    
    listDiv.innerHTML = '';
    cert.requiredDocs.forEach(doc => {
        const li = document.createElement('li');
        li.innerHTML = `<i class="fas fa-check-circle"></i> ${doc}`;
        listDiv.appendChild(li);
    });
}

// ==================== LOGIN PAGE FUNCTIONS ====================
function switchTab(tab) {
    document.querySelectorAll('.tab-btn').forEach(btn => {
        btn.classList.remove('active');
    });
    event.target.classList.add('active');
    
    document.getElementById('applicant-login').classList.remove('active');
    document.getElementById('applicant-register').classList.remove('active');
    document.getElementById('operator-login').classList.remove('active');
    
    if (tab === 'applicant') {
        document.getElementById('applicant-login').classList.add('active');
    } else if (tab === 'operator') {
        document.getElementById('operator-login').classList.add('active');
    }
}

function showRegister() {
    document.getElementById('applicant-login').classList.remove('active');
    document.getElementById('applicant-register').classList.add('active');
}

function showLogin() {
    document.getElementById('applicant-register').classList.remove('active');
    document.getElementById('applicant-login').classList.add('active');
}

// ==================== AUTHENTICATION FUNCTIONS ====================

// Applicant Registration
document.getElementById('applicantRegisterForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const userData = {
        full_name: document.getElementById('reg-name').value,
        email: document.getElementById('reg-email').value,
        phone: document.getElementById('reg-phone').value,
        password: document.getElementById('reg-password').value,
        address: document.getElementById('reg-address').value
    };
    
    try {
        const response = await fetch(`${API_BASE}/api/register`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(userData)
        });
        
        const data = await response.json();
        
        if (data.success) {
            showWelcomeGreeting();
            setTimeout(() => {
                showLogin();
            }, 3000);
        } else {
            showNotification('Error', data.message || 'Registration failed');
        }
    } catch (error) {
        showNotification('Error', 'Server error. Please try again.');
    }
});

// Applicant Login
document.getElementById('applicantLoginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const credentials = {
        username: document.getElementById('applicant-username').value,
        password: document.getElementById('applicant-password').value
    };
    
    try {
        const response = await fetch(`${API_BASE}/api/applicant-login`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify(credentials)
        });
        
        const data = await response.json();
        
        if (data.success) {
            currentUser = data.user;
            localStorage.setItem('user', JSON.stringify(data.user));
            showWelcomeGreeting();
            setTimeout(() => {
                window.location.href = 'applicant-dashboard.html';
            }, 2500);
        } else {
            showNotification('Error', 'Invalid username or password');
        }
    } catch (error) {
        showNotification('Error', 'Server error. Please try again.');
    }
});

// Operator Login
document.getElementById('operatorLoginForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const username = document.getElementById('operator-username').value;
    const password = document.getElementById('operator-password').value;
    
    if (username === 'Subash' && password === 'Subash@23') {
        currentUser = { username: 'Subash', role: 'operator' };
        localStorage.setItem('user', JSON.stringify(currentUser));
        window.location.href = 'operator-dashboard.html';
    } else {
        showNotification('Error', 'Invalid operator credentials');
    }
});

// ==================== DASHBOARD FUNCTIONS ====================

document.addEventListener('DOMContentLoaded', () => {
    const user = localStorage.getItem('user');
    
    if (window.location.pathname.includes('dashboard')) {
        if (!user) {
            window.location.href = 'index.html';
            return;
        }
        
        currentUser = JSON.parse(user);
        
        if (document.getElementById('display-name')) {
            document.getElementById('display-name').textContent = currentUser.full_name || currentUser.username;
        }
        
        // Load certificate guide for applicant dashboard
        if (window.location.pathname.includes('applicant')) {
            loadCertificateGuide();
            loadApplicantApplications();
        } else if (window.location.pathname.includes('operator')) {
            loadOperatorApplications();
        }
    }
    
    setLanguage('en');
    // Attach feedbacks button handler (helps if inline onclick isn't available)
    document.getElementById('feedbacksBtn')?.addEventListener('click', showFeedbacks);
});

function logout() {
    localStorage.removeItem('user');
    window.location.href = 'index.html';
}

// ==================== APPLICANT FUNCTIONS ====================

document.getElementById('applicationForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const formData = new FormData();
    formData.append('applicant_id', currentUser.id);
    formData.append('certificate_type', document.getElementById('certificateType').value);
    formData.append('aadhar', document.getElementById('aadhar-upload').files[0]);
    formData.append('ration', document.getElementById('ration-upload').files[0]);
    formData.append('photo', document.getElementById('photo-upload').files[0]);
    
    try {
        const response = await fetch(`${API_BASE}/api/apply`, {
            method: 'POST',
            body: formData
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification('Success', 'Application submitted successfully!');
            document.getElementById('applicationForm').reset();
            loadApplicantApplications();
        } else {
            showNotification('Error', data.message || 'Submission failed');
        }
    } catch (error) {
        showNotification('Error', 'Server error. Please try again.');
    }
});

async function loadApplicantApplications() {
    try {
        const response = await fetch(`${API_BASE}/api/my-applications/${currentUser.id}`);
        const applications = await response.json();
        
        const tbody = document.getElementById('applicationsList');
        if (!tbody) return;
        
        tbody.innerHTML = '';
        
        applications.forEach(app => {
            const row = document.createElement('tr');
            
            let statusBadge = '';
            let statusClass = '';
            if (app.status === 'pending') {
                statusClass = 'status-pending';
                statusBadge = 'Pending';
            } else if (app.status === 'approved') {
                statusClass = 'status-approved';
                statusBadge = 'Approved';
            } else {
                statusClass = 'status-rejected';
                statusBadge = 'Rejected';
            }
            
            checkStatusNotification(app);
            
            const certName = certificateDatabase[app.certificate_type]?.name || app.certificate_type;
            
            row.innerHTML = `
                <td>${new Date(app.applied_date).toLocaleDateString()}</td>
                <td>${certName}</td>
                <td><span class="status-badge ${statusClass}">${statusBadge}</span></td>
                <td>${app.rejection_reason || '-'}</td>
                <td>
                    ${app.status === 'approved' && app.certificate_file ? 
                        `<button onclick="downloadCertificate(${app.id})" class="login-btn" style="padding: 5px 10px; font-size: 12px;"><i class="fas fa-download"></i> Download</button>` : 
                        '-'}
                </td>
                <td>
                    ${app.status === 'approved' && !app.feedback ? 
                        `<button onclick="openFeedbackModal(${app.id})" class="login-btn" style="padding: 5px 10px; font-size: 12px; background: #17a2b8;"><i class="fas fa-comment"></i> Feedback</button>` : 
                        app.feedback ? '✓ Feedback Given' : '-'}
                </td>
            `;
            
            tbody.appendChild(row);
        });
        
        // Load certificates section as well
        loadCertificates();
    } catch (error) {
        console.error('Error loading applications:', error);
    }
}

function checkStatusNotification(application) {
    const lastStatus = localStorage.getItem(`app_${application.id}_status`);
    
    if (lastStatus && lastStatus !== application.status) {
        let message = '';
        const certName = certificateDatabase[application.certificate_type]?.name || application.certificate_type;
        
        if (application.status === 'approved') {
            message = `✅ Your ${certName} application has been APPROVED! You can now download the certificate.`;
        } else if (application.status === 'rejected') {
            message = `❌ Your ${certName} application has been REJECTED. Reason: ${application.rejection_reason}`;
        }
        
        showStatusNotification(message);
    }
    
    localStorage.setItem(`app_${application.id}_status`, application.status);
}

function showStatusNotification(message) {
    const notification = document.getElementById('statusNotification');
    const notificationText = document.getElementById('notificationText');
    
    if (notification && notificationText) {
        notificationText.textContent = message;
        notification.style.display = 'flex';
        
        setTimeout(() => {
            notification.style.display = 'none';
        }, 10000);
    }
}

function closeNotification() {
    document.getElementById('statusNotification').style.display = 'none';
}

async function downloadCertificate(applicationId) {
    try {
        const response = await fetch(`${API_BASE}/api/download-certificate/${applicationId}`);
        const blob = await response.blob();
        
        const url = window.URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = `certificate_${applicationId}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        window.URL.revokeObjectURL(url);
    } catch (error) {
        showNotification('Error', 'Failed to download certificate');
    }
}

async function downloadCertificateFromUrl(certificateUrl) {
    try {
        // Extract filename from URL
        const urlParts = certificateUrl.split('/');
        const filename = urlParts[urlParts.length - 1] || 'certificate';
        
        // Fetch the certificate file
        const response = await fetch(certificateUrl);
        if (!response.ok) {
            throw new Error('Failed to fetch certificate');
        }
        
        const blob = await response.blob();
        const a = document.createElement('a');
        const url = window.URL.createObjectURL(blob);
        a.href = url;
        a.download = filename;
        document.body.appendChild(a);
        a.click();
        window.URL.revokeObjectURL(url);
        document.body.removeChild(a);
        
        showNotification('Success', 'Certificate downloaded successfully');
    } catch (error) {
        console.error('Error downloading certificate from URL:', error);
        showNotification('Error', 'Failed to download certificate');
    }
}

function openFeedbackModal(applicationId) {
    document.getElementById('feedbackApplicationId').value = applicationId;
    document.getElementById('feedbackModal').classList.add('active');
}

function closeFeedbackModal() {
    document.getElementById('feedbackModal').classList.remove('active');
}

document.getElementById('feedbackForm')?.addEventListener('submit', async (e) => {
    e.preventDefault();
    
    const applicationId = document.getElementById('feedbackApplicationId').value;
    const feedback = document.getElementById('feedbackText').value;
    
    try {
        const response = await fetch(`${API_BASE}/api/submit-feedback`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({ applicationId, feedback })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification('Success', 'Feedback submitted successfully!');
            closeFeedbackModal();
            document.getElementById('feedbackForm').reset();
            loadApplicantApplications();
        }
    } catch (error) {
        showNotification('Error', 'Failed to submit feedback');
    }
});

// ==================== OPERATOR FUNCTIONS ====================

async function clearPendingApplications() {
    const pendingTbody = document.getElementById('pendingApplicationsList');
    if (pendingTbody) {
        pendingTbody.innerHTML = '';
        document.getElementById('pendingCount').textContent = '0';
        showNotification('Info', 'Pending Applications list cleared');
    }
}

async function loadOperatorApplications() {
    try {
        // Load pending applications
        const pendingResponse = await fetch(`${API_BASE}/api/pending-applications`);
        const pendingApps = await pendingResponse.json();
        
        const pendingTbody = document.getElementById('pendingApplicationsList');
        if (pendingTbody) {
            pendingTbody.innerHTML = '';
            
            pendingApps.forEach(app => {
                const row = document.createElement('tr');
                const certName = certificateDatabase[app.certificate_type]?.name || app.certificate_type;
                
                row.style.cssText = 'border-bottom: 1px solid #eee; transition: background-color 0.2s;';
                row.onmouseover = function() { this.style.backgroundColor = '#f9f9f9'; };
                row.onmouseout = function() { this.style.backgroundColor = 'white'; };
                
                // Check if documents are uploaded
                const documentsStatus = (app.aadhar_path || app.ration_card_path || app.land_certificate_path) ? 
                    '<span style="color: #28a745; font-weight: 600;"><i class="fas fa-check"></i> Uploaded</span>' : 
                    '<span style="color: #dc3545;"><i class="fas fa-times"></i> Pending</span>';
                
                row.innerHTML = `
                    <td style="padding: 15px; color: #666; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${new Date(app.applied_date).toLocaleDateString()}</td>
                    <td style="padding: 15px; color: #666; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${app.applicant_name}</td>
                    <td style="padding: 15px; color: #666; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${certName}</td>
                    <td style="padding: 15px;">${documentsStatus}</td>
                    <td style="padding: 15px; text-align: center;">
                        <button onclick="openApplicationModal(${app.id})" style="padding: 6px 10px; font-size: 11px; background: #6c63ff; border: none; border-radius: 4px; color: white; cursor: pointer; white-space: nowrap;"><i class="fas fa-tasks"></i> Process</button>
                    </td>
                `;

                pendingTbody.appendChild(row);
            });
            
            document.getElementById('pendingCount').textContent = pendingApps.length;
        }
        
        // Load application statistics
        const statsResponse = await fetch(`${API_BASE}/api/application-statistics`);
        const stats = await statsResponse.json();
        
        document.getElementById('pendingCount').textContent = stats.pending;
        document.getElementById('totalCount').textContent = stats.total;
        document.getElementById('rejectedCount').textContent = stats.rejected;
        document.getElementById('approvedCount').textContent = stats.approved;
    } catch (error) {
        console.error('Error loading operator applications:', error);
    }
}

async function generateReport() {
    try {
        const statsResponse = await fetch(`${API_BASE}/api/application-statistics`);
        const stats = await statsResponse.json();
        
        const pendingResponse = await fetch(`${API_BASE}/api/pending-applications`);
        const pendingApps = await pendingResponse.json();
        
        // Generate report HTML
        let reportHTML = `
            <html>
            <head>
                <title>Application Report</title>
                <style>
                    body { font-family: Arial, sans-serif; margin: 20px; background: white; }
                    .header { text-align: center; border-bottom: 2px solid #333; padding-bottom: 20px; margin-bottom: 30px; }
                    .stats { display: grid; grid-template-columns: repeat(3, 1fr); gap: 20px; margin-bottom: 30px; }
                    .stat-box { background: #f5f5f5; padding: 15px; border-radius: 5px; text-align: center; border-left: 4px solid #667eea; }
                    .stat-number { font-size: 32px; font-weight: bold; color: #333; }
                    .stat-label { color: #666; font-size: 14px; }
                    table { width: 100%; border-collapse: collapse; margin-top: 20px; }
                    th { background: #667eea; color: white; padding: 12px; text-align: left; }
                    td { padding: 10px; border-bottom: 1px solid #ddd; }
                    tr:hover { background: #f9f9f9; }
                    .footer { margin-top: 30px; padding-top: 20px; border-top: 1px solid #ddd; text-align: center; color: #666; font-size: 12px; }
                </style>
            </head>
            <body>
                <div class="header">
                    <h1>Tamil Nadu Revenue Portal - Application Report</h1>
                    <p>Generated on ${new Date().toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric', hour: '2-digit', minute: '2-digit' })}</p>
                </div>
                
                <div class="stats">
                    <div class="stat-box">
                        <div class="stat-number">${stats.total}</div>
                        <div class="stat-label">Total Applications</div>
                    </div>
                    <div class="stat-box" style="border-left-color: #667eea;">
                        <div class="stat-number">${stats.pending}</div>
                        <div class="stat-label">Pending Applications</div>
                    </div>
                    <div class="stat-box" style="border-left-color: #dc3545;">
                        <div class="stat-number">${stats.rejected}</div>
                        <div class="stat-label">Rejected Applications</div>
                    </div>
                </div>
                
                <h2>Pending Applications Details</h2>
                <table>
                    <thead>
                        <tr>
                            <th>Application ID</th>
                            <th>Applied Date & Time</th>
                            <th>Applicant Name</th>
                            <th>Email</th>
                            <th>Phone</th>
                            <th>Certificate Type</th>
                        </tr>
                    </thead>
                    <tbody>
        `;
        
        pendingApps.forEach(app => {
            const certName = certificateDatabase[app.certificate_type]?.name || app.certificate_type;
            const appliedDateTime = new Date(app.applied_date).toLocaleDateString('en-US', { 
                year: 'numeric', 
                month: '2-digit', 
                day: '2-digit', 
                hour: '2-digit', 
                minute: '2-digit',
                second: '2-digit',
                hour12: true
            });
            reportHTML += `
                        <tr>
                            <td>#${app.id}</td>
                            <td>${appliedDateTime}</td>
                            <td>${app.applicant_name}</td>
                            <td>${app.email}</td>
                            <td>${app.phone}</td>
                            <td>${certName}</td>
                        </tr>
            `;
        });
        
        reportHTML += `
                    </tbody>
                </table>
                
                <div class="footer">
                    <p>This is an auto-generated report from Tamil Nadu E-Sevai Centre</p>
                    <p>For official use only</p>
                </div>
            </body>
            </html>
        `;
        
        // Open report in new window
        const reportWindow = window.open('', 'Report', 'width=900,height=600');
        reportWindow.document.write(reportHTML);
        reportWindow.document.close();
        
        // Add download buttons to report window
        reportWindow.addEventListener('load', function() {
            const downloadDiv = reportWindow.document.createElement('div');
            downloadDiv.style.cssText = 'position: fixed; top: 20px; right: 20px; z-index: 1000; background: white; padding: 15px; border-radius: 8px; box-shadow: 0 2px 10px rgba(0,0,0,0.2);';
            
            // Download as CSV button
            const csvBtn = reportWindow.document.createElement('button');
            csvBtn.innerHTML = '📥 Download CSV';
            csvBtn.style.cssText = 'padding: 10px 15px; margin-right: 10px; background: #28a745; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 14px;';
            csvBtn.onclick = function() {
                downloadAsCSV(pendingApps);
            };
            
            // Download as PDF button
            const pdfBtn = reportWindow.document.createElement('button');
            pdfBtn.innerHTML = '📄 Print/Save PDF';
            pdfBtn.style.cssText = 'padding: 10px 15px; margin-right: 10px; background: #007bff; color: white; border: none; border-radius: 4px; cursor: pointer; font-weight: bold; font-size: 14px;';
            pdfBtn.onclick = function() {
                reportWindow.print();
            };
            
            downloadDiv.appendChild(csvBtn);
            downloadDiv.appendChild(pdfBtn);
            reportWindow.document.body.insertBefore(downloadDiv, reportWindow.document.body.firstChild);
        });
        
    } catch (error) {
        console.error('Error generating report:', error);
        showNotification('Error', 'Failed to generate report');
    }
}

function downloadAsCSV(pendingApps) {
    // Create CSV content
    let csvContent = 'data:text/csv;charset=utf-8,';
    csvContent += 'Application ID,Applied Date & Time,Applicant Name,Email,Phone,Certificate Type\n';
    
    pendingApps.forEach(app => {
        const certName = certificateDatabase[app.certificate_type]?.name || app.certificate_type;
        const appliedDateTime = new Date(app.applied_date).toLocaleDateString('en-US', { 
            year: 'numeric', 
            month: '2-digit', 
            day: '2-digit', 
            hour: '2-digit', 
            minute: '2-digit',
            second: '2-digit',
            hour12: true
        });
        
        // Escape quotes and commas
        const applicantName = `"${app.applicant_name.replace(/"/g, '""')}"`;
        const email = `"${app.email.replace(/"/g, '""')}"`;
        const phone = `"${app.phone.replace(/"/g, '""')}"`;
        const type = `"${certName.replace(/"/g, '""')}"`;
        
        csvContent += `${app.id},${appliedDateTime},${applicantName},${email},${phone},${type}\n`;
    });
    
    // Create download link
    const encodedUri = encodeURI(csvContent);
    const link = document.createElement('a');
    link.setAttribute('href', encodedUri);
    link.setAttribute('download', `applications-report-${new Date().getTime()}.csv`);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
}

let currentApplicationId = null;

async function viewDocuments(applicationId) {
    try {
        const response = await fetch(`${API_BASE}/api/application-details/${applicationId}`);
        const details = await response.json();
        
        // Show all documents, whether uploaded or not
        const docs = ['aadhar', 'ration', 'photo'];
        
        let docHTML = '<div style="text-align: center; padding: 10px;">';
        docs.forEach(doc => {
            const docLabel = doc.charAt(0).toUpperCase() + doc.slice(1);
            if (details[`${doc}_path`]) {
                const url = `${API_BASE}/${details[`${doc}_path`]}`;
                docHTML += `<p style="margin: 15px 0;">
                    <a href="${url}" target="_blank" class="login-btn" style="padding: 8px 15px; text-decoration: none; display: inline-block; background: #28a745; margin-right: 5px;">👁️ View ${docLabel}</a>
                    <a href="${url}" download class="login-btn" style="padding: 8px 15px; text-decoration: none; display: inline-block; background: #007bff;">⬇️ Download ${docLabel}</a>
                </p>`;
            } else {
                docHTML += `<p style="margin: 15px 0; color: #ccc;"><span class="login-btn" style="padding: 8px 15px; text-decoration: none; display: inline-block; background: #ddd; cursor: not-allowed;">✗ ${docLabel} - Not Uploaded</span></p>`;
            }
        });
        docHTML += '</div>';
        
        // Create modal with document links
        const modalContent = document.createElement('div');
        modalContent.innerHTML = `<div style="padding: 20px; background: white; border-radius: 8px; max-width: 500px; margin: auto;">
            <h3 style="margin-top: 0; text-align: center;">Application Documents</h3>
            ${docHTML}
            <p style="text-align: center;"><button onclick="this.parentElement.parentElement.remove()" class="login-btn" style="padding: 8px 15px;">Close</button></p>
        </div>`;
        
        // Append to body
        const modal = document.createElement('div');
        modal.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000;';
        modal.appendChild(modalContent);
        modal.onclick = function(e) { if (e.target === modal) modal.remove(); };
        document.body.appendChild(modal);
    } catch (error) {
        console.error('Error viewing documents:', error);
        showNotification('Error', 'Failed to load documents');
    }
}

function openApplicationModal(applicationId) {
    currentApplicationId = applicationId;
    document.getElementById('applicationModal').classList.add('active');
    loadApplicationDetails(applicationId);
}

function closeApplicationModal() {
    document.getElementById('applicationModal').classList.remove('active');
}

async function loadApplicationDetails(applicationId) {
    try {
        const response = await fetch(`${API_BASE}/api/application-details/${applicationId}`);
        const details = await response.json();
        
        const detailsDiv = document.getElementById('applicationDetails');
        const certName = certificateDatabase[details.certificate_type]?.name || details.certificate_type;
        
        detailsDiv.innerHTML = `
            <p><strong>Applicant:</strong> ${details.applicant_name}</p>
            <p><strong>Certificate Type:</strong> ${certName}</p>
            <p><strong>Applied Date:</strong> ${new Date(details.applied_date).toLocaleDateString()}</p>
            <p><strong>Email:</strong> ${details.email}</p>
            <p><strong>Phone:</strong> ${details.phone}</p>
            <p><strong>Address:</strong> ${details.address}</p>
        `;
        
        // Load document links
        const docLinks = document.getElementById('docLinks');
        docLinks.innerHTML = '';
        
        const docs = ['aadhar', 'ration', 'photo'];
        docs.forEach(doc => {
                if (details[`${doc}_path`]) {
                const link = document.createElement('a');
                // document paths are stored relative to the app root
                link.href = `${API_BASE}/uploads/${details[`${doc}_path`]}`;
                link.target = '_blank';
                link.className = 'login-btn';
                link.style.cssText = 'padding: 8px 15px; font-size: 12px; text-decoration: none; display: inline-block;';
                link.innerHTML = `<i class="fas fa-file-${doc === 'photo' ? 'image' : 'pdf'}"></i> View ${doc.charAt(0).toUpperCase() + doc.slice(1)}`;
                docLinks.appendChild(link);
            }
        });
    } catch (error) {
        console.error('Error loading details:', error);
    }
}

async function submitApproval() {
    if (!confirm('Are you sure you want to approve this application?')) {
        return;
    }
    
    try {
        // backend expects form-data for approval (may include certificate file)
        const form = new FormData();
        form.append('application_id', currentApplicationId);
        const fileInput = document.getElementById('certificateFileInput');
        if (fileInput && fileInput.files && fileInput.files[0]) {
            form.append('certificate', fileInput.files[0]);
        }

        const response = await fetch(`${API_BASE}/api/approve-application`, {
            method: 'POST',
            body: form
        });

        const data = await response.json();

        if (data.success) {
            showNotification('Success', 'Application approved!');
            closeApplicationModal();

            // Fetch updated application details to get certificate path and applicant id
            try {
                const detailsResp = await fetch(`${API_BASE}/api/application-details/${currentApplicationId}`);
                const details = await detailsResp.json();

                // If certificate was uploaded, notify applicant via message
                if (details.certificate_file && details.applicant_id) {
                    const certUrl = `${API_BASE}/uploads/${details.certificate_file}`.replace(/([^:]\/)\/+/g, "$1");
                    try {
                        const msgResp = await fetch(`${API_BASE}/api/send-message`, {
                            method: 'POST',
                            headers: { 'Content-Type': 'application/json' },
                            body: JSON.stringify({
                                sender_id: 1,
                                sender_type: 'operator',
                                receiver_id: details.applicant_id,
                                receiver_type: 'applicant',
                                message: `Dear ${details.applicant_name}, Your certificate has been approved and is ready for download: ${certUrl}`,
                                application_id: currentApplicationId
                            })
                        });

                        const msgResult = await msgResp.json();
                        if (msgResult.success) {
                            console.log('Auto-message sent to applicant:', msgResult);
                            showNotification('Info', 'Applicant notified with certificate link');
                        } else {
                            console.warn('Auto-message failed:', msgResult);
                            showNotification('Warning', 'Failed to send notification to applicant');
                        }
                    } catch (me) {
                        console.warn('Error sending auto-message:', me);
                        showNotification('Warning', 'Could not send notification to applicant');
                    }
                }
            } catch (e) {
                console.warn('Could not fetch details or send message after approval:', e);
            }

            // Refresh lists/stats after a short delay to ensure DB commit
            setTimeout(() => loadOperatorApplications(), 350);
        } else {
            showNotification('Error', data.message || 'Failed to approve application');
        }
    } catch (error) {
        console.error('Error:', error);
        showNotification('Error', 'Failed to approve application');
    }
}

async function submitRejection() {
    const reason = document.getElementById('rejectionReason').value;
    
    if (!reason) {
        alert('Please provide a reason for rejection');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/api/reject-application`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                application_id: currentApplicationId,
                reason: reason
            })
        });
        
        const data = await response.json();
        
        if (data.success) {
            showNotification('Success', 'Application rejected');
            closeApplicationModal();
            loadOperatorApplications();
        }
    } catch (error) {
        showNotification('Error', 'Failed to reject application');
    }
}

async function showAllUsers() {
    try {
        const response = await fetch(`${API_BASE}/api/all-applicants`);
        const applicants = await response.json();
        
        let usersHTML = `
            <table style="width: 100%; border-collapse: collapse;">
                <thead>
                    <tr style="background: #f5f5f5; border-bottom: 2px solid #ddd;">
                        <th style="padding: 12px; text-align: left;">Name</th>
                        <th style="padding: 12px; text-align: left;">Email</th>
                        <th style="padding: 12px; text-align: left;">Registration Date</th>
                        <th style="padding: 12px; text-align: center;">Applications</th>
                        <th style="padding: 12px; text-align: center;">Action</th>
                    </tr>
                </thead>
                <tbody>
        `;
        
        applicants.forEach(user => {
            const regDate = new Date(user.created_at).toLocaleDateString();
            usersHTML += `
                <tr style="border-bottom: 1px solid #eee;">
                    <td style="padding: 12px;">${user.full_name}</td>
                    <td style="padding: 12px;">${user.email}</td>
                    <td style="padding: 12px;">${regDate}</td>
                    <td style="padding: 12px; text-align: center;">${user.total_applications}</td>
                    <td style="padding: 12px; text-align: center;">
                        <button onclick="showUserDetails(${user.id})" class="login-btn" style="padding: 6px 12px; font-size: 12px; background: #28a745;">
                            <i class="fas fa-eye"></i> View
                        </button>
                    </td>
                </tr>
            `;
        });
        
        usersHTML += `
                </tbody>
            </table>
        `;
        
        // Create modal
        const modal = document.createElement('div');
        modal.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1000; padding: 20px;';
        
        const modalContent = document.createElement('div');
        modalContent.style.cssText = 'padding: 25px; background: white; border-radius: 8px; max-width: 900px; max-height: 600px; overflow-y: auto;';
        
        modalContent.innerHTML = `
            <h2 style="margin-top: 0; margin-bottom: 20px; text-align: center;">All Registered Users</h2>
            <p style="color: #666; font-size: 14px; margin-bottom: 15px;">Total Users: <strong>${applicants.length}</strong></p>
            ${usersHTML}
        `;
        
        const closeBtn = document.createElement('button');
        closeBtn.className = 'login-btn';
        closeBtn.textContent = 'Close';
        closeBtn.style.cssText = 'padding: 10px 20px; margin-top: 20px; display: block; margin-left: auto; margin-right: auto;';
        closeBtn.onclick = () => modal.remove();
        
        modalContent.appendChild(closeBtn);
        modal.appendChild(modalContent);
        modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
        
        document.body.appendChild(modal);
    } catch (error) {
        console.error('Error fetching users:', error);
        showNotification('Error', 'Failed to load users');
    }
}

async function showUserDetails(userId) {
    try {
        // Fetch user's applications
        const response = await fetch(`${API_BASE}/api/my-applications/${userId}`);
        const applications = await response.json();
        
        // Get applicant details from first application or fetch separately
        let applicantDetails = null;
        if (applications.length > 0) {
            const detailResponse = await fetch(`${API_BASE}/api/application-details/${applications[0].id}`);
            applicantDetails = await detailResponse.json();
        }
        
        // Create modal
        const modal = document.createElement('div');
        modal.style.cssText = 'position: fixed; top: 0; left: 0; width: 100%; height: 100%; background: rgba(0,0,0,0.5); display: flex; align-items: center; justify-content: center; z-index: 1001; padding: 20px;';
        
        const modalContent = document.createElement('div');
        modalContent.style.cssText = 'padding: 25px; background: white; border-radius: 8px; max-width: 700px; max-height: 90vh; overflow-y: auto;';
        
        // Header
        const title = document.createElement('h2');
        title.textContent = 'User Profile';
        title.style.cssText = 'margin-top: 0; color: #333; border-bottom: 2px solid #007bff; padding-bottom: 10px;';
        modalContent.appendChild(title);
        
        // User Details
        if (applicantDetails) {
            const regDate = new Date(applicantDetails.applied_date).toLocaleDateString();
            
            const detailsDiv = document.createElement('div');
            detailsDiv.style.cssText = 'margin: 20px 0;';
            detailsDiv.innerHTML = `
                <p><strong>Name:</strong> ${applicantDetails.applicant_name}</p>
                <p><strong>Email:</strong> ${applicantDetails.email}</p>
                <p><strong>Phone:</strong> ${applicantDetails.phone}</p>
                <p><strong>Address:</strong> ${applicantDetails.address}</p>
                <p><strong>Registration Date:</strong> ${regDate}</p>
                <p><strong>Total Applications:</strong> ${applications.length}</p>
            `;
            modalContent.appendChild(detailsDiv);
            
            // Application History Header
            const appHistoryTitle = document.createElement('h3');
            appHistoryTitle.textContent = 'Application History';
            appHistoryTitle.style.cssText = 'color: #333; border-bottom: 1px solid #ddd; padding-bottom: 8px;';
            modalContent.appendChild(appHistoryTitle);
            
            // Application History Table
            if (applications.length > 0) {
                const tableDiv = document.createElement('div');
                tableDiv.style.cssText = 'max-height: 300px; overflow-y: auto;';
                
                let tableHTML = `
                    <table style="width: 100%; border-collapse: collapse; font-size: 13px;">
                        <thead>
                            <tr style="background: #f5f5f5;">
                                <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Date</th>
                                <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Certificate Type</th>
                                <th style="padding: 8px; border: 1px solid #ddd; text-align: left;">Status</th>
                            </tr>
                        </thead>
                        <tbody>
                `;
                
                applications.forEach(app => {
                    const appDate = new Date(app.applied_date).toLocaleDateString();
                    const certName = certificateDatabase[app.certificate_type]?.name || app.certificate_type;
                    const statusColor = app.status === 'approved' ? '#28a745' : app.status === 'pending' ? '#ffc107' : '#dc3545';
                    tableHTML += `
                        <tr style="border-bottom: 1px solid #eee;">
                            <td style="padding: 8px; border: 1px solid #ddd;">${appDate}</td>
                            <td style="padding: 8px; border: 1px solid #ddd;">${certName}</td>
                            <td style="padding: 8px; border: 1px solid #ddd;">
                                <span style="background: ${statusColor}; color: white; padding: 4px 8px; border-radius: 4px; font-size: 11px;">
                                    ${app.status.toUpperCase()}
                                </span>
                            </td>
                        </tr>
                    `;
                });
                
                tableHTML += `
                        </tbody>
                    </table>
                `;
                
                tableDiv.innerHTML = tableHTML;
                modalContent.appendChild(tableDiv);
            } else {
                const noAppsMsg = document.createElement('p');
                noAppsMsg.textContent = 'No applications found';
                noAppsMsg.style.color = '#999';
                modalContent.appendChild(noAppsMsg);
            }
            
            // Send Certificate Section
            const certSection = document.createElement('div');
            certSection.style.cssText = 'margin-top: 25px; padding: 15px; background: #f0f8ff; border-left: 4px solid #007bff; border-radius: 5px;';
            
            const certTitle = document.createElement('h4');
            certTitle.textContent = '📧 Send Certificate';
            certTitle.style.cssText = 'margin-top: 0; color: #007bff;';
            certSection.appendChild(certTitle);
            
            const certLabel = document.createElement('label');
            certLabel.textContent = 'Select Application: ';
            certLabel.style.cssText = 'display: block; margin-bottom: 10px; font-weight: bold;';
            certSection.appendChild(certLabel);
            
            const certSelect = document.createElement('select');
            certSelect.id = 'sendCertType';
            certSelect.style.cssText = 'width: 100%; padding: 8px; margin-bottom: 10px; border: 1px solid #ddd; border-radius: 4px;';
            certSelect.innerHTML = '<option value="">-- Select Application --</option>';
            
            applications.forEach(app => {
                const certName = certificateDatabase[app.certificate_type]?.name || app.certificate_type;
                const option = document.createElement('option');
                option.value = app.id;
                option.textContent = `${certName} (${app.status.toUpperCase()})`;
                certSelect.appendChild(option);
            });
            
            certSection.appendChild(certSelect);
            
            // Certificate File Upload
            const fileLabel = document.createElement('label');
            fileLabel.textContent = 'Upload Certificate File: ';
            fileLabel.style.cssText = 'display: block; margin-bottom: 8px; font-weight: bold; margin-top: 12px;';
            certSection.appendChild(fileLabel);
            
            const fileInput = document.createElement('input');
            fileInput.type = 'file';
            fileInput.id = 'certFileInput';
            fileInput.accept = '.pdf,.jpg,.jpeg,.png';
            fileInput.style.cssText = 'width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; margin-bottom: 10px;';
            certSection.appendChild(fileInput);
            
            const fileHelper = document.createElement('small');
            fileHelper.textContent = '(Supported: PDF, JPG, PNG - Max 10MB)';
            fileHelper.style.cssText = 'display: block; color: #999; margin-bottom: 10px;';
            certSection.appendChild(fileHelper);
            
            const msgLabel = document.createElement('label');
            msgLabel.textContent = 'Message to Applicant: ';
            msgLabel.style.cssText = 'display: block; margin-bottom: 8px; font-weight: bold;';
            certSection.appendChild(msgLabel);
            
            const msgTextarea = document.createElement('textarea');
            msgTextarea.id = 'sendCertMessage';
            msgTextarea.placeholder = 'Enter a message to send with the certificate...';
            msgTextarea.style.cssText = 'width: 100%; padding: 8px; border: 1px solid #ddd; border-radius: 4px; font-family: Arial, sans-serif; min-height: 80px;';
            msgTextarea.value = `Dear ${applicantDetails.applicant_name},\n\nYour certificate has been approved and is ready for download.`;
            certSection.appendChild(msgTextarea);
            
            const sendBtn = document.createElement('button');
            sendBtn.className = 'login-btn';
            sendBtn.textContent = 'Send Certificate';
            sendBtn.style.cssText = 'width: 100%; padding: 10px; margin-top: 10px; background: #28a745; cursor: pointer; border: none; border-radius: 4px; color: white; font-weight: bold;';
            sendBtn.onclick = () => sendCertificateWithFile(userId, certSelect, fileInput, msgTextarea, modal, sendBtn);
            certSection.appendChild(sendBtn);
            
            modalContent.appendChild(certSection);
        } else {
            const errorMsg = document.createElement('p');
            errorMsg.textContent = 'Could not load user details';
            modalContent.appendChild(errorMsg);
        }
        
        // Close Button
        const closeBtn = document.createElement('button');
        closeBtn.className = 'login-btn';
        closeBtn.textContent = 'Close';
        closeBtn.style.cssText = 'padding: 10px 20px; margin-top: 20px; display: block; margin-left: auto; margin-right: auto;';
        closeBtn.onclick = () => modal.remove();
        modalContent.appendChild(closeBtn);
        
        modal.appendChild(modalContent);
        modal.onclick = (e) => { if (e.target === modal) modal.remove(); };
        
        document.body.appendChild(modal);
    } catch (error) {
        console.error('Error fetching user details:', error);
        showNotification('Error', 'Failed to load user details');
    }
}

async function sendCertificateToApplicant(userId, msgTextarea, certSelect, parentModal) {
    const selectedCertId = certSelect.value;
    const message = msgTextarea.value;
    
    if (!selectedCertId) {
        alert('Please select a certificate type');
        return;
    }
    
    if (!message.trim()) {
        alert('Please enter a message');
        return;
    }
    
    try {
        // For now, show a confirmation message
        const confirmMsg = `Send certificate to this applicant?\n\nMessage: ${message}`;
        if (confirm(confirmMsg)) {
            // You can add an API call here to save the message/notification to database
            showNotification('Success', 'Certificate sent successfully!\nApplicant has been notified.');
            parentModal.remove();
        }
    } catch (error) {
        console.error('Error sending certificate:', error);
        showNotification('Error', 'Failed to send certificate');
    }
}

async function sendCertificateWithFile(userId, certSelect, fileInput, msgTextarea, parentModal, sendBtn) {
    const selectedCertId = certSelect.value;
    const certificateFile = fileInput.files[0];
    const message = msgTextarea.value;
    
    if (!selectedCertId) {
        alert('Please select an application');
        return;
    }
    
    if (!certificateFile) {
        alert('Please select a certificate file to upload');
        return;
    }
    
    // Validate file size (max 10MB)
    const maxSize = 10 * 1024 * 1024;
    if (certificateFile.size > maxSize) {
        alert('File size must be less than 10MB');
        return;
    }
    
    // Validate file type
    const allowedTypes = ['application/pdf', 'image/jpeg', 'image/png', 'image/jpg'];
    if (!allowedTypes.includes(certificateFile.type)) {
        alert('Invalid file type. Only PDF, JPG, PNG are allowed');
        return;
    }
    
    try {
        // Show loading indicator
        const originalText = sendBtn.textContent;
        sendBtn.textContent = 'Uploading...';
        sendBtn.disabled = true;
        
        // Create FormData for file upload
        const formData = new FormData();
        formData.append('certificate', certificateFile);
        
        // Upload certificate file
        const uploadResponse = await fetch(`${API_BASE}/api/upload-certificate/${selectedCertId}`, {
            method: 'POST',
            body: formData
        });
        
        const uploadResult = await uploadResponse.json();
        
        if (!uploadResponse.ok) {
            alert(`Error uploading certificate: ${uploadResult.message}`);
            sendBtn.textContent = originalText;
            sendBtn.disabled = false;
            return;
        }
        
        // Show success and close modal
        showNotification('Success', `Certificate uploaded and sent successfully!`);
        parentModal.remove();
        
    } catch (error) {
        console.error('Error sending certificate:', error);
        alert(`Error: ${error.message}`);
        sendBtn.textContent = 'Send Certificate';
        sendBtn.disabled = false;
    }
}

// ==================== UTILITY FUNCTIONS ====================

function showNotification(title, message) {
    const titleEl = document.getElementById('notificationTitle');
    const messageEl = document.getElementById('notificationMessage');
    const modalEl = document.getElementById('notificationModal');
    
    if (titleEl) titleEl.textContent = title;
    if (messageEl) messageEl.textContent = message;
    if (modalEl) modalEl.classList.add('active');
    
    // Fallback: use browser alert if modal elements don't exist
    if (!modalEl) {
        alert(`${title}: ${message}`);
    }
}

function closeModal() {
    document.getElementById('notificationModal').classList.remove('active');
}

function showWelcomeGreeting() {
    const currentLang = localStorage.getItem('language') || 'en';
    
    // Default messages in case translations aren't loaded yet
    const defaultMessages = {
        en: {
            title: 'Welcome to Guhan E-Sevai Maiyam 💙',
            subtitle: 'Your trusted place for quick and reliable e-services.',
            desc: "We're happy to support you with care, accuracy, and dedication."
        },
        ta: {
            title: 'குகன் இ-சேவை மையத்திற்கு அன்புடன் வரவேற்கிறோம் 💙',
            subtitle: 'வேகமான மற்றும் நம்பகமான இ-சேவைகளுக்கான உங்கள் நம்பிக்கையான இடம்.',
            desc: 'அக்கறை, துல்லியம் மற்றும் அர்ப்பணிப்புடன் உங்களுக்கு சேவை செய்ய எங்கள் மகிழ்ச்சி.'
        }
    };
    
    // Get message from translations or use default
    let welcomeTitle, welcomeSubtitle, welcomeDesc;
    
    if (translations && translations.welcome_message) {
        welcomeTitle = translations.welcome_message;
        welcomeSubtitle = translations.welcome_subtitle || defaultMessages[currentLang].subtitle;
        welcomeDesc = translations.welcome_description || defaultMessages[currentLang].desc;
    } else {
        welcomeTitle = defaultMessages[currentLang].title;
        welcomeSubtitle = defaultMessages[currentLang].subtitle;
        welcomeDesc = defaultMessages[currentLang].desc;
    }
    
    // Create welcome modal
    const welcomeModal = document.createElement('div');
    welcomeModal.style.cssText = `
        position: fixed;
        top: 0;
        left: 0;
        width: 100%;
        height: 100%;
        background: rgba(0, 0, 0, 0.6);
        display: flex;
        justify-content: center;
        align-items: center;
        z-index: 10000;
    `;
    
    welcomeModal.innerHTML = `
        <div style="
            background: white;
            padding: 60px 40px;
            border-radius: 15px;
            text-align: center;
            max-width: 500px;
            animation: slideUp 0.5s ease-out;
            box-shadow: 0 10px 40px rgba(0,0,0,0.3);
        ">
            <h2 style="
                color: #00796b;
                margin: 0 0 15px 0;
                font-size: 24px;
                font-weight: bold;
            ">${welcomeTitle}</h2>
            
            <p style="
                color: #555;
                font-size: 16px;
                margin: 15px 0 20px 0;
                line-height: 1.6;
            ">${welcomeSubtitle}</p>
            
            <p style="
                color: #666;
                font-size: 14px;
                margin: 10px 0;
                line-height: 1.5;
            ">${welcomeDesc}</p>
            
            <div style="margin-top: 30px;">
                <div style="
                    width: 60px;
                    height: 60px;
                    background: linear-gradient(135deg, #00796b 0%, #00bcd4 100%);
                    border-radius: 50%;
                    margin: 0 auto 20px;
                    display: flex;
                    align-items: center;
                    justify-content: center;
                    color: white;
                    font-size: 30px;
                ">💙</div>
            </div>
        </div>
        <style>
            @keyframes slideUp {
                from {
                    opacity: 0;
                    transform: translateY(30px);
                }
                to {
                    opacity: 1;
                    transform: translateY(0);
                }
            }
        </style>
    `;
    
    document.body.appendChild(welcomeModal);
    
    // Auto remove after 2 seconds
    setTimeout(() => {
        welcomeModal.remove();
    }, 2500);
}

// ==================== Certificate Download Section ====================

let currentCertificate = null; // Store current certificate for modal operations

async function loadCertificates() {
    try {
        const response = await fetch(`${API_BASE}/api/my-applications/${currentUser.id}`);
        const applications = await response.json();
        
        // Filter approved applications with certificates
        const approvedCerts = applications.filter(app => app.status === 'approved' && app.certificate_file);
        
        const container = document.getElementById('certificatesContainer');
        const noMsg = document.getElementById('noCertificatesMsg');
        const card = document.getElementById('certificatesCard');
        
        if (!container || !noMsg || !card) return;
        
        if (approvedCerts.length === 0) {
            container.style.display = 'none';
            noMsg.style.display = 'block';
            card.style.display = 'block';
            return;
        }
        
        container.innerHTML = '';
        noMsg.style.display = 'none';
        container.style.display = 'grid';
        card.style.display = 'block';
        
        approvedCerts.forEach(cert => {
            const certName = certificateDatabase[cert.certificate_type]?.name || cert.certificate_type;
            const appliedDate = new Date(cert.applied_date).toLocaleDateString();
            const approvedDate = cert.approval_date ? new Date(cert.approval_date).toLocaleDateString() : 'N/A';
            
            const certItem = document.createElement('div');
            certItem.className = 'certificate-item';
            certItem.innerHTML = `
                <h4>
                    <i class="fas fa-certificate"></i> ${certName}
                </h4>
                <div class="cert-type">${cert.certificate_type.toUpperCase()}</div>
                <div class="cert-date">
                    <i class="fas fa-calendar"></i> Applied: ${appliedDate}
                </div>
                <div class="cert-date">
                    <i class="fas fa-check-circle"></i> Approved: ${approvedDate}
                </div>
                <button class="view-btn" onclick="showCertificateModal(${cert.id}, '${certName}', '${appliedDate}', '${approvedDate}')">
                    <i class="fas fa-download"></i> View & Download
                </button>
            `;
            container.appendChild(certItem);
        });
    } catch (error) {
        console.error('Error loading certificates:', error);
    }
}

function showCertificateModal(certId, certName, appliedDate, approvedDate) {
    const modal = document.getElementById('certificateModal');
    if (!modal) return;
    
    currentCertificate = { id: certId, name: certName };
    
    document.getElementById('certModalTitle').textContent = certName;
    document.getElementById('certDetailType').textContent = certName;
    document.getElementById('certDetailAppDate').textContent = appliedDate;
    document.getElementById('certDetailApprovalDate').textContent = approvedDate;
    document.getElementById('certDetailStatus').innerHTML = '<span class="status-badge status-approved">Approved</span>';
    
    modal.style.display = 'flex';
}

function closeCertificateModal() {
    const modal = document.getElementById('certificateModal');
    if (modal) {
        modal.style.display = 'none';
    }
    currentCertificate = null;
}

async function downloadCurrentCertificate() {
    if (!currentCertificate) return;
    
    try {
        const response = await fetch(`${API_BASE}/api/download-certificate/${currentCertificate.id}`);
        if (!response.ok) {
            showNotification('Error downloading certificate', 'error');
            return;
        }
        
        const blob = await response.blob();
        const url = window.URL.createObjectURL(blob);
        const link = document.createElement('a');
        link.href = url;
        link.download = `${currentCertificate.name}_${new Date().getTime()}.pdf`;
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
        
        showNotification('Certificate downloaded successfully', 'success');
        closeCertificateModal();
    } catch (error) {
        console.error('Error downloading certificate:', error);
        showNotification('Error downloading certificate', 'error');
    }
}

// ==================== End Certificate Section ====================

// ==================== SUPPORT / MESSAGING SECTION ====================

async function showOperators() {
    try {
        const response = await fetch(`${API_BASE}/api/operators`);
        const operators = await response.json();
        
        const container = document.getElementById('supportStaffContainer');
        if (!container) return;
        
        container.innerHTML = '';
        
        operators.forEach(operator => {
            const staffDiv = document.createElement('div');
            staffDiv.style.cssText = `
                background: #f9f9f9;
                padding: 20px;
                border-radius: 8px;
                margin-bottom: 15px;
                border: 1px solid #ddd;
            `;
            
            staffDiv.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: center; margin-bottom: 15px;">
                    <div>
                        <h4 style="margin: 0; color: #333;">${operator.name}</h4>
                        <p style="margin: 5px 0 0 0; color: #666; font-size: 14px;">${operator.title || 'Support Staff'}</p>
                        <p style="margin: 3px 0 0 0; color: #999; font-size: 12px;">${operator.email}</p>
                    </div>
                    <span style="background: #28a745; color: white; padding: 6px 12px; border-radius: 20px; font-size: 12px;">Online</span>
                </div>
                
                <div id="operatorMessages-${operator.id}" style="
                    max-height: 250px;
                    overflow-y: auto;
                    padding: 12px;
                    background: white;
                    border: 1px solid #ddd;
                    border-radius: 4px;
                    margin-bottom: 12px;
                    font-size: 13px;
                    min-height: 80px;
                ">
                    <p style="text-align: center; color: #999;">Loading messages...</p>
                </div>
                
                <textarea id="chatInput-${operator.id}" placeholder="Type your message..." style="
                    width: 100%;
                    padding: 10px;
                    border: 1px solid #ddd;
                    border-radius: 4px;
                    font-family: Arial;
                    min-height: 60px;
                    margin-bottom: 10px;
                    resize: vertical;
                "></textarea>
                
                <button onclick="sendMessageToOperator(${operator.id})" style="
                    width: 100%;
                    padding: 10px;
                    background: #17a2b8;
                    color: white;
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                    font-weight: bold;
                ">Send Message</button>
            `;
            
            container.appendChild(staffDiv);
            
            // Load existing messages
            loadOperatorMessages(operator.id);
        });
        
        showWelcomeGreeting();
        setTimeout(() => {
            document.getElementById('supportModal').style.display = 'flex';
        }, 2000);
    } catch (error) {
        console.error('Error loading operators:', error);
        alert('Error loading support staff');
    }
}

async function loadOperatorMessages(operatorId) {
    try {
        const userType = currentUser.role === 'operator' ? 'operator' : 'applicant';
        const response = await fetch(`${API_BASE}/api/get-conversation/${currentUser.id}/${userType}/${operatorId}`);
        const messages = await response.json();
        
        const messagesBox = document.getElementById(`operatorMessages-${operatorId}`);
        if (!messagesBox) return;
        
        if (!Array.isArray(messages) || messages.length === 0) {
            messagesBox.innerHTML = '<p style="text-align: center; color: #999;">No messages yet. Start a conversation!</p>';
            return;
        }
        
        messagesBox.innerHTML = '';
        messages.forEach(msg => {
            const isOwnMessage = msg.sender_id === currentUser.id;
            const msgEl = document.createElement('div');
            msgEl.style.cssText = `
                margin-bottom: 8px;
                padding: 8px 10px;
                border-radius: 8px;
                background: ${isOwnMessage ? '#d4edda' : '#e8e8e8'};
                text-align: ${isOwnMessage ? 'right' : 'left'};
                word-wrap: break-word;
            `;
            const timestamp = new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
            
            // Extract certificate URL from message if present
            const certificateUrlMatch = msg.message_text.match(/http[s]?:\/\/[^\s]+\/uploads\/certificates\/[^\s]+/);
            const certificateUrl = certificateUrlMatch ? certificateUrlMatch[0] : null;
            
            // Remove URL from message text for cleaner display
            let messageText = msg.message_text;
            if (certificateUrl) {
                messageText = messageText.replace(certificateUrl, '').trim();
            }
            
            let downloadButton = '';
            if (certificateUrl) {
                downloadButton = `
                    <div style="margin-top: 8px;">
                        <button onclick="downloadCertificateFromUrl('${certificateUrl}')" style="
                            padding: 6px 12px;
                            background: #28a745;
                            color: white;
                            border: none;
                            border-radius: 4px;
                            cursor: pointer;
                            font-size: 12px;
                            font-weight: bold;
                            display: flex;
                            align-items: center;
                            gap: 6px;
                            ${isOwnMessage ? 'margin-left: auto;' : 'margin-right: auto;'}
                        ">
                            <i class="fas fa-download"></i> Download Certificate
                        </button>
                    </div>
                `;
            }
            
            msgEl.innerHTML = `
                <div style="font-size: 12px; font-weight: bold; margin-bottom: 2px; color: #555;">
                    ${isOwnMessage ? '(You)' : '(Support)'}
                </div>
                <div>${messageText}</div>
                ${downloadButton}
                <small style="color: #999; font-size: 11px;">${timestamp}</small>
            `;
            messagesBox.appendChild(msgEl);
        });
        
        messagesBox.scrollTop = messagesBox.scrollHeight;
    } catch (error) {
        console.error('Error loading messages:', error);
        const messagesBox = document.getElementById(`operatorMessages-${operatorId}`);
        if (messagesBox) {
            messagesBox.innerHTML = '<p style="color: #c00;">Error loading messages</p>';
        }
    }
}

async function sendMessageToOperator(operatorId) {
    const chatInput = document.getElementById(`chatInput-${operatorId}`);
    const message = chatInput.value.trim();
    
    if (!message) {
        alert('Please type a message');
        return;
    }
    
    try {
        const userType = currentUser.role === 'operator' ? 'operator' : 'applicant';
        const receiverType = userType === 'operator' ? 'applicant' : 'operator';
        
        const response = await fetch(`${API_BASE}/api/send-message`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                sender_id: currentUser.id,
                sender_type: userType,
                receiver_id: operatorId,
                receiver_type: receiverType,
                message: message,
                application_id: null
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            chatInput.value = '';
            loadOperatorMessages(operatorId);
        } else {
            alert('Failed to send message');
        }
    } catch (error) {
        console.error('Error sending message:', error);
        alert('Error sending message: ' + error.message);
    }
}

// ==================== END SUPPORT / MESSAGING SECTION ====================

// File upload display
document.getElementById('aadhar-upload')?.addEventListener('change', function() {
    document.getElementById('aadhar-name').textContent = this.files[0]?.name || '';
});

document.getElementById('ration-upload')?.addEventListener('change', function() {
    document.getElementById('ration-name').textContent = this.files[0]?.name || '';
});

document.getElementById('photo-upload')?.addEventListener('change', function() {
    document.getElementById('photo-name').textContent = this.files[0]?.name || '';
});

// Close modals when clicking outside of them
window.onclick = function(event) {
    const feedbackModal = document.getElementById('feedbackModal');
    const feedbacksModal = document.getElementById('feedbacksModal');
    const certificateModal = document.getElementById('certificateModal');
    const documentsModal = document.getElementById('documentsViewModal');
    const documentsViewModal = document.getElementById('documentsViewModal');
    const userDetailsModal = document.getElementById('userDetailsModal');
    const supportModal = document.getElementById('supportModal');
    const messagesModal = document.getElementById('messagesModal');
    const conversationModal = document.getElementById('conversationModal');
    
    if (event.target === feedbackModal) {
        feedbackModal.style.display = 'none';
    }
    if (event.target === certificateModal) {
        closeCertificateModal();
    }
    if (event.target === documentsViewModal) {
        if (window.closeDocumentsModal) window.closeDocumentsModal();
    }
    if (event.target === userDetailsModal) {
        if (window.closeUserDetailsModal) window.closeUserDetailsModal();
    }
    if (event.target === supportModal) {
        supportModal.style.display = 'none';
    }
    if (event.target === messagesModal) {
        messagesModal.style.display = 'none';
    }
    if (event.target === conversationModal) {
        conversationModal.style.display = 'none';
    }
    if (event.target === feedbacksModal) {
        feedbacksModal.style.display = 'none';
    }
};

// ==================== OPERATOR MESSAGING ====================

let currentConversationApplicantId = null;

async function showAllMessages() {
    try {
        const response = await fetch(`${API_BASE}/api/get-messages/1/operator`);
        const messages = await response.json();
        
        const container = document.getElementById('messagesContainer');
        if (!container) return;
        
        container.innerHTML = '';
        
        // Group messages by applicant
        const groupedByApplicant = {};
        
        messages.forEach(msg => {
            const applicantId = msg.sender_id === 1 ? msg.receiver_id : msg.sender_id;
            if (!groupedByApplicant[applicantId]) {
                groupedByApplicant[applicantId] = {
                    applicantId: applicantId,
                    messages: [],
                    lastMessage: null,
                    unreadCount: 0
                };
            }
            groupedByApplicant[applicantId].messages.push(msg);
            groupedByApplicant[applicantId].lastMessage = msg;
            if (!msg.is_read && msg.receiver_id === 1) {
                groupedByApplicant[applicantId].unreadCount++;
            }
        });
        
        // Display conversation cards
        Object.values(groupedByApplicant).forEach(conv => {
            const lastMsg = conv.lastMessage;
            const timestamp = new Date(lastMsg.created_at).toLocaleString([], { 
                year: 'numeric', 
                month: 'short', 
                day: 'numeric',
                hour: '2-digit', 
                minute: '2-digit' 
            });
            
            const card = document.createElement('div');
            card.style.cssText = `
                background: white;
                border: 1px solid #ddd;
                border-radius: 8px;
                padding: 15px;
                cursor: pointer;
                transition: all 0.3s;
            `;
            card.onmouseover = () => card.style.boxShadow = '0 4px 12px rgba(0,0,0,0.1)';
            card.onmouseout = () => card.style.boxShadow = 'none';
            
            card.innerHTML = `
                <div style="display: flex; justify-content: space-between; align-items: start; margin-bottom: 10px;">
                    <div>
                        <h4 style="margin: 0 0 5px 0; color: #333;">Applicant ID: ${conv.applicantId}</h4>
                        <small style="color: #999;">${timestamp}</small>
                    </div>
                    ${conv.unreadCount > 0 ? `<span style="background: #dc3545; color: white; padding: 2px 8px; border-radius: 12px; font-size: 12px; font-weight: bold;">${conv.unreadCount}</span>` : ''}
                </div>
                <div style="background: #f0f0f0; padding: 10px; border-radius: 5px; margin-bottom: 10px; min-height: 50px;">
                    <p style="margin: 0; color: #555; font-size: 13px; word-wrap: break-word;">
                        <strong>${lastMsg.sender_id === 1 ? 'You: ' : 'Applicant: '}</strong>
                        ${lastMsg.message_text.substring(0, 80)}${lastMsg.message_text.length > 80 ? '...' : ''}
                    </p>
                </div>
                <button onclick="viewConversation(${conv.applicantId})" style="
                    width: 100%;
                    padding: 8px;
                    background: #17a2b8;
                    color: white;
                    border: none;
                    border-radius: 4px;
                    cursor: pointer;
                    font-weight: bold;
                ">View Conversation</button>
            `;
            
            container.appendChild(card);
        });
        
        if (Object.keys(groupedByApplicant).length === 0) {
            container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #999; padding: 40px;">No messages yet</p>';
        }
        
        document.getElementById('messagesModal').style.display = 'flex';
    } catch (error) {
        console.error('Error loading messages:', error);
        alert('Error loading messages');
    }
}

// ==================== OPERATOR FEEDBACKS ====================

async function showFeedbacks() {
    // Prevent duplicate invocations when modal already open or a load is in progress
    const modalEl = document.getElementById('feedbacksModal');
    if (modalEl && modalEl.style.display === 'flex') return;
    if (window._loadingFeedbacks) return;
    window._loadingFeedbacks = true;
    try {
        const response = await fetch(`${API_BASE}/api/approved-applications`);
        const apps = await response.json();

        const feedbacks = apps.filter(a => a.feedback && a.feedback.trim().length > 0);
        const container = document.getElementById('feedbacksContainer');
        if (!container) return;

        container.innerHTML = '';

        if (feedbacks.length === 0) {
            container.innerHTML = '<p style="grid-column: 1/-1; text-align: center; color: #999; padding: 40px;">No feedback submitted yet</p>';
            document.getElementById('feedbacksModal').style.display = 'flex';
            return;
        }

        feedbacks.forEach(f => {
            const card = document.createElement('div');
            card.style.cssText = 'background: white; border: 1px solid #ddd; border-radius: 8px; padding: 15px;';
            const certName = certificateDatabase[f.certificate_type]?.name || f.certificate_type;

            card.innerHTML = `
                <div style="display:flex;justify-content:space-between;align-items:start;margin-bottom:8px;">
                    <div>
                        <h4 style="margin:0 0 6px 0; color:#333;">${f.applicant_name || ('Applicant #' + f.applicant_id)}</h4>
                        <small style="color:#999;">Applied: ${new Date(f.applied_date).toLocaleString()}</small>
                    </div>
                </div>
                <p style="margin:8px 0 0 0; color:#333;"><strong>Certificate:</strong> ${certName}</p>
                <div style="margin-top:10px; background:#f8f9fa; padding:10px; border-radius:6px; color:#333; white-space:pre-wrap;">${f.feedback}</div>
                <div style="margin-top:12px; display:flex; gap:8px;">
                    <button onclick="openApplicationModal(${f.id})" class="login-btn" style="flex:1; padding:8px; background:#6c63ff; color:white; border:none; border-radius:4px;">View Application</button>
                </div>
            `;

            container.appendChild(card);
        });

        document.getElementById('feedbacksModal').style.display = 'flex';
    } catch (error) {
        console.error('Error loading feedbacks:', error);
        alert('Failed to load feedbacks');
    }
    finally {
        window._loadingFeedbacks = false;
    }
}

function closeFeedbacksModal() {
    const el = document.getElementById('feedbacksModal');
    if (el) el.style.display = 'none';
}

async function viewConversation(applicantId) {
    try {
        currentConversationApplicantId = applicantId;
        const response = await fetch(`${API_BASE}/api/get-conversation/1/operator/${applicantId}`);
        const messages = await response.json();
        
        document.getElementById('conversationApplicantName').textContent = 'Applicant #' + applicantId;
        
        const msgContainer = document.getElementById('conversationMessages');
        if (!msgContainer) return;
        
        msgContainer.innerHTML = '';
        
        if (!Array.isArray(messages) || messages.length === 0) {
            msgContainer.innerHTML = '<p style="text-align: center; color: #999;">No messages in this conversation</p>';
        } else {
            messages.forEach(msg => {
                const isOperator = msg.sender_id === 1 && msg.sender_type === 'operator';
                const msgEl = document.createElement('div');
                msgEl.style.cssText = `
                    margin-bottom: 10px;
                    padding: 10px 12px;
                    border-radius: 8px;
                    background: ${isOperator ? '#d4edda' : '#e8e8e8'};
                    text-align: ${isOperator ? 'right' : 'left'};
                    word-wrap: break-word;
                `;
                const timestamp = new Date(msg.created_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' });
                
                // Extract certificate URL from message if present
                const certificateUrlMatch = msg.message_text.match(/http[s]?:\/\/[^\s]+\/uploads\/certificates\/[^\s]+/);
                const certificateUrl = certificateUrlMatch ? certificateUrlMatch[0] : null;
                
                // Remove URL from message text for cleaner display
                let messageText = msg.message_text;
                if (certificateUrl) {
                    messageText = messageText.replace(certificateUrl, '').trim();
                }
                
                let downloadButton = '';
                if (certificateUrl) {
                    downloadButton = `
                        <div style="margin-top: 8px;">
                            <button onclick="downloadCertificateFromUrl('${certificateUrl}')" style="
                                padding: 6px 12px;
                                background: #28a745;
                                color: white;
                                border: none;
                                border-radius: 4px;
                                cursor: pointer;
                                font-size: 12px;
                                font-weight: bold;
                                display: flex;
                                align-items: center;
                                gap: 6px;
                                ${isOperator ? 'margin-left: auto;' : 'margin-right: auto;'}
                            ">
                                <i class="fas fa-download"></i> Download Certificate
                            </button>
                        </div>
                    `;
                }
                
                msgEl.innerHTML = `
                    <div style="font-size: 12px; font-weight: bold; margin-bottom: 3px; color: #555;">
                        ${isOperator ? 'You (Operator)' : 'Applicant'}
                    </div>
                    <div>${messageText}</div>
                    ${downloadButton}
                    <small style="color: #999; font-size: 11px;">${timestamp}</small>
                `;
                msgContainer.appendChild(msgEl);
            });
        }
        
        msgContainer.scrollTop = msgContainer.scrollHeight;
        document.getElementById('conversationModal').style.display = 'flex';
    } catch (error) {
        console.error('Error loading conversation:', error);
        alert('Error loading conversation');
    }
}

async function sendOperatorReply() {
    const replyInput = document.getElementById('operatorReplyInput');
    const message = replyInput.value.trim();
    
    if (!message || !currentConversationApplicantId) {
        alert('Please type a message');
        return;
    }
    
    try {
        const response = await fetch(`${API_BASE}/api/send-message`, {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
                sender_id: 1,
                sender_type: 'operator',
                receiver_id: currentConversationApplicantId,
                receiver_type: 'applicant',
                message: message,
                application_id: null
            })
        });
        
        const result = await response.json();
        
        if (result.success) {
            replyInput.value = '';
            viewConversation(currentConversationApplicantId);
        } else {
            alert('Failed to send reply');
        }
    } catch (error) {
        console.error('Error sending reply:', error);
        alert('Error sending reply: ' + error.message);
    }
}

function closeMessagesModal() {
    document.getElementById('messagesModal').style.display = 'none';
}

function closeConversationModal() {
    document.getElementById('conversationModal').style.display = 'none';
}

// ==================== FILTER APPLICATIONS ====================

async function filterApplications(status) {
    try {
        let applications = [];
        let title = '';
        
        if (status === 'pending') {
            const response = await fetch(`${API_BASE}/api/pending-applications`);
            applications = await response.json();
            title = 'Pending Applications';
        } else if (status === 'approved') {
            const response = await fetch(`${API_BASE}/api/approved-applications`);
            applications = await response.json();
            title = 'Approved Applications';
        } else if (status === 'rejected') {
            const response = await fetch(`${API_BASE}/api/rejected-applications`);
            applications = await response.json();
            title = 'Rejected Applications';
        } else if (status === 'total') {
            // Fetch all applications
            const pending = await fetch(`${API_BASE}/api/pending-applications`);
            const approved = await fetch(`${API_BASE}/api/approved-applications`);
            const rejected = await fetch(`${API_BASE}/api/rejected-applications`);
            
            applications = [
                ...(await pending.json()),
                ...(await approved.json()),
                ...(await rejected.json())
            ];
            title = 'All Applications';
        }
        
        // Display in modal
        const modalTitle = document.getElementById('filterModalTitle');
        modalTitle.innerHTML = `<i class="fas fa-filter"></i> ${title}`;
        
        const filterTableBody = document.getElementById('filterTableBody');
        filterTableBody.innerHTML = '';
        
        applications.forEach(app => {
            const certName = certificateDatabase[app.certificate_type]?.name || app.certificate_type;
            const row = document.createElement('tr');
            row.style.cssText = 'border-bottom: 1px solid #eee; transition: background-color 0.2s; table-layout: fixed;';
            row.onmouseover = function() { this.style.backgroundColor = '#f9f9f9'; };
            row.onmouseout = function() { this.style.backgroundColor = 'white'; };
            
            let statusBadge = '';
            if (app.status === 'pending') {
                statusBadge = '<span style="background: #fff3cd; color: #856404; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: 600;">Pending</span>';
            } else if (app.status === 'approved') {
                statusBadge = '<span style="background: #d4edda; color: #155724; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: 600;">Approved</span>';
            } else if (app.status === 'rejected') {
                statusBadge = '<span style="background: #f8d7da; color: #721c24; padding: 4px 8px; border-radius: 4px; font-size: 12px; font-weight: 600;">Rejected</span>';
            }
            
            let actionButton = '';
            if (app.status === 'pending') {
                actionButton = `<button onclick="openApplicationModal(${app.id})" style="padding: 6px 10px; font-size: 11px; background: #6c63ff; border: none; border-radius: 4px; color: white; cursor: pointer; white-space: nowrap;"><i class="fas fa-tasks"></i> Process</button>`;
            } else {
                actionButton = `<span style="color: #999; font-size: 12px;">-</span>`;
            }
            
            // Check if documents are uploaded
            const documentsStatus = (app.aadhar_path || app.ration_card_path || app.land_certificate_path) ? 
                '<span style="color: #28a745; font-weight: 600;"><i class="fas fa-check"></i> Uploaded</span>' : 
                '<span style="color: #dc3545;"><i class="fas fa-times"></i> Pending</span>';
            
            row.innerHTML = `
                <td style="padding: 15px; color: #666; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${new Date(app.applied_date).toLocaleDateString()}</td>
                <td style="padding: 15px; color: #666; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${app.applicant_name}</td>
                <td style="padding: 15px; color: #666; font-size: 14px; white-space: nowrap; overflow: hidden; text-overflow: ellipsis;">${certName}</td>
                <td style="padding: 15px; text-align: left;">${statusBadge}</td>
                <td style="padding: 15px;">${documentsStatus}</td>
                <td style="padding: 15px; text-align: center;">${actionButton}</td>
            `;
            filterTableBody.appendChild(row);
        });
        
        // Show modal
        document.getElementById('filterModal').style.display = 'block';
        
    } catch (error) {
        console.error('Error filtering applications:', error);
        showNotification('Error', 'Failed to load applications');
    }
}

function closeFilterModal() {
    document.getElementById('filterModal').style.display = 'none';
}

// ==================== END OPERATOR MESSAGING ====================