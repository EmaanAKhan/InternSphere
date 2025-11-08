const express = require('express');
const bcrypt = require('bcrypt');
const jwt = require('jsonwebtoken');
const { body, validationResult } = require('express-validator');
const fs = require('fs');
const path = require('path');

const app = express();
const PORT = 7000;
const JWT_SECRET = 'internsphere_secret_key';

app.use(express.json());
app.use(express.static('public'));

// Load data from C++ export
let data = {};
try {
    const jsonData = fs.readFileSync('internsphere_export.json', 'utf8');
    data = JSON.parse(jsonData);
} catch (error) {
    console.log('No export file found. Run C++ backend first.');
    data = { internships: [], courses: [], companies: [], startups: [] };
}

// File paths for data storage
const USERS_FILE = 'data/users.json';
const SESSIONS_FILE = 'data/sessions.json';

// Ensure data directory exists
if (!fs.existsSync('data')) {
    fs.mkdirSync('data');
}

// Load data from files
function loadUsers() {
    try {
        if (fs.existsSync(USERS_FILE)) {
            const data = fs.readFileSync(USERS_FILE, 'utf8');
            return new Map(JSON.parse(data));
        }
    } catch (error) {
        console.log('Error loading users:', error.message);
    }
    return new Map();
}

function loadSessions() {
    try {
        if (fs.existsSync(SESSIONS_FILE)) {
            const data = fs.readFileSync(SESSIONS_FILE, 'utf8');
            return new Map(JSON.parse(data));
        }
    } catch (error) {
        console.log('Error loading sessions:', error.message);
    }
    return new Map();
}

function saveUsers() {
    try {
        fs.writeFileSync(USERS_FILE, JSON.stringify([...users]), 'utf8');
    } catch (error) {
        console.error('Error saving users:', error.message);
    }
}

function saveSessions() {
    try {
        fs.writeFileSync(SESSIONS_FILE, JSON.stringify([...sessions]), 'utf8');
    } catch (error) {
        console.error('Error saving sessions:', error.message);
    }
}

// Initialize data
const users = loadUsers();
const sessions = loadSessions();

// Validation rules
const registerValidation = [
    body('firstName').notEmpty().isLength({ max: 50 }),
    body('lastName').notEmpty().isLength({ max: 50 }),
    body('email').isEmail(),
    body('password').isLength({ min: 6 }),
    body('skills').isArray({ min: 1 })
];

const loginValidation = [
    body('email').isEmail(),
    body('password').optional().isLength({ min: 8 }).matches(/^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]/)
];

// Routes
app.get('/api/internships', (req, res) => {
    res.json(data.internships || []);
});

app.get('/api/courses', (req, res) => {
    const { search } = req.query;
    let courses = data.courses || [];
    
    if (search) {
        const query = search.toLowerCase();
        courses = courses.filter(course => 
            course.title.toLowerCase().includes(query) ||
            course.skills.some(skill => skill.toLowerCase().includes(query)) ||
            course.provider.toLowerCase().includes(query)
        );
    }
    
    res.json(courses);
});

app.get('/api/companies', (req, res) => {
    res.json(data.companies || []);
});

app.get('/api/startups', (req, res) => {
    res.json(data.startups || []);
});

