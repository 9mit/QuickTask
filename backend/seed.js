// MongoDB Seed Script - Run with: node seed.js
require('dotenv').config();
const mongoose = require('mongoose');
const bcrypt = require('bcryptjs');

// Connect to MongoDB
mongoose.connect(process.env.MONGODB_URI)
    .then(() => console.log('MongoDB Connected for seeding...'))
    .catch(err => {
        console.error('MongoDB connection error:', err);
        process.exit(1);
    });

// User Schema
const userSchema = new mongoose.Schema({
    name: String,
    email: { type: String, unique: true },
    password: String,
    createdAt: { type: Date, default: Date.now }
});

// Task Schema
const taskSchema = new mongoose.Schema({
    title: String,
    description: String,
    priority: { type: String, enum: ['Low', 'Medium', 'High'] },
    status: { type: String, enum: ['Todo', 'In Progress', 'Completed'] },
    dueDate: Date,
    user: mongoose.Schema.Types.ObjectId
}, { timestamps: true });

const User = mongoose.model('User', userSchema);
const Task = mongoose.model('Task', taskSchema);

// Sample Data
const seedData = async () => {
    try {
        // Clear existing data
        await User.deleteMany({});
        await Task.deleteMany({});
        console.log('Cleared existing data...');

        // Create demo user
        const hashedPassword = await bcrypt.hash('demo123', 10);
        const demoUser = await User.create({
            name: 'Demo User',
            email: 'demo@quicktask.com',
            password: hashedPassword
        });
        console.log('Created demo user: demo@quicktask.com / demo123');

        // Create sample tasks
        const tasks = [
            {
                title: 'Complete project documentation',
                description: 'Write comprehensive README with setup instructions and screenshots',
                priority: 'High',
                status: 'Completed',
                dueDate: new Date(Date.now() - 2 * 24 * 60 * 60 * 1000), // 2 days ago
                user: demoUser._id
            },
            {
                title: 'Implement user authentication',
                description: 'Add JWT-based login and registration with secure password hashing',
                priority: 'High',
                status: 'Completed',
                dueDate: new Date(Date.now() - 5 * 24 * 60 * 60 * 1000),
                user: demoUser._id
            },
            {
                title: 'Build analytics dashboard',
                description: 'Create charts showing task statistics and productivity trends',
                priority: 'Medium',
                status: 'In Progress',
                dueDate: new Date(Date.now() + 2 * 24 * 60 * 60 * 1000),
                user: demoUser._id
            },
            {
                title: 'Add dark mode toggle',
                description: 'Implement theme switching with localStorage persistence',
                priority: 'Low',
                status: 'Todo',
                dueDate: new Date(Date.now() + 5 * 24 * 60 * 60 * 1000),
                user: demoUser._id
            },
            {
                title: 'Write unit tests',
                description: 'Add Jest tests for authentication and task CRUD operations',
                priority: 'Medium',
                status: 'Todo',
                dueDate: new Date(Date.now() + 7 * 24 * 60 * 60 * 1000),
                user: demoUser._id
            },
            {
                title: 'Deploy to production',
                description: 'Deploy frontend to Vercel and backend to Render',
                priority: 'High',
                status: 'Todo',
                dueDate: new Date(Date.now() + 3 * 24 * 60 * 60 * 1000),
                user: demoUser._id
            },
            {
                title: 'Review code quality',
                description: 'Refactor and add comments for better maintainability',
                priority: 'Low',
                status: 'Completed',
                dueDate: new Date(Date.now() - 1 * 24 * 60 * 60 * 1000),
                user: demoUser._id
            },
            {
                title: 'Fix mobile responsiveness',
                description: 'Ensure all components work well on mobile devices',
                priority: 'Medium',
                status: 'Completed',
                dueDate: new Date(Date.now() - 3 * 24 * 60 * 60 * 1000),
                user: demoUser._id
            }
        ];

        await Task.insertMany(tasks);
        console.log(`Created ${tasks.length} sample tasks`);

        console.log('\n✅ Seed completed successfully!');
        console.log('\nDemo Account:');
        console.log('  Email: demo@quicktask.com');
        console.log('  Password: demo123');

        process.exit(0);
    } catch (error) {
        console.error('Seed error:', error);
        process.exit(1);
    }
};

seedData();
