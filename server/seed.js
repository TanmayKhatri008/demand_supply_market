const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');
const dotenv = require('dotenv');
dotenv.config();

const User = require('./models/User');
const Job = require('./models/Job');
const Application = require('./models/Application');
const Notification = require('./models/Notification');

const seedDB = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Promise.all([
      User.deleteMany({}),
      Job.deleteMany({}),
      Application.deleteMany({}),
      Notification.deleteMany({})
    ]);
    console.log('Cleared existing data');

    // Create Admin
    const admin = await User.create({
      name: 'Admin User',
      email: 'admin@portal.com',
      password: 'admin123',
      role: 'admin'
    });
    console.log('✅ Admin created: admin@portal.com / admin123');

    // Create Employers
    const employers = await User.create([
      {
        name: 'Rajesh Kumar',
        email: 'rajesh@tcs.com',
        password: 'employer123',
        role: 'employer',
        company: 'TCS',
        companyDescription: 'Tata Consultancy Services - Leading global IT services, consulting and business solutions organization',
        website: 'https://www.tcs.com',
        isApproved: true,
        location: 'Mumbai'
      },
      {
        name: 'Priya Sharma',
        email: 'priya@infosys.com',
        password: 'employer123',
        role: 'employer',
        company: 'Infosys',
        companyDescription: 'Infosys Limited - Global leader in next-generation digital services and consulting',
        website: 'https://www.infosys.com',
        isApproved: true,
        location: 'Bangalore'
      },
      {
        name: 'Amit Patel',
        email: 'amit@wipro.com',
        password: 'employer123',
        role: 'employer',
        company: 'Wipro',
        companyDescription: 'Wipro Limited - Leading technology services and consulting company',
        website: 'https://www.wipro.com',
        isApproved: false,
        location: 'Hyderabad'
      }
    ]);
    console.log('✅ 3 Employers created');

    // Create Seekers
    const seekers = await User.create([
      {
        name: 'Ankit Verma',
        email: 'ankit@gmail.com',
        password: 'seeker123',
        role: 'seeker',
        skills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'HTML', 'CSS'],
        phone: '9876543210',
        location: 'Delhi',
        bio: 'Full-stack developer with passion for building scalable web applications',
        education: [{ degree: 'B.Tech Computer Science', institution: 'IIT Delhi', year: '2024', grade: '8.5 CGPA' }],
        experience: [{ title: 'Frontend Intern', company: 'Flipkart', duration: '3 months', description: 'Built React components for e-commerce platform' }]
      },
      {
        name: 'Sneha Gupta',
        email: 'sneha@gmail.com',
        password: 'seeker123',
        role: 'seeker',
        skills: ['Python', 'Machine Learning', 'TensorFlow', 'Data Science', 'SQL', 'pandas'],
        phone: '9876543211',
        location: 'Bangalore',
        bio: 'Data science enthusiast specializing in machine learning and deep learning',
        education: [{ degree: 'M.Tech AI', institution: 'IISc Bangalore', year: '2024', grade: '9.0 CGPA' }],
        experience: [{ title: 'ML Intern', company: 'Google', duration: '6 months', description: 'Worked on NLP models for search optimization' }]
      },
      {
        name: 'Rahul Singh',
        email: 'rahul@gmail.com',
        password: 'seeker123',
        role: 'seeker',
        skills: ['Java', 'Spring Boot', 'Microservices', 'AWS', 'Docker', 'Kubernetes'],
        phone: '9876543212',
        location: 'Pune',
        bio: 'Backend developer experienced in building cloud-native microservices',
        education: [{ degree: 'B.Tech IT', institution: 'NIT Pune', year: '2024', grade: '8.2 CGPA' }],
        experience: []
      },
      {
        name: 'Divya Reddy',
        email: 'divya@gmail.com',
        password: 'seeker123',
        role: 'seeker',
        skills: ['React', 'Angular', 'TypeScript', 'UI/UX', 'Figma', 'CSS'],
        phone: '9876543213',
        location: 'Hyderabad',
        bio: 'Frontend developer with a strong eye for design and user experience',
        education: [{ degree: 'B.Des + B.Tech', institution: 'IIIT Hyderabad', year: '2024', grade: '8.8 CGPA' }],
        experience: [{ title: 'UI Developer Intern', company: 'Swiggy', duration: '4 months', description: 'Designed and developed mobile-first web interfaces' }]
      },
      {
        name: 'Vikram Joshi',
        email: 'vikram@gmail.com',
        password: 'seeker123',
        role: 'seeker',
        skills: ['Python', 'Django', 'REST API', 'PostgreSQL', 'Redis', 'Linux'],
        phone: '9876543214',
        location: 'Chennai',
        bio: 'Backend Python developer with expertise in Django and REST APIs',
        education: [{ degree: 'B.Tech CSE', institution: 'Anna University', year: '2024', grade: '7.9 CGPA' }],
        experience: []
      }
    ]);
    console.log('✅ 5 Seekers created');

    // Create Jobs
    const jobs = await Job.create([
      {
        title: 'Full Stack Developer',
        description: 'We are looking for a Full Stack Developer proficient in MERN stack to build and maintain web applications. You will work closely with the product team to deliver high-quality features.',
        company: 'TCS',
        employer: employers[0]._id,
        requiredSkills: ['JavaScript', 'React', 'Node.js', 'MongoDB', 'Express'],
        location: 'Mumbai',
        salary: { min: 600000, max: 1200000, currency: 'INR' },
        type: 'full-time',
        experience: 'Fresher',
        deadline: new Date('2025-12-31')
      },
      {
        title: 'Data Scientist',
        description: 'Join our analytics team to build ML models for business intelligence. Work with large datasets and deploy models to production using cloud services.',
        company: 'Infosys',
        employer: employers[1]._id,
        requiredSkills: ['Python', 'Machine Learning', 'TensorFlow', 'SQL', 'Data Science'],
        location: 'Bangalore',
        salary: { min: 800000, max: 1500000, currency: 'INR' },
        type: 'full-time',
        experience: '0-2 years',
        deadline: new Date('2025-12-31')
      },
      {
        title: 'Backend Developer (Java)',
        description: 'Build scalable microservices using Java Spring Boot. Experience with cloud platforms and containerization is a plus.',
        company: 'TCS',
        employer: employers[0]._id,
        requiredSkills: ['Java', 'Spring Boot', 'Microservices', 'AWS', 'Docker'],
        location: 'Pune',
        salary: { min: 700000, max: 1400000, currency: 'INR' },
        type: 'full-time',
        experience: 'Fresher',
        deadline: new Date('2025-12-31')
      },
      {
        title: 'Frontend Developer (React)',
        description: 'Create stunning user interfaces using React.js. Strong understanding of responsive design and modern CSS frameworks required.',
        company: 'Infosys',
        employer: employers[1]._id,
        requiredSkills: ['React', 'TypeScript', 'CSS', 'HTML', 'UI/UX'],
        location: 'Hyderabad',
        salary: { min: 500000, max: 1000000, currency: 'INR' },
        type: 'full-time',
        experience: 'Fresher',
        deadline: new Date('2025-12-31')
      },
      {
        title: 'Python Developer Intern',
        description: 'Summer internship opportunity for Python developers. Work on real-world projects involving web development and automation.',
        company: 'Infosys',
        employer: employers[1]._id,
        requiredSkills: ['Python', 'Django', 'REST API', 'SQL'],
        location: 'Bangalore',
        salary: { min: 200000, max: 400000, currency: 'INR' },
        type: 'internship',
        experience: 'Fresher',
        deadline: new Date('2025-12-31')
      },
      {
        title: 'DevOps Engineer',
        description: 'Manage CI/CD pipelines, cloud infrastructure, and containerized applications. Experience with Kubernetes and AWS required.',
        company: 'TCS',
        employer: employers[0]._id,
        requiredSkills: ['AWS', 'Docker', 'Kubernetes', 'Linux', 'CI/CD'],
        location: 'Chennai',
        salary: { min: 900000, max: 1800000, currency: 'INR' },
        type: 'full-time',
        experience: '1-3 years',
        deadline: new Date('2025-12-31')
      },
      {
        title: 'ML Engineer',
        description: 'Build and deploy machine learning models at scale. Work with our research team on cutting-edge AI solutions.',
        company: 'TCS',
        employer: employers[0]._id,
        requiredSkills: ['Python', 'Machine Learning', 'TensorFlow', 'pandas', 'AWS'],
        location: 'Mumbai',
        salary: { min: 1000000, max: 2000000, currency: 'INR' },
        type: 'full-time',
        experience: '0-2 years',
        deadline: new Date('2025-12-31')
      },
      {
        title: 'UI/UX Designer + Developer',
        description: 'Design and implement beautiful user interfaces. Proficiency in Figma and frontend development required.',
        company: 'Infosys',
        employer: employers[1]._id,
        requiredSkills: ['Figma', 'UI/UX', 'React', 'CSS', 'JavaScript'],
        location: 'Pune',
        salary: { min: 500000, max: 900000, currency: 'INR' },
        type: 'full-time',
        experience: 'Fresher',
        deadline: new Date('2025-12-31')
      }
    ]);
    console.log('✅ 8 Jobs created');

    // Create some applications
    const applications = await Application.create([
      {
        job: jobs[0]._id,
        seeker: seekers[0]._id,
        status: 'shortlisted',
        matchScore: 85,
        statusHistory: [
          { status: 'applied', note: 'Application submitted' },
          { status: 'shortlisted', note: 'Strong MERN skills' }
        ]
      },
      {
        job: jobs[1]._id,
        seeker: seekers[1]._id,
        status: 'placed',
        matchScore: 92,
        statusHistory: [
          { status: 'applied', note: 'Application submitted' },
          { status: 'shortlisted', note: 'Excellent ML background' },
          { status: 'placed', note: 'Offered and accepted' }
        ]
      },
      {
        job: jobs[2]._id,
        seeker: seekers[2]._id,
        status: 'applied',
        matchScore: 78,
        statusHistory: [
          { status: 'applied', note: 'Application submitted' }
        ]
      },
      {
        job: jobs[3]._id,
        seeker: seekers[3]._id,
        status: 'shortlisted',
        matchScore: 88,
        statusHistory: [
          { status: 'applied', note: 'Application submitted' },
          { status: 'shortlisted', note: 'Great UI/UX portfolio' }
        ]
      },
      {
        job: jobs[4]._id,
        seeker: seekers[4]._id,
        status: 'applied',
        matchScore: 70,
        statusHistory: [
          { status: 'applied', note: 'Application submitted' }
        ]
      },
      {
        job: jobs[0]._id,
        seeker: seekers[3]._id,
        status: 'rejected',
        matchScore: 40,
        statusHistory: [
          { status: 'applied', note: 'Application submitted' },
          { status: 'rejected', note: 'Insufficient backend experience' }
        ]
      },
      {
        job: jobs[6]._id,
        seeker: seekers[1]._id,
        status: 'shortlisted',
        matchScore: 80,
        statusHistory: [
          { status: 'applied', note: 'Application submitted' },
          { status: 'shortlisted', note: 'Strong Python ML skills' }
        ]
      }
    ]);
    console.log('✅ 7 Applications created');

    // Update applicant counts
    for (const job of jobs) {
      const count = await Application.countDocuments({ job: job._id });
      await Job.findByIdAndUpdate(job._id, { applicantCount: count });
    }

    console.log('\n📋 Test Credentials:');
    console.log('Admin:    admin@portal.com / admin123');
    console.log('Employer: rajesh@tcs.com / employer123');
    console.log('Employer: priya@infosys.com / employer123');
    console.log('Seeker:   ankit@gmail.com / seeker123');
    console.log('Seeker:   sneha@gmail.com / seeker123');
    console.log('Seeker:   rahul@gmail.com / seeker123');

    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seedDB();
