/**
 * Seed script: creates demo mentor & student profiles in the database.
 * Run with:  node seed.js
 */
require('dotenv').config();
const mongoose = require('mongoose');
const User = require('./models/User');

const MONGO_OPTS = { dbName: 'mentorlink', serverSelectionTimeoutMS: 10000 };

const mentors = [
  {
    name: 'Dr. Priya Sharma',
    email: 'priya.mentor@skillora.dev',
    password: 'Mentor@1234',
    role: 'mentor',
    bio: 'Senior Software Engineer at Google with 10+ years of experience in distributed systems and machine learning. Passionate about mentoring the next generation of engineers.',
    education: 'Ph.D. Computer Science, IIT Bombay',
    location: 'Bangalore, India',
    profilePhoto: 'https://i.pravatar.cc/150?img=47',
    expertise: ['Python', 'Machine Learning', 'System Design', 'Data Structures', 'TensorFlow'],
    experience: '10+ years at Google, ex-Amazon',
    availability: ['Monday 6-8pm', 'Wednesday 7-9pm', 'Saturday 10am-12pm'],
    hourlyRate: 1500,
    linkedIn: 'https://linkedin.com/in/priya-sharma',
    rating: 4.9,
    ratingCount: 127,
    totalSessions: 215,
  },
  {
    name: 'Rahul Mehta',
    email: 'rahul.mentor@skillora.dev',
    password: 'Mentor@1234',
    role: 'mentor',
    bio: 'Full-stack developer and startup founder. Built 3 successful SaaS products. Expert in React, Node.js and cloud architecture. Love helping students break into the tech industry.',
    education: 'B.Tech, NIT Trichy',
    location: 'Hyderabad, India',
    profilePhoto: 'https://i.pravatar.cc/150?img=12',
    expertise: ['React', 'Node.js', 'MongoDB', 'AWS', 'Product Management'],
    experience: '8 years as a Full-Stack Developer & Startup Founder',
    availability: ['Tuesday 7-9pm', 'Thursday 6-8pm', 'Sunday 9-11am'],
    hourlyRate: 1200,
    linkedIn: 'https://linkedin.com/in/rahul-mehta',
    rating: 4.7,
    ratingCount: 89,
    totalSessions: 156,
  },
  {
    name: 'Ananya Krishnan',
    email: 'ananya.mentor@skillora.dev',
    password: 'Mentor@1234',
    role: 'mentor',
    bio: 'Data Science Lead at Flipkart. Specialist in recommendation systems and NLP. Previously worked at Microsoft Research. Enjoy making complex concepts simple.',
    education: 'M.Tech Data Science, IISc Bangalore',
    location: 'Pune, India',
    profilePhoto: 'https://i.pravatar.cc/150?img=32',
    expertise: ['Data Science', 'NLP', 'Recommendation Systems', 'SQL', 'Pandas'],
    experience: '7 years in Data Science, ex-Microsoft Research',
    availability: ['Monday 8-10pm', 'Friday 6-8pm', 'Saturday 2-4pm'],
    hourlyRate: 1000,
    linkedIn: 'https://linkedin.com/in/ananya-krishnan',
    rating: 4.8,
    ratingCount: 74,
    totalSessions: 138,
  },
  {
    name: 'Vikram Singh',
    email: 'vikram.mentor@skillora.dev',
    password: 'Mentor@1234',
    role: 'mentor',
    bio: 'DevOps & Cloud Architect with expertise in Kubernetes, CI/CD pipelines, and microservices. Helping engineers transition into DevOps and cloud roles.',
    education: 'B.E. Information Technology, VIT Vellore',
    location: 'Chennai, India',
    profilePhoto: 'https://i.pravatar.cc/150?img=68',
    expertise: ['DevOps', 'Kubernetes', 'Docker', 'CI/CD', 'Azure', 'Terraform'],
    experience: '9 years in Cloud & DevOps Engineering',
    availability: ['Wednesday 8-10pm', 'Saturday 9-11am', 'Sunday 4-6pm'],
    hourlyRate: 1300,
    linkedIn: 'https://linkedin.com/in/vikram-singh',
    rating: 4.6,
    ratingCount: 52,
    totalSessions: 98,
  },
  {
    name: 'Sneha Patel',
    email: 'sneha.mentor@skillora.dev',
    password: 'Mentor@1234',
    role: 'mentor',
    bio: 'UX/UI Design Lead at Swiggy. 8+ years in product design, user research, and design systems. Passionate about accessible design and design thinking workshops.',
    education: 'B.Des, National Institute of Design, Ahmedabad',
    location: 'Mumbai, India',
    profilePhoto: 'https://i.pravatar.cc/150?img=25',
    expertise: ['UI/UX Design', 'Figma', 'Design Systems', 'User Research', 'Prototyping'],
    experience: '8 years in Product Design at top Indian startups',
    availability: ['Tuesday 7-9pm', 'Sunday 10am-12pm'],
    hourlyRate: 1100,
    linkedIn: 'https://linkedin.com/in/sneha-patel',
    rating: 4.9,
    ratingCount: 63,
    totalSessions: 112,
  },
];

const students = [
  {
    name: 'Arjun Nair',
    email: 'arjun.student@skillora.dev',
    password: 'Student@1234',
    role: 'student',
    bio: 'Final year B.Tech CS student passionate about building web applications and exploring AI/ML.',
    education: 'B.Tech Computer Science, BITS Pilani',
    location: 'Goa, India',
    profilePhoto: 'https://i.pravatar.cc/150?img=3',
    skills: ['JavaScript', 'React', 'Python', 'Git'],
    interests: ['Web Development', 'Machine Learning', 'Open Source'],
    careerGoal: 'Become a full-stack developer at a top product company',
  },
  {
    name: 'Kavya Reddy',
    email: 'kavya.student@skillora.dev',
    password: 'Student@1234',
    role: 'student',
    bio: 'Computer Science undergrad looking to transition into data science. Strong interest in statistics and visualization.',
    education: 'B.Sc Mathematics & CS, University of Hyderabad',
    location: 'Hyderabad, India',
    profilePhoto: 'https://i.pravatar.cc/150?img=44',
    skills: ['Python', 'SQL', 'Excel', 'Tableau'],
    interests: ['Data Science', 'Statistics', 'Data Visualization'],
    careerGoal: 'Land a data analyst role at a fintech company',
  },
  {
    name: 'Rohan Gupta',
    email: 'rohan.student@skillora.dev',
    password: 'Student@1234',
    role: 'student',
    bio: 'Self-taught developer looking to level up my skills and transition from freelancing to a full-time role.',
    education: 'B.Com (Hons), Delhi University',
    location: 'Delhi, India',
    profilePhoto: 'https://i.pravatar.cc/150?img=11',
    skills: ['HTML', 'CSS', 'JavaScript', 'WordPress'],
    interests: ['Frontend Development', 'React', 'UI Design'],
    careerGoal: 'Get a frontend developer job and learn React professionally',
  },
];

async function seed() {
  try {
    console.log('⏳ Connecting to MongoDB...');
    await mongoose.connect(process.env.MONGODB_URI, MONGO_OPTS);
    console.log('✅ Connected to MongoDB');

    let created = 0;
    let skipped = 0;

    for (const userData of [...mentors, ...students]) {
      const existing = await User.findOne({ email: userData.email });
      if (existing) {
        console.log(`⏩ Skipping ${userData.email} (already exists)`);
        skipped++;
        continue;
      }
      await User.create(userData);
      console.log(`✅ Created ${userData.role}: ${userData.name} (${userData.email})`);
      created++;
    }

    console.log(`\n🎉 Seeding complete! Created: ${created} | Skipped: ${skipped}`);
    console.log('\n📋 Demo Accounts:');
    console.log('─────────────────────────────────────────');
    console.log('MENTORS (password: Mentor@1234)');
    mentors.forEach(m => console.log(`  📧 ${m.email}`));
    console.log('\nSTUDENTS (password: Student@1234)');
    students.forEach(s => console.log(`  📧 ${s.email}`));
  } catch (err) {
    console.error('❌ Seeding failed:', err.message);
  } finally {
    await mongoose.disconnect();
    console.log('\n🔌 Disconnected from MongoDB');
    process.exit(0);
  }
}

seed();
