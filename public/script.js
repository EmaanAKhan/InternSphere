// Global state
let currentUser = null;
let currentSession = null;
let allData = {
    internships: [],
    courses: [],
    companies: [],
    startups: []
};
let availableSkills = [];
let selectedSkills = new Map(); // skill name -> level

// Initialize app
document.addEventListener('DOMContentLoaded', function() {
    loadAvailableSkills();
    checkAuthState();
    
    // Show landing page initially
    updateAuthUI();
});

// Navigation
function showSection(sectionName) {
    document.querySelectorAll('.section').forEach(section => {
        section.classList.remove('active');
    });
    document.getElementById(sectionName).classList.add('active');
    
    // Load section-specific data
    switch(sectionName) {
        case 'home':
            loadTrendingInternships();
            loadTopCompanies();
            break;
        case 'internships':
            loadAllInternships();
            break;
        case 'courses':
            loadAllCourses();
            break;
        case 'startups':
            loadAllStartups();
            break;
    }
}

// Load all data from API
async function loadAllData() {
    try {
        const [internships, courses, companies, startups] = await Promise.all([
            fetch('/api/internships').then(r => r.json()),
            fetch('/api/courses').then(r => r.json()),
            fetch('/api/companies').then(r => r.json()),
            fetch('/api/startups').then(r => r.json())
        ]);
        
        allData = { internships, courses, companies, startups };
        loadTrendingInternships();
        loadTopCompanies();
    } catch (error) {
        console.error('Error loading data:', error);
    }
}

// Load trending internships for home page
function loadTrendingInternships() {
    const carousel = document.getElementById('trending-carousel');
    const trending = allData.internships
        .sort((a, b) => (b.priority || 0) - (a.priority || 0))
        .slice(0, 3);
    
    carousel.innerHTML = trending.map(internship => `
        <div class="internship-card">
            <div class="card-header">
                <div class="trending-badge">🔥 Trending</div>
                <div class="rating">★ ${internship.rating || 4.5}</div>
            </div>
            <h3 class="internship-title">${internship.title}</h3>
            <div class="company-info">
                <span class="company-name">${internship.company}</span>
                <span class="company-domain">${internship.type}</span>
            </div>
            <div class="internship-details">
                <div class="detail-item">
                    <span class="label">💰 Stipend:</span>
                    <span class="value">${internship.stipend || '$2000/month'}</span>
                </div>
                <div class="detail-item">
                    <span class="label">📍 Location:</span>
                    <span class="value">${internship.location}</span>
                </div>
                <div class="detail-item">
                    <span class="label">⏱️ Duration:</span>
                    <span class="value">${internship.duration || '3 months'}</span>
                </div>
            </div>
            <div class="skills-section">
                <span class="skills-label">Required Skills:</span>
                <div class="skills-tags">
                    ${internship.skills.map(skill => `<span class="skill-chip">${skill}</span>`).join('')}
                </div>
            </div>
            <button class="apply-btn primary" onclick="applyToInternship(${internship.id})">
                Apply Now
            </button>
        </div>
    `).join('');
}

// Load top companies
function loadTopCompanies() {
    const grid = document.getElementById('companies-grid');
    const topCompanies = allData.companies
        .sort((a, b) => (b.rating || 0) - (a.rating || 0))
        .slice(0, 4);
    
    grid.innerHTML = topCompanies.map(company => `
        <div class="card">
            <h3>${company.name}</h3>
            <p>${company.industry}</p>
            <p>Rating: ${company.rating}/100</p>
        </div>
    `).join('');
}

// Load all internships
function loadAllInternships() {
    const grid = document.getElementById('internships-grid');
    grid.innerHTML = allData.internships.map(internship => `
        <div class="internship-card">
            <div class="card-header">
                <div class="rating">★ ${internship.rating || 4.5}</div>
            </div>
            <h3 class="internship-title">${internship.title}</h3>
            <div class="company-info">
                <span class="company-name">${internship.company}</span>
                <span class="company-domain">${internship.type}</span>
            </div>
            <div class="internship-details">
                <div class="detail-item">
                    <span class="label">💰</span>
                    <span class="value">${internship.stipend || '$2000/month'}</span>
                </div>
                <div class="detail-item">
                    <span class="label">📍</span>
                    <span class="value">${internship.location}</span>
                </div>
                <div class="detail-item">
                    <span class="label">⏱️</span>
                    <span class="value">${internship.duration || '3 months'}</span>
                </div>
            </div>
            <div class="skills-section">
                <div class="skills-tags">
                    ${internship.skills.map(skill => `<span class="skill-chip">${skill}</span>`).join('')}
                </div>
            </div>
            <button class="apply-btn primary" onclick="applyToInternship(${internship.id})">
                Apply
            </button>
        </div>
    `).join('');
}

// Load all courses
function loadAllCourses() {
    const grid = document.getElementById('courses-grid');
    grid.innerHTML = allData.courses.map(course => `
        <div class="course-card">
            <div class="card-header">
                <div class="rating">★ ${course.rating || 4.2}</div>
            </div>
            <h3 class="course-title">${course.title}</h3>
            <div class="provider-info">
                <span class="provider-name">${course.provider}</span>
            </div>
            <div class="course-details">
                <div class="detail-item">
                    <span class="label">⏱️ Duration:</span>
                    <span class="value">${course.duration} weeks</span>
                </div>
            </div>
            <div class="skills-section">
                <span class="skills-label">You'll Learn:</span>
                <div class="skills-tags">
                    ${course.skills.map(skill => `<span class="skill-chip learn">${skill}</span>`).join('')}
                </div>
            </div>
            <button class="apply-btn secondary" onclick="visitCourse(${course.id})">
                Go to Course
            </button>
        </div>
    `).join('');
}

// Load all startups
function loadAllStartups() {
    const grid = document.getElementById('startups-grid');
    grid.innerHTML = allData.startups.map(startup => `
        <div class="startup-card">
            <div class="card-header">
                <div class="stage-badge ${startup.stage.toLowerCase().replace(' ', '-')}">${startup.stage}</div>
            </div>
            <h3 class="startup-name">${startup.name}</h3>
            <p class="startup-description">${startup.description}</p>
            <div class="startup-details">
                <div class="detail-item">
                    <span class="label">🚀 Stage:</span>
                    <span class="value">${startup.stage}</span>
                </div>
            </div>
            <button class="apply-btn tertiary" onclick="visitStartup('${startup.website}')">
                Visit Startup
            </button>
        </div>
    `).join('');
}

// Load available skills
async function loadAvailableSkills() {
    try {
        availableSkills = await fetch('/api/skills').then(r => r.json());
        console.log('Loaded skills:', availableSkills);
    } catch (error) {
        console.error('Error loading skills:', error);
        availableSkills = ['HTML', 'CSS', 'JavaScript', 'Python', 'Java', 'React'];
    }
}

// Update skills list
function updateSkillsList(containerId) {
    const container = document.getElementById(containerId);
    if (!container) return;
    
    container.innerHTML = availableSkills.map(skill => `
        <div class="skill-item" data-skill="${skill}" onclick="toggleSkill('${skill}')">
            <span class="skill-name">${skill}</span>
            <div class="skill-level">
                <select class="level-select" onchange="setSkillLevel('${skill}', this.value)" onclick="event.stopPropagation()">
                    <option value="Beginner">Beginner</option>
                    <option value="Intermediate">Intermediate</option>
                    <option value="Advanced">Advanced</option>
                </select>
            </div>
        </div>
    `).join('');
}

function toggleSkill(skillName) {
    const skillItems = document.querySelectorAll(`[data-skill="${skillName}"]`);
    
    if (selectedSkills.has(skillName)) {
        selectedSkills.delete(skillName);
        skillItems.forEach(item => item.classList.remove('selected'));
    } else {
        selectedSkills.set(skillName, 'Beginner');
        skillItems.forEach(item => {
            item.classList.add('selected');
            const select = item.querySelector('.level-select');
            if (select) select.value = 'Beginner';
        });
    }
    
    updateSelectedSkillsDisplay();
}

function setSkillLevel(skillName, level) {
    if (selectedSkills.has(skillName)) {
        selectedSkills.set(skillName, level);
        updateSelectedSkillsDisplay();
    }
}

function updateSelectedSkillsDisplay() {
    const countElement = document.getElementById('skill-count');
    const displayElement = document.getElementById('selected-skills-display');
    const submitButton = document.querySelector('.create-account-btn');
    
    if (countElement) countElement.textContent = selectedSkills.size;
    
    if (displayElement) {
        displayElement.innerHTML = Array.from(selectedSkills.entries()).map(([skill, level]) => `
            <span class="selected-skill-tag">
                ${skill}
                <span class="skill-level-badge">${level}</span>
                <button type="button" class="remove-skill" onclick="removeSkill('${skill}')">&times;</button>
            </span>
        `).join('');
    }
    
    if (submitButton) {
        submitButton.disabled = selectedSkills.size === 0;
    }
}

function removeSkill(skillToRemove) {
    selectedSkills.delete(skillToRemove);
    const skillItems = document.querySelectorAll(`[data-skill="${skillToRemove}"]`);
    skillItems.forEach(item => item.classList.remove('selected'));
    updateSelectedSkillsDisplay();
}

// Authentication Modal Functions
function openSignupModal() {
    document.getElementById('signupModal').style.display = 'block';
    selectedSkills.clear();
    goToStep1();
    setupPasswordValidation();
}

function closeSignupModal() {
    document.getElementById('signupModal').style.display = 'none';
}

function openLoginModal() {
    document.getElementById('loginModal').style.display = 'block';
}

function closeLoginModal() {
    document.getElementById('loginModal').style.display = 'none';
}

function openProfileModal() {
    if (!currentUser) {
        openLoginModal();
        return;
    }
    loadUserProfile();
    document.getElementById('profileModal').style.display = 'block';
}

function closeProfileModal() {
    document.getElementById('profileModal').style.display = 'none';
}

// Sign-up flow functions
function goToStep1() {
    document.getElementById('signup-step-1').classList.add('active');
    document.getElementById('signup-step-2').classList.remove('active');
    document.getElementById('step1').classList.add('active');
    document.getElementById('step2').classList.remove('active');
}

function goToStep2() {
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    
    if (!firstName || !lastName || !email || !password) {
        showMessage('Please fill in all required fields', 'error');
        return;
    }
    
    if (!isValidPassword(password)) {
        showMessage('Please ensure your password meets all requirements', 'error');
        return;
    }
    
    document.getElementById('signup-step-1').classList.remove('active');
    document.getElementById('signup-step-2').classList.add('active');
    document.getElementById('step1').classList.remove('active');
    document.getElementById('step2').classList.add('active');
    
    // Load skills when going to step 2
    updateSkillsList('skills-list');
}

function setupPasswordValidation() {
    const passwordInput = document.getElementById('signupPassword');
    passwordInput.addEventListener('input', function() {
        validatePasswordRequirements(this.value);
    });
}

function validatePasswordRequirements(password) {
    const requirements = {
        'req-length': password.length >= 8,
        'req-upper': /[A-Z]/.test(password),
        'req-lower': /[a-z]/.test(password),
        'req-number': /\d/.test(password),
        'req-symbol': /[@$!%*?&]/.test(password)
    };
    
    Object.keys(requirements).forEach(reqId => {
        const element = document.getElementById(reqId);
        if (element) {
            element.className = requirements[reqId] ? 'valid' : '';
        }
    });
}

function isValidPassword(password) {
    return password.length >= 8 &&
           /[A-Z]/.test(password) &&
           /[a-z]/.test(password) &&
           /\d/.test(password) &&
           /[@$!%*?&]/.test(password);
}

// Check authentication state
function checkAuthState() {
    const sessionId = localStorage.getItem('sessionId');
    if (sessionId) {
        currentSession = sessionId;
        loadUserFromSession();
    }
}

// Load user from session
async function loadUserFromSession() {
    if (!currentSession) return;
    
    try {
        const response = await fetch(`/api/profile/${currentSession}`);
        if (response.ok) {
            currentUser = await response.json();
            updateAuthUI();
        } else {
            logout();
        }
    } catch (error) {
        console.error('Error loading user:', error);
        logout();
    }
}

// Update authentication UI
function updateAuthUI() {
    const landingPage = document.getElementById('landing-page');
    const mainDashboard = document.getElementById('main-dashboard');
    const userName = document.getElementById('user-name');
    
    if (currentUser) {
        landingPage.style.display = 'none';
        mainDashboard.style.display = 'block';
        userName.textContent = `${currentUser.firstName} ${currentUser.lastName}`;
        
        // Load dashboard data
        loadAllData();
        loadRecommendations();
        showSection('home');
    } else {
        landingPage.style.display = 'block';
        mainDashboard.style.display = 'none';
    }
}

// Handle signup form submission
document.getElementById('signupForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const firstName = document.getElementById('firstName').value.trim();
    const lastName = document.getElementById('lastName').value.trim();
    const email = document.getElementById('signupEmail').value.trim();
    const password = document.getElementById('signupPassword').value;
    
    // If no skills selected, add a default one
    if (selectedSkills.size === 0) {
        selectedSkills.set('JavaScript', 'Beginner');
    }
    
    const skillsArray = Array.from(selectedSkills.entries()).map(([name, level]) => ({ name, level }));
    
    console.log('Submitting with skills:', skillsArray);
    
    try {
        const response = await fetch('/api/register', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({
                firstName,
                lastName,
                email,
                password,
                skills: skillsArray
            })
        });
        
        const result = await response.json();
        console.log('Server response:', result);
        
        if (result.success) {
            currentUser = result.user;
            currentSession = result.sessionId;
            localStorage.setItem('sessionId', currentSession);
            updateAuthUI();
            closeSignupModal();
            showMessage('Account created successfully!', 'success');
            document.getElementById('signupForm').reset();
            selectedSkills.clear();
            updateSelectedSkillsDisplay();
        } else {
            console.error('Registration failed:', result);
            const errorMsg = result.error || (result.errors && result.errors[0] && result.errors[0].msg) || 'Registration failed';
            showMessage(errorMsg, 'error');
        }
    } catch (error) {
        console.error('Error during registration:', error);
        showMessage('Registration failed. Please try again.', 'error');
    }
});

// Handle login form submission
document.getElementById('loginForm').addEventListener('submit', async function(e) {
    e.preventDefault();
    
    const email = document.getElementById('loginEmail').value;
    const password = document.getElementById('loginPassword').value;
    
    try {
        const response = await fetch('/api/login', {
            method: 'POST',
            headers: {
                'Content-Type': 'application/json'
            },
            body: JSON.stringify({ email, password })
        });
        
        const result = await response.json();
        
        if (result.success) {
            currentUser = result.user;
            currentSession = result.sessionId;
            localStorage.setItem('sessionId', currentSession);
            updateAuthUI();
            closeLoginModal();
            showMessage('Login successful!', 'success');
            document.getElementById('loginForm').reset();
        } else {
            showMessage(result.error || 'Login failed', 'error');
        }
    } catch (error) {
        console.error('Error during login:', error);
        showMessage('Login failed. Please try again.', 'error');
    }
});

// Show message to user
function showMessage(message, type) {
    const existingMessages = document.querySelectorAll('.error-message, .success-message');
    existingMessages.forEach(msg => msg.remove());
    
    const messageDiv = document.createElement('div');
    messageDiv.className = type === 'error' ? 'error-message' : 'success-message';
    messageDiv.textContent = message;
    
    const openModal = document.querySelector('.modal[style*="block"] .modal-content');
    if (openModal) {
        openModal.insertBefore(messageDiv, openModal.firstChild);
    } else {
        document.body.insertBefore(messageDiv, document.body.firstChild);
    }
    
    setTimeout(() => messageDiv.remove(), 5000);
}

// Load user profile
function loadUserProfile() {
    if (!currentUser) return;
    
    document.getElementById('profile-name').textContent = `${currentUser.firstName} ${currentUser.lastName}`;
    document.getElementById('profile-email').textContent = currentUser.email;
    document.getElementById('profile-initials').textContent = `${currentUser.firstName[0]}${currentUser.lastName[0]}`;
    
    const skillsContainer = document.getElementById('profile-skills');
    skillsContainer.innerHTML = currentUser.skills.map(skill => 
        `<span class="skill-tag">${skill.name} <span class="skill-level-badge">${skill.level}</span></span>`
    ).join('');
}

// Edit profile
function editProfile() {
    document.getElementById('profile-info').style.display = 'none';
    document.getElementById('profileEditForm').style.display = 'block';
    
    selectedSkills.clear();
    currentUser.skills.forEach(skill => {
        selectedSkills.set(skill.name, skill.level);
    });
    
    updateSkillsList('edit-skills-list');
    
    setTimeout(() => {
        document.querySelectorAll('.skill-item').forEach(item => {
            const skillName = item.dataset.skill;
            if (selectedSkills.has(skillName)) {
                item.classList.add('selected');
                const select = item.querySelector('.level-select');
                if (select) select.value = selectedSkills.get(skillName);
            }
        });
    }, 100);
}

function saveProfile() {
    const skillsArray = Array.from(selectedSkills.entries()).map(([name, level]) => ({ name, level }));
    
    if (skillsArray.length === 0) {
        showMessage('Please select at least one skill', 'error');
        return;
    }
    
    fetch(`/api/profile/${currentSession}`, {
        method: 'PUT',
        headers: {
            'Content-Type': 'application/json'
        },
        body: JSON.stringify({ skills: skillsArray })
    })
    .then(r => r.json())
    .then(result => {
        if (result.success) {
            currentUser = result.user;
            loadUserProfile();
            cancelEdit();
            showMessage('Profile updated successfully!', 'success');
            loadRecommendations();
        } else {
            showMessage(result.error || 'Update failed', 'error');
        }
    })
    .catch(error => {
        console.error('Error updating profile:', error);
        showMessage('Update failed. Please try again.', 'error');
    });
}

function cancelEdit() {
    document.getElementById('profile-info').style.display = 'block';
    document.getElementById('profileEditForm').style.display = 'none';
}

function logout() {
    if (currentSession) {
        fetch(`/api/logout/${currentSession}`, { method: 'POST' });
    }
    
    currentUser = null;
    currentSession = null;
    localStorage.removeItem('sessionId');
    closeProfileModal();
    updateAuthUI();
    showMessage('Logged out successfully', 'success');
}

// Load personalized recommendations
async function loadRecommendations() {
    if (!currentSession) return;
    
    try {
        const recommendations = await fetch(`/api/recommendations/${currentSession}`)
            .then(r => r.json());
        
        const container = document.getElementById('recommendations-list');
        if (recommendations.length === 0) {
            container.innerHTML = '<p>No recommendations found. Try updating your skills!</p>';
        } else {
            container.innerHTML = recommendations.map(rec => `
                <div class="recommendation-item">
                    <div class="match-score">Score: ${rec.score}</div>
                    <h4>${rec.title}</h4>
                    <p><strong>${rec.company}</strong> • ${rec.location}</p>
                    <div class="skills-tags">
                        ${rec.matchingSkills.map(skill => `<span class="skill-tag">${skill}</span>`).join('')}
                    </div>
                    <button class="apply-btn" onclick="applyToInternship(${rec.id})" style="margin-top: 1rem;">
                        Apply Now
                    </button>
                </div>
            `).join('');
        }
    } catch (error) {
        console.error('Error loading recommendations:', error);
    }
}

// External redirect functions
function applyToInternship(internshipId) {
    const internship = allData.internships.find(i => i.id === internshipId);
    if (internship) {
        window.open(`https://careers.${internship.company.toLowerCase().replace(/\s+/g, '')}.com/apply/${internshipId}`, '_blank');
    }
}

function visitCourse(courseId) {
    const course = allData.courses.find(c => c.id === courseId);
    if (course) {
        window.open(`https://courses.${course.provider.toLowerCase().replace(/\s+/g, '')}.com/course/${courseId}`, '_blank');
    }
}

function visitStartup(website) {
    window.open(website, '_blank');
}

// Close modal when clicking outside
window.onclick = function(event) {
    const modals = ['profileModal', 'signupModal', 'loginModal'];
    modals.forEach(modalId => {
        const modal = document.getElementById(modalId);
        if (event.target === modal) {
            modal.style.display = 'none';
        }
    });
}

// Don't initialize with home section - let updateAuthUI handle it