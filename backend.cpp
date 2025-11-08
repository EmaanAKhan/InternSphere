#include <iostream>
#include <vector>
#include <unordered_map>
#include <queue>
#include <stack>
#include <deque>
#include <algorithm>
#include <string>
#include <fstream>
#include <climits>

using namespace std;

// Data Models
struct Internship {
    int id;
    string title;
    string company;
    vector<string> skills;
    int priority;
    string location;
    string type;
};

struct Course {
    int id;
    string title;
    string provider;
    vector<string> skills;
    vector<int> prerequisites;
    int duration;
};

struct Company {
    int id;
    string name;
    string industry;
    int rating;
};

struct Startup {
    int id;
    string name;
    string description;
    string stage;
    string website;
    string logo;
    int teamSize;
    string funding;
    string location;
    string industry;
    vector<string> techStack;
    string founded;
    int openPositions;
};

struct StudentProfile {
    string name;
    string email;
    vector<string> skills;
};

class InternSphere {
private:
    vector<Internship> internships;
    vector<Course> courses;
    vector<Company> companies;
    vector<Startup> startups;
    unordered_map<string, vector<int>> skillToInternships;
    
public:
    InternSphere() {
        initializeData();
        buildSkillIndex();
    }
    
    void initializeData() {
        // Sample internships
        internships = {
            {1, "Software Engineering Intern", "Google", {"C++", "Python", "Algorithms"}, 95, "Mountain View", "Tech"},
            {2, "Data Science Intern", "Meta", {"Python", "Machine Learning", "Statistics"}, 90, "Menlo Park", "Tech"},
            {3, "Frontend Developer Intern", "Netflix", {"JavaScript", "React", "CSS"}, 85, "Los Gatos", "Tech"},
            {4, "Backend Engineer Intern", "Amazon", {"Java", "AWS", "Databases"}, 88, "Seattle", "Tech"},
            {5, "Mobile Developer Intern", "Apple", {"Swift", "iOS", "Mobile"}, 92, "Cupertino", "Tech"}
        };
        
        // Sample courses
        courses = {
            {1, "Data Structures & Algorithms", "MIT", {"C++", "Algorithms"}, {}, 12},
            {2, "Machine Learning Fundamentals", "Stanford", {"Python", "Machine Learning"}, {1}, 16},
            {3, "Web Development Bootcamp", "FreeCodeCamp", {"JavaScript", "React", "CSS"}, {}, 20},
            {4, "Cloud Computing with AWS", "AWS", {"AWS", "Databases"}, {1}, 8},
            {5, "iOS Development", "Apple", {"Swift", "iOS", "Mobile"}, {3}, 14}
        };
        
        // Sample companies
        companies = {
            {1, "Google", "Technology", 95},
            {2, "Meta", "Social Media", 90},
            {3, "Netflix", "Entertainment", 85},
            {4, "Amazon", "E-commerce", 88},
            {5, "Apple", "Technology", 92}
        };
        
        // Sample startups with extreme detail
        startups = {
            {1, "TechFlow", "AI-powered workflow automation platform that helps teams streamline their processes with intelligent task management, automated workflows, and real-time collaboration tools", "Series A", "https://techflow.com", "https://logo.clearbit.com/notion.so", 45, "$8M", "San Francisco, CA", "AI & Automation", {"Python", "TensorFlow", "React", "AWS"}, "2021", 8},
            {2, "DataViz Pro", "Advanced data visualization and analytics platform that transforms complex datasets into beautiful, interactive dashboards with AI-powered insights and real-time collaboration", "Seed", "https://datavizpro.com", "https://logo.clearbit.com/tableau.com", 12, "$2.5M", "Austin, TX", "Data Analytics", {"JavaScript", "D3.js", "Python", "PostgreSQL"}, "2022", 5},
            {3, "MobileFirst", "Mobile-first development tools and framework that enables developers to build cross-platform apps faster with pre-built components, testing tools, and deployment automation", "Series B", "https://mobilefirst.com", "https://logo.clearbit.com/flutter.dev", 78, "$15M", "Seattle, WA", "Developer Tools", {"React Native", "Swift", "Kotlin", "Firebase"}, "2020", 12},
            {4, "CloudSync", "Real-time cloud synchronization service that keeps your data in perfect sync across all devices with end-to-end encryption, conflict resolution, and offline support", "Pre-seed", "https://cloudsync.com", "https://logo.clearbit.com/dropbox.com", 8, "$500K", "Remote", "Cloud Storage", {"Go", "Kubernetes", "Redis", "MongoDB"}, "2023", 3},
            {5, "DevTools Plus", "Enhanced developer productivity suite with AI code completion, intelligent debugging, performance monitoring, and seamless integration with popular IDEs and version control systems", "Series A", "https://devtoolsplus.com", "https://logo.clearbit.com/github.com", 32, "$6M", "Boston, MA", "Developer Tools", {"TypeScript", "Node.js", "Docker", "GraphQL"}, "2021", 6},
            {6, "HealthTech AI", "Revolutionary healthcare platform using AI to predict patient outcomes, optimize treatment plans, and reduce hospital readmissions through advanced machine learning algorithms", "Series C", "https://healthtechai.com", "https://logo.clearbit.com/zocdoc.com", 120, "$35M", "New York, NY", "HealthTech", {"Python", "TensorFlow", "HIPAA", "AWS"}, "2019", 15},
            {7, "EduLearn", "Interactive online learning platform with personalized AI tutors, gamified lessons, and real-time progress tracking for students of all ages and skill levels", "Series A", "https://edulearn.com", "https://logo.clearbit.com/coursera.org", 55, "$10M", "Palo Alto, CA", "EdTech", {"React", "Python", "WebRTC", "PostgreSQL"}, "2020", 9},
            {8, "FinFlow", "Modern fintech platform for small businesses offering automated bookkeeping, expense tracking, invoice management, and real-time financial insights with bank-level security", "Seed", "https://finflow.com", "https://logo.clearbit.com/stripe.com", 18, "$3.5M", "Chicago, IL", "FinTech", {"Java", "Spring Boot", "React", "MySQL"}, "2022", 7},
            {9, "GreenEnergy", "Clean energy marketplace connecting homeowners with solar installers, providing instant quotes, financing options, and monitoring tools to track energy savings and carbon reduction", "Series B", "https://greenenergy.com", "https://logo.clearbit.com/tesla.com", 95, "$22M", "Denver, CO", "CleanTech", {"Python", "IoT", "React", "AWS"}, "2020", 11},
            {10, "SocialHub", "Next-generation social media management platform with AI-powered content creation, multi-platform scheduling, analytics, and influencer collaboration tools for brands and creators", "Series A", "https://socialhub.com", "https://logo.clearbit.com/buffer.com", 40, "$7M", "Los Angeles, CA", "Social Media", {"Node.js", "React", "MongoDB", "Redis"}, "2021", 8}
        };
    }
    