app.post('/api/register', async (req, res) => {
    const { firstName, lastName, email, password, skills } = req.body;
    console.log('Registration attempt:', { firstName, lastName, email, skillsCount: skills?.length });
    
    // Basic validation
    if (!firstName || !lastName || !email || !password) {
        return res.status(400).json({ error: 'All fields are required' });
    }
    
    if (!skills || !Array.isArray(skills) || skills.length === 0) {
        return res.status(400).json({ error: 'At least one skill is required' });
    }
    
    // Check if user already exists
    if (users.has(email)) {
        return res.status(400).json({ error: 'User already exists with this email' });
    }
    
    try {
        // Hash password
        const hashedPassword = await bcrypt.hash(password, 10);
        
        // Create user
        const user = {
            firstName,
            lastName,
            email,
            password: hashedPassword,
            skills,
            createdAt: new Date()
        };
        
        users.set(email, user);
        saveUsers();
        
        // Create session
        const sessionId = Math.random().toString(36).substring(7);
        sessions.set(sessionId, email);
        saveSessions();
        
        console.log('User created successfully:', user.email);
        
        res.json({ 
            success: true, 
            sessionId,
            user: {
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                skills: user.skills
            },
            message: 'Account created successfully' 
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error during registration' });
    }
});

app.post('/api/login', async (req, res) => {
    const { email, password } = req.body;
    
    if (!email || !password) {
        return res.status(400).json({ error: 'Email and password are required' });
    }
    
    const user = users.get(email);
    if (!user) {
        return res.status(401).json({ error: 'Invalid email or password' });
    }
    
    try {
        const isValidPassword = await bcrypt.compare(password, user.password);
        if (!isValidPassword) {
            return res.status(401).json({ error: 'Invalid email or password' });
        }
        
        // Create session
        const sessionId = Math.random().toString(36).substring(7);
        sessions.set(sessionId, email);
        saveSessions();
        
        res.json({ 
            success: true, 
            sessionId,
            user: {
                firstName: user.firstName,
                lastName: user.lastName,
                email: user.email,
                skills: user.skills
            },
            message: 'Login successful' 
        });
    } catch (error) {
        res.status(500).json({ error: 'Server error during login' });
    }
});

app.get('/api/recommendations/:sessionId', (req, res) => {
    const { sessionId } = req.params;
    const userEmail = sessions.get(sessionId);
    
    if (!userEmail) {
        return res.status(404).json({ error: 'Session not found' });
    }
    
    const user = users.get(userEmail);
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }

    const userSkills = user.skills;
    const internships = data.internships || [];
    
    // Calculate recommendations based on skill matching
    const recommendations = internships.map(internship => {
        let score = internship.priority || 0;
        const matchingSkills = internship.skills.filter(skill => 
            userSkills.some(userSkill => userSkill.name === skill)
        );
        
        // Bonus points for skill level
        matchingSkills.forEach(skill => {
            const userSkill = userSkills.find(us => us.name === skill);
            if (userSkill) {
                const levelBonus = userSkill.level === 'Advanced' ? 15 : 
                                 userSkill.level === 'Intermediate' ? 10 : 5;
                score += levelBonus;
            }
        });
        
        return { ...internship, score, matchingSkills };
    }).sort((a, b) => b.score - a.score).slice(0, 5);

    res.json(recommendations);
});

app.post('/api/apply', (req, res) => {
    const { internshipId, action } = req.body;
    
    // In a real app, this would redirect to external application
    res.json({ 
        success: true, 
        message: 'Redirect to external application',
        redirectUrl: `https://example.com/apply/${internshipId}`
    });
});

app.get('/api/skills', (req, res) => {
    const skills = ['HTML', 'CSS', 'JavaScript', 'Python', 'Java', 'C++', 'React', 'Node.js', 'AWS', 'Databases', 'Machine Learning', 'Statistics', 'Algorithms', 'Swift', 'iOS', 'Mobile', 'Git', 'Docker'];
    res.json(skills);
});

app.get('/api/profile/:sessionId', (req, res) => {
    const { sessionId } = req.params;
    const userEmail = sessions.get(sessionId);
    
    if (!userEmail) {
        return res.status(404).json({ error: 'Session not found' });
    }
    
    const user = users.get(userEmail);
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    res.json({
        firstName: user.firstName,
        lastName: user.lastName,
        email: user.email,
        skills: user.skills
    });
});

app.put('/api/profile/:sessionId', (req, res) => {
    const { sessionId } = req.params;
    const { skills } = req.body;
    const userEmail = sessions.get(sessionId);
    
    if (!userEmail) {
        return res.status(404).json({ error: 'Session not found' });
    }
    
    const user = users.get(userEmail);
    if (!user) {
        return res.status(404).json({ error: 'User not found' });
    }
    
    // Simple skill validation
    for (const skillObj of skills) {
        if (!skillObj || !skillObj.name || !skillObj.level) {
            return res.status(400).json({ error: 'Invalid skill format' });
        }
    }
    
    user.skills = skills;
    users.set(userEmail, user);
    saveUsers();
    
    res.json({ 
        success: true, 
        message: 'Profile updated successfully',
        user: {
            firstName: user.firstName,
            lastName: user.lastName,
            email: user.email,
            skills: user.skills
        }
    });
});

app.post('/api/logout/:sessionId', (req, res) => {
    const { sessionId } = req.params;
    sessions.delete(sessionId);
    saveSessions();
    res.json({ success: true, message: 'Logged out successfully' });
});

// Serve main page
app.get('/', (req, res) => {
    res.sendFile(path.join(__dirname, 'public', 'index.html'));
});

app.listen(PORT, () => {
    console.log(`InternSphere server running on http://localhost:${PORT}`);
    console.log('Open your browser and go to: http://localhost:7000');
    console.log('\nData Storage:');
    console.log('- Users file:', USERS_FILE);
    console.log('- Sessions file:', SESSIONS_FILE);
    console.log('\nCurrent Stats:');
    console.log('- Registered users:', users.size);
    console.log('- Active sessions:', sessions.size);
});