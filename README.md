# InternSphere - Privacy-First Internship Platform

A full-stack web application with C++ backend implementing data structures & algorithms, Node.js API layer, and modern frontend for skill-based internship matching.

## Features

- **C++ Backend**: Implements core DSA (vectors, hash maps, priority queues, linked lists, sorting algorithms, binary search, Dijkstra's algorithm)
- **Node.js API**: REST endpoints with validation and session management
- **Frontend**: Modern HTML/CSS/JS with skill-based matching
- **Privacy-First**: Session-only data, no persistent tracking
- **External Redirects**: Direct links to company application pages

## Setup Instructions

### 1. Compile and Run C++ Backend

```bash
# Compile the C++ backend
g++ -o backend backend.cpp

# Run to generate JSON export
./backend
```

This creates `internsphere_export.json` with sample data.

### 2. Install Node.js Dependencies

```bash
# Install dependencies
npm install

# Start the server
npm start
```

### 3. Access the Application

Open your browser and go to: `http://localhost:3000`

## Project Structure

```
c3/
├── backend.cpp              # C++ backend with DSA implementations
├── server.js               # Node.js Express server
├── package.json            # Node.js dependencies
├── internsphere_export.json # Generated data file
├── public/
│   ├── index.html          # Main HTML file
│   ├── styles.css          # CSS styling
│   └── script.js           # Frontend JavaScript
└── README.md               # This file
```

## Data Structures & Algorithms Implemented

### Data Structures
- **Vectors**: Dynamic arrays for storing internships, courses
- **Hash Maps**: Skill-to-internship indexing
- **Priority Queue**: Top internship recommendations
- **Linked Lists**: Browsing history (conceptual)
- **Stack/Queue**: Application queues (conceptual)
- **Deque**: Trending window management
- **Graphs**: Course prerequisite relationships

### Algorithms
- **Sorting**: Bubble, Quick sort for companies and internships
- **Binary Search**: Company and course lookup
- **Dijkstra's Algorithm**: Shortest learning path to target skills
- **Heap Operations**: Priority-based recommendations

## API Endpoints

- `GET /api/internships` - Get all internships
- `GET /api/courses` - Get all courses  
- `GET /api/companies` - Get all companies
- `GET /api/startups` - Get all startups
- `POST /api/register` - Create user profile with skills
- `GET /api/recommendations/:sessionId` - Get personalized recommendations
- `POST /api/apply` - Simulate application (returns redirect URL)

## Privacy & Security

- **No Persistent Tracking**: All user data stored in session memory only
- **External Redirects**: Apply/Visit buttons redirect to external sites
- **Validation**: Input validation for all forms
- **Session-Based**: No cookies or persistent storage of user data

## Usage

1. **Browse**: View internships, courses, and startups without registration
2. **Create Profile**: Select skills to get personalized recommendations
3. **Get Matches**: Instant skill-based matching with scoring
4. **Apply**: Direct redirects to company application pages
5. **Learn**: Course recommendations based on target internship skills

## Development

- **Backend**: Modify `backend.cpp` and recompile to update data
- **API**: Edit `server.js` for new endpoints or validation rules
- **Frontend**: Update files in `public/` directory for UI changes

## Sample Data

The application includes realistic sample data:
- 5 internships from major tech companies
- 5 courses from various providers
- 5 companies with ratings
- 5 startups at different stages

All data demonstrates the DSA implementations while providing a functional internship platform.