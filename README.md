# 📈 Demand-Supply Marketplace

An advanced AI-powered recruitment and job-matching ecosystem designed to bridge the gap between skilled job seekers and industry demands. This project features an **Integrated AI Service** for skill-gap analysis, automated candidate matching, and market sentiment tracking.

-----

## 🌟 Key Features

  * **🤖 AI-Powered Analytics**: Dedicated AI microservice for analyzing skill gaps and providing intelligent job recommendations based on market trends.
  * **💼 Comprehensive Dashboard**: Specialized views for **Admin, Employers, and Job Seekers** to manage listings, applications, and placements.
  * **🔍 Intelligent Matching**: Algorithmic matching between seeker profiles and job requirements to maximize recruitment efficiency.
  * **📊 Market Sentiment**: Real-time analysis of job market trends and employer feedback.
  * **🔔 Notification System**: Integrated real-time alerts for application status, new job postings, and feedback.

-----

## 🛠️ Technical Stack

### **Frontend**

  * **React.js (Vite)**: High-performance UI components and state management.
  * **Context API**: Global state handling for authentication and user sessions.
  * **Tailwind CSS**: Modern, responsive utility-first styling.

### **Backend**

  * **Node.js & Express**: Robust RESTful API architecture.
  * **MongoDB & Mongoose**: Flexible NoSQL database for handling complex user and job data.
  * **JWT & Bcrypt**: Secure authentication and industry-standard password hashing.

### **AI Microservice**

  * **Python (FastAPI/Flask)**: Backend for data processing and AI logic.
  * **Gap Analysis Engine**: Specialized scripts for identifying skills missing in candidate profiles relative to market demand.

-----

## 📂 Project Structure

```bash
├── client/             # React.js Frontend
│   ├── src/pages/      # Role-based views (Admin, Seeker, Employer)
│   └── src/context/    # Auth and state management logic
├── server/             # Node.js API
│   ├── models/         # Database schemas (Job, User, Application, Feedback)
│   └── routes/         # REST endpoints for all marketplace functions
└── ai-service/         # Python AI Service
    ├── matching.py     # AI Job-Seeker matching logic
    ├── gap_analysis.py # Skill-gap identification engine
    └── sentiment.py    # Market sentiment analysis
```

-----

## 🚀 Installation & Setup

1.  **Clone the Repository**:

    ```bash
    git clone https://github.com/TanmayKhatri008/demand-supply-market.git
    ```

2.  **Setup Backend**:

    ```bash
    cd server
    npm install
    # Configure your .env file with MONGO_URI and JWT_SECRET
    npm start
    ```

3.  **Setup Frontend**:

    ```bash
    cd client
    npm install
    npm run dev
    ```

4.  **Setup AI Service**:

    ```bash
    cd ai-service
    pip install -r requirements.txt
    python main.py
    ```

-----

## 🤝 Contact

**Tanmay Khatri**

  * **Email**: [tanmaykhatri2004@gmail.com](mailto:tanmaykhatri2004@gmail.com)
  * **GitHub**: [@TanmayKhatri008](https://github.com/TanmayKhatri008)
  * **Portfolio**: [Visit Portfolio](https://www.google.com/search?q=https://tanmaykhatri008.github.io/my-portfolio/)
