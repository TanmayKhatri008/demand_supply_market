from fastapi import APIRouter
from pydantic import BaseModel
from typing import List, Optional

router = APIRouter()

# Curated course recommendations for various skills
COURSE_DATABASE = {
    "python": [
        {"name": "Python for Everybody", "platform": "Coursera", "url": "https://www.coursera.org/specializations/python", "level": "Beginner"},
        {"name": "Programming in Python", "platform": "NPTEL", "url": "https://nptel.ac.in/courses/106106182", "level": "Intermediate"}
    ],
    "javascript": [
        {"name": "JavaScript: Understanding the Weird Parts", "platform": "Udemy", "url": "https://www.udemy.com/course/understand-javascript", "level": "Intermediate"},
        {"name": "JavaScript Basics", "platform": "Coursera", "url": "https://www.coursera.org/learn/javascript-basics", "level": "Beginner"}
    ],
    "react": [
        {"name": "React - The Complete Guide", "platform": "Udemy", "url": "https://www.udemy.com/course/react-the-complete-guide", "level": "Beginner"},
        {"name": "Full-Stack Web Development with React", "platform": "Coursera", "url": "https://www.coursera.org/specializations/full-stack-react", "level": "Intermediate"}
    ],
    "node.js": [
        {"name": "Server-side Development with NodeJS", "platform": "Coursera", "url": "https://www.coursera.org/learn/server-side-nodejs", "level": "Intermediate"},
        {"name": "Node.js, Express, MongoDB & More", "platform": "Udemy", "url": "https://www.udemy.com/course/nodejs-express-mongodb-bootcamp", "level": "Beginner"}
    ],
    "mongodb": [
        {"name": "MongoDB University", "platform": "MongoDB", "url": "https://university.mongodb.com", "level": "Beginner"},
        {"name": "MongoDB for Developers", "platform": "Coursera", "url": "https://www.coursera.org/learn/introduction-mongodb", "level": "Beginner"}
    ],
    "machine learning": [
        {"name": "Machine Learning by Andrew Ng", "platform": "Coursera", "url": "https://www.coursera.org/learn/machine-learning", "level": "Beginner"},
        {"name": "Machine Learning", "platform": "NPTEL", "url": "https://nptel.ac.in/courses/106106139", "level": "Intermediate"}
    ],
    "tensorflow": [
        {"name": "TensorFlow Developer Certificate", "platform": "Coursera", "url": "https://www.coursera.org/professional-certificates/tensorflow-in-practice", "level": "Intermediate"},
        {"name": "Deep Learning with TensorFlow", "platform": "NPTEL", "url": "https://nptel.ac.in/courses/106106184", "level": "Advanced"}
    ],
    "data science": [
        {"name": "IBM Data Science Professional Certificate", "platform": "Coursera", "url": "https://www.coursera.org/professional-certificates/ibm-data-science", "level": "Beginner"},
        {"name": "Data Science for Engineers", "platform": "NPTEL", "url": "https://nptel.ac.in/courses/106106179", "level": "Intermediate"}
    ],
    "java": [
        {"name": "Java Programming and Software Engineering", "platform": "Coursera", "url": "https://www.coursera.org/specializations/java-programming", "level": "Beginner"},
        {"name": "Programming in Java", "platform": "NPTEL", "url": "https://nptel.ac.in/courses/106105191", "level": "Intermediate"}
    ],
    "spring boot": [
        {"name": "Spring Boot Master Class", "platform": "Udemy", "url": "https://www.udemy.com/course/spring-boot-tutorial-for-beginners", "level": "Beginner"},
        {"name": "Building Microservices with Spring Boot", "platform": "Coursera", "url": "https://www.coursera.org/learn/spring-boot-microservices", "level": "Intermediate"}
    ],
    "aws": [
        {"name": "AWS Cloud Practitioner Essentials", "platform": "AWS", "url": "https://www.aws.training/Details/Curriculum?id=27076", "level": "Beginner"},
        {"name": "Cloud Computing", "platform": "NPTEL", "url": "https://nptel.ac.in/courses/106105167", "level": "Intermediate"}
    ],
    "docker": [
        {"name": "Docker Mastery", "platform": "Udemy", "url": "https://www.udemy.com/course/docker-mastery", "level": "Beginner"},
        {"name": "Docker for Developers", "platform": "Coursera", "url": "https://www.coursera.org/learn/docker-for-developers", "level": "Intermediate"}
    ],
    "kubernetes": [
        {"name": "Kubernetes for the Absolute Beginners", "platform": "Udemy", "url": "https://www.udemy.com/course/learn-kubernetes", "level": "Beginner"},
        {"name": "Kubernetes Certified Admin", "platform": "Coursera", "url": "https://www.coursera.org/learn/kubernetes", "level": "Advanced"}
    ],
    "sql": [
        {"name": "SQL for Data Science", "platform": "Coursera", "url": "https://www.coursera.org/learn/sql-for-data-science", "level": "Beginner"},
        {"name": "Database Management Systems", "platform": "NPTEL", "url": "https://nptel.ac.in/courses/106105175", "level": "Intermediate"}
    ],
    "typescript": [
        {"name": "Understanding TypeScript", "platform": "Udemy", "url": "https://www.udemy.com/course/understanding-typescript", "level": "Intermediate"},
        {"name": "TypeScript for Beginners", "platform": "Coursera", "url": "https://www.coursera.org/learn/typescript", "level": "Beginner"}
    ],
    "angular": [
        {"name": "Angular - The Complete Guide", "platform": "Udemy", "url": "https://www.udemy.com/course/the-complete-guide-to-angular-2", "level": "Beginner"},
        {"name": "Single Page Web Applications with AngularJS", "platform": "Coursera", "url": "https://www.coursera.org/learn/angular-js", "level": "Intermediate"}
    ],
    "css": [
        {"name": "Advanced CSS and Sass", "platform": "Udemy", "url": "https://www.udemy.com/course/advanced-css-and-sass", "level": "Intermediate"},
        {"name": "Web Development with HTML, CSS, JavaScript", "platform": "NPTEL", "url": "https://nptel.ac.in/courses/106105185", "level": "Beginner"}
    ],
    "django": [
        {"name": "Django for Everybody", "platform": "Coursera", "url": "https://www.coursera.org/specializations/django", "level": "Beginner"},
        {"name": "Python Django Web Framework", "platform": "Udemy", "url": "https://www.udemy.com/course/python-django-web-framework", "level": "Intermediate"}
    ],
    "microservices": [
        {"name": "Microservices Architecture", "platform": "Coursera", "url": "https://www.coursera.org/learn/microservices-architecture", "level": "Intermediate"},
        {"name": "Building Scalable Microservices", "platform": "Udemy", "url": "https://www.udemy.com/course/microservices-architecture", "level": "Advanced"}
    ],
    "rest api": [
        {"name": "RESTful Web Services", "platform": "Coursera", "url": "https://www.coursera.org/learn/restful-web-services", "level": "Intermediate"},
        {"name": "API Development Fundamentals", "platform": "NPTEL", "url": "https://nptel.ac.in/courses/106105190", "level": "Beginner"}
    ],
    "figma": [
        {"name": "Google UX Design Certificate", "platform": "Coursera", "url": "https://www.coursera.org/professional-certificates/google-ux-design", "level": "Beginner"},
        {"name": "Figma UI/UX Design Essentials", "platform": "Udemy", "url": "https://www.udemy.com/course/figma-ux-ui-design-user-experience-tutorial-course", "level": "Beginner"}
    ],
    "ui/ux": [
        {"name": "Google UX Design Professional Certificate", "platform": "Coursera", "url": "https://www.coursera.org/professional-certificates/google-ux-design", "level": "Beginner"},
        {"name": "Interaction Design Specialization", "platform": "Coursera", "url": "https://www.coursera.org/specializations/interaction-design", "level": "Intermediate"}
    ],
    "pandas": [
        {"name": "Data Analysis with Python", "platform": "Coursera", "url": "https://www.coursera.org/learn/data-analysis-with-python", "level": "Beginner"},
        {"name": "Python for Data Science", "platform": "NPTEL", "url": "https://nptel.ac.in/courses/106106212", "level": "Intermediate"}
    ],
    "express": [
        {"name": "Server-side Development with NodeJS, Express and MongoDB", "platform": "Coursera", "url": "https://www.coursera.org/learn/server-side-nodejs", "level": "Intermediate"},
        {"name": "Express.js Fundamentals", "platform": "Udemy", "url": "https://www.udemy.com/course/expressjs-fundamentals", "level": "Beginner"}
    ],
    "linux": [
        {"name": "Introduction to Linux", "platform": "Coursera", "url": "https://www.coursera.org/learn/linux", "level": "Beginner"},
        {"name": "Linux NPTEL", "platform": "NPTEL", "url": "https://nptel.ac.in/courses/106105210", "level": "Intermediate"}
    ],
    "html": [
        {"name": "HTML, CSS, and JavaScript for Web Developers", "platform": "Coursera", "url": "https://www.coursera.org/learn/html-css-javascript-for-web-developers", "level": "Beginner"},
        {"name": "Web Development Basics", "platform": "NPTEL", "url": "https://nptel.ac.in/courses/106105185", "level": "Beginner"}
    ],
    "ci/cd": [
        {"name": "Continuous Integration and Continuous Delivery", "platform": "Coursera", "url": "https://www.coursera.org/learn/continuous-integration", "level": "Intermediate"},
        {"name": "DevOps on AWS", "platform": "Coursera", "url": "https://www.coursera.org/specializations/aws-devops", "level": "Intermediate"}
    ],
    "redis": [
        {"name": "Redis University", "platform": "Redis", "url": "https://university.redis.com", "level": "Beginner"},
        {"name": "Redis Deep Dive", "platform": "Udemy", "url": "https://www.udemy.com/course/redis-deep-dive", "level": "Intermediate"}
    ],
    "postgresql": [
        {"name": "PostgreSQL for Everybody", "platform": "Coursera", "url": "https://www.coursera.org/specializations/postgresql-for-everybody", "level": "Beginner"},
        {"name": "Database Systems", "platform": "NPTEL", "url": "https://nptel.ac.in/courses/106105175", "level": "Intermediate"}
    ]
}


class GapRequest(BaseModel):
    seekerSkills: List[str]
    jobRequiredSkills: List[str]
    jobTitle: Optional[str] = ""


class CourseRecommendation(BaseModel):
    name: str
    platform: str
    url: str
    level: str


class SkillGapResult(BaseModel):
    matchedSkills: List[str]
    missingSkills: List[str]
    matchPercentage: float
    recommendations: dict  # skill -> list of courses


@router.post("/gap", response_model=SkillGapResult)
def analyze_gap(req: GapRequest):
    """
    Compare seeker skills with job requirements.
    Returns missing skills and course recommendations from Coursera/NPTEL.
    """
    seeker_lower = [s.lower().strip() for s in req.seekerSkills]
    job_lower = [s.lower().strip() for s in req.jobRequiredSkills]

    matched = []
    missing = []

    for skill in job_lower:
        found = any(
            sk in skill or skill in sk for sk in seeker_lower
        )
        if found:
            matched.append(skill)
        else:
            missing.append(skill)

    match_pct = (len(matched) / len(job_lower) * 100) if job_lower else 0

    # Get course recommendations for missing skills
    recommendations = {}
    for skill in missing:
        courses = COURSE_DATABASE.get(skill, [])
        if not courses:
            # Try partial match
            for key, val in COURSE_DATABASE.items():
                if key in skill or skill in key:
                    courses = val
                    break
        if courses:
            recommendations[skill] = courses
        else:
            recommendations[skill] = [
                {"name": f"Search for {skill} courses", "platform": "Coursera", "url": f"https://www.coursera.org/search?query={skill}", "level": "Various"},
                {"name": f"Search for {skill} courses", "platform": "NPTEL", "url": f"https://nptel.ac.in/courses?q={skill}", "level": "Various"}
            ]

    return SkillGapResult(
        matchedSkills=matched,
        missingSkills=missing,
        matchPercentage=round(match_pct, 1),
        recommendations=recommendations
    )