    void buildSkillIndex() {
        for (int i = 0; i < internships.size(); i++) {
            for (const string& skill : internships[i].skills) {
                skillToInternships[skill].push_back(i);
            }
        }
    }
    
    // Sorting algorithms
    void bubbleSort(vector<Internship>& arr) {
        int n = arr.size();
        for (int i = 0; i < n-1; i++) {
            for (int j = 0; j < n-i-1; j++) {
                if (arr[j].priority < arr[j+1].priority) {
                    swap(arr[j], arr[j+1]);
                }
            }
        }
    }
    
    void quickSort(vector<Company>& arr, int low, int high) {
        if (low < high) {
            int pi = partition(arr, low, high);
            quickSort(arr, low, pi - 1);
            quickSort(arr, pi + 1, high);
        }
    }
    
    int partition(vector<Company>& arr, int low, int high) {
        int pivot = arr[high].rating;
        int i = (low - 1);
        for (int j = low; j <= high - 1; j++) {
            if (arr[j].rating >= pivot) {
                i++;
                swap(arr[i], arr[j]);
            }
        }
        swap(arr[i + 1], arr[high]);
        return (i + 1);
    }
    
    // Binary search for companies
    int binarySearchCompany(const string& name) {
        vector<Company> sortedCompanies = companies;
        sort(sortedCompanies.begin(), sortedCompanies.end(), 
             [](const Company& a, const Company& b) { return a.name < b.name; });
        
        int left = 0, right = sortedCompanies.size() - 1;
        while (left <= right) {
            int mid = left + (right - left) / 2;
            if (sortedCompanies[mid].name == name) return sortedCompanies[mid].id;
            if (sortedCompanies[mid].name < name) left = mid + 1;
            else right = mid - 1;
        }
        return -1;
    }
    
    // Priority queue for top recommendations
    vector<Internship> getTopRecommendations(const vector<string>& userSkills, int count = 3) {
        priority_queue<pair<int, int>> pq; // (score, index)
        
        for (int i = 0; i < internships.size(); i++) {
            int score = 0;
            for (const string& skill : userSkills) {
                for (const string& internSkill : internships[i].skills) {
                    if (skill == internSkill) score += 10;
                }
            }
            score += internships[i].priority;
            pq.push({score, i});
        }
        
        vector<Internship> recommendations;
        for (int i = 0; i < count && !pq.empty(); i++) {
            recommendations.push_back(internships[pq.top().second]);
            pq.pop();
        }
        return recommendations;
    }
    
    // Dijkstra for shortest learning path
    vector<int> shortestLearningPath(const vector<string>& currentSkills, const vector<string>& targetSkills) {
        unordered_map<int, vector<pair<int, int>>> graph;
        
        // Build course prerequisite graph
        for (int i = 0; i < courses.size(); i++) {
            for (int prereq : courses[i].prerequisites) {
                graph[prereq-1].push_back({i, courses[i].duration});
            }
        }
        
        vector<int> dist(courses.size(), INT_MAX);
        vector<int> parent(courses.size(), -1);
        priority_queue<pair<int, int>, vector<pair<int, int>>, greater<pair<int, int>>> pq;
        
        // Find starting courses (no prerequisites or skills already known)
        for (int i = 0; i < courses.size(); i++) {
            bool canStart = courses[i].prerequisites.empty();
            for (const string& skill : currentSkills) {
                for (const string& courseSkill : courses[i].skills) {
                    if (skill == courseSkill) canStart = true;
                }
            }
            if (canStart) {
                dist[i] = courses[i].duration;
                pq.push({dist[i], i});
            }
        }
        
        while (!pq.empty()) {
            int u = pq.top().second;
            pq.pop();
            
            for (auto& edge : graph[u]) {
                int v = edge.first;
                int weight = edge.second;
                
                if (dist[u] + weight < dist[v]) {
                    dist[v] = dist[u] + weight;
                    parent[v] = u;
                    pq.push({dist[v], v});
                }
            }
        }
        
        // Find best path to target skills
        int bestCourse = -1;
        int minDist = INT_MAX;
        for (int i = 0; i < courses.size(); i++) {
            for (const string& targetSkill : targetSkills) {
                for (const string& courseSkill : courses[i].skills) {
                    if (targetSkill == courseSkill && dist[i] < minDist) {
                        minDist = dist[i];
                        bestCourse = i;
                    }
                }
            }
        }
        
        vector<int> path;
        if (bestCourse != -1) {
            int current = bestCourse;
            while (current != -1) {
                path.push_back(current);
                current = parent[current];
            }
            reverse(path.begin(), path.end());
        }
        return path;
    }
    
    // Export to JSON
    void exportToJSON() {
        ofstream file("internsphere_export.json");
        file << "{\n";
        
        // Export internships
        file << "  \"internships\": [\n";
        for (int i = 0; i < internships.size(); i++) {
            file << "    {\n";
            file << "      \"id\": " << internships[i].id << ",\n";
            file << "      \"title\": \"" << internships[i].title << "\",\n";
            file << "      \"company\": \"" << internships[i].company << "\",\n";
            file << "      \"skills\": [";
            for (int j = 0; j < internships[i].skills.size(); j++) {
                file << "\"" << internships[i].skills[j] << "\"";
                if (j < internships[i].skills.size() - 1) file << ", ";
            }
            file << "],\n";
            file << "      \"priority\": " << internships[i].priority << ",\n";
            file << "      \"location\": \"" << internships[i].location << "\",\n";
            file << "      \"type\": \"" << internships[i].type << "\",\n";
            file << "      \"stipend\": \"$" << (1000 + internships[i].priority * 10) << "/month\",\n";
            file << "      \"duration\": \"3 months\",\n";
            file << "      \"rating\": " << (internships[i].priority / 20.0) << "\n";
            file << "    }";
            if (i < internships.size() - 1) file << ",";
            file << "\n";
        }
        file << "  ],\n";
        
        // Export courses
        file << "  \"courses\": [\n";
        for (int i = 0; i < courses.size(); i++) {
            file << "    {\n";
            file << "      \"id\": " << courses[i].id << ",\n";
            file << "      \"title\": \"" << courses[i].title << "\",\n";
            file << "      \"provider\": \"" << courses[i].provider << "\",\n";
            file << "      \"skills\": [";
            for (int j = 0; j < courses[i].skills.size(); j++) {
                file << "\"" << courses[i].skills[j] << "\"";
                if (j < courses[i].skills.size() - 1) file << ", ";
            }
            file << "],\n";
            file << "      \"duration\": " << courses[i].duration << ",\n";
            file << "      \"rating\": " << (4.0 + (courses[i].duration % 10) / 10.0) << "\n";
            file << "    }";
            if (i < courses.size() - 1) file << ",";
            file << "\n";
        }
        file << "  ],\n";
        
        // Export companies
        file << "  \"companies\": [\n";
        for (int i = 0; i < companies.size(); i++) {
            file << "    {\n";
            file << "      \"id\": " << companies[i].id << ",\n";
            file << "      \"name\": \"" << companies[i].name << "\",\n";
            file << "      \"industry\": \"" << companies[i].industry << "\",\n";
            file << "      \"rating\": " << companies[i].rating << "\n";
            file << "    }";
            if (i < companies.size() - 1) file << ",";
            file << "\n";
        }
        file << "  ],\n";
        
        // Export startups
        file << "  \"startups\": [\n";
        for (int i = 0; i < startups.size(); i++) {
            file << "    {\n";
            file << "      \"id\": " << startups[i].id << ",\n";
            file << "      \"name\": \"" << startups[i].name << "\",\n";
            file << "      \"description\": \"" << startups[i].description << "\",\n";
            file << "      \"stage\": \"" << startups[i].stage << "\",\n";
            file << "      \"website\": \"" << startups[i].website << "\",\n";
            file << "      \"logo\": \"" << startups[i].logo << "\",\n";
            file << "      \"teamSize\": " << startups[i].teamSize << ",\n";
            file << "      \"funding\": \"" << startups[i].funding << "\",\n";
            file << "      \"location\": \"" << startups[i].location << "\",\n";
            file << "      \"industry\": \"" << startups[i].industry << "\",\n";
            file << "      \"techStack\": [";
            for (int j = 0; j < startups[i].techStack.size(); j++) {
                file << "\"" << startups[i].techStack[j] << "\"";
                if (j < startups[i].techStack.size() - 1) file << ", ";
            }
            file << "],\n";
            file << "      \"founded\": \"" << startups[i].founded << "\",\n";
            file << "      \"openPositions\": " << startups[i].openPositions << "\n";
            file << "    }";
            if (i < startups.size() - 1) file << ",";
            file << "\n";
        }
        file << "  ]\n";
        
        file << "}\n";
        file.close();
        cout << "Data exported to internsphere_export.json" << endl;
    }
};

int main() {
    InternSphere app;
    app.exportToJSON();
    return 0;
}