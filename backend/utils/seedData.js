require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');
const Service = require('../models/Service');

const seedData = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/appointment-scheduler'
    );
    console.log('Connected to MongoDB');

    await User.deleteMany({});
    await Service.deleteMany({});
    console.log('Cleared existing data');

    const admin = new User({
      name: 'Admin User',
      email: 'admin@example.com',
      password: 'admin123',
      role: 'admin',
    });
    await admin.save();

    const provider = new User({
      name: 'Dr. Sarah Johnson',
      email: 'provider@example.com',
      password: 'provider123',
      role: 'provider',
      businessName: 'Wellness Clinic',
      phone: '9876543210',
    });
    await provider.save();

    const customers = [
      {
        name: 'John Doe',
        email: 'john@example.com',
        password: 'customer123',
        role: 'customer',
      },
      {
        name: 'Jane Smith',
        email: 'jane@example.com',
        password: 'customer123',
        role: 'customer',
      },
    ];

    for (const customer of customers) {
      await new User(customer).save();
    }

    const services = [
      {
        providerId: provider._id,
        name: 'General Consultation',
        category: 'Healthcare & Wellness',
        description: 'Comprehensive health check-up and consultation with experienced physicians',
        price: 500,
        duration: 30,
        availableDays: ['Monday', 'Wednesday', 'Friday'],
        availableTimeSlots: ['09:00', '10:00', '11:00', '14:00', '15:00'],
      },
      {
        providerId: provider._id,
        name: 'Dental Check-up',
        category: 'Healthcare & Wellness',
        description: 'Complete dental examination and cleaning services',
        price: 800,
        duration: 45,
        availableDays: ['Tuesday', 'Thursday', 'Saturday'],
        availableTimeSlots: ['08:00', '09:00', '10:00', '13:00', '14:00'],
      },
      {
        providerId: provider._id,
        name: 'Yoga Session',
        category: 'Healthcare & Wellness',
        description: 'Relaxing yoga sessions for all skill levels',
        price: 300,
        duration: 60,
        availableDays: ['Monday', 'Wednesday', 'Friday', 'Saturday'],
        availableTimeSlots: ['06:00', '07:00', '18:00', '19:00'],
      },
      {
        providerId: provider._id,
        name: 'Hair Styling',
        category: 'Beauty & Personal Care',
        description: 'Professional hair styling and treatment services',
        price: 600,
        duration: 45,
        availableDays: ['Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'],
        availableTimeSlots: ['09:00', '10:30', '12:00', '14:00', '15:30'],
      },
      {
        providerId: provider._id,
        name: 'Python Programming',
        category: 'Education & Training',
        description: 'Learn Python programming from basics to advanced concepts',
        price: 1000,
        duration: 60,
        availableDays: ['Monday', 'Wednesday', 'Friday'],
        availableTimeSlots: ['09:00', '11:00', '14:00', '16:00'],
      },
      {
        providerId: provider._id,
        name: 'Business Consulting',
        category: 'Corporate & Professional Services',
        description: 'Strategic business consulting for growth and optimization',
        price: 1500,
        duration: 60,
        availableDays: ['Tuesday', 'Wednesday', 'Thursday'],
        availableTimeSlots: ['09:00', '11:00', '13:00', '15:00'],
      },
    ];

    for (const service of services) {
      await new Service(service).save();
    }

    console.log('\n=== Seed Data Summary ===');
    console.log('Admin: admin@example.com / admin123');
    console.log('Provider: provider@example.com / provider123');
    console.log('Customers: john@example.com / customer123, jane@example.com / customer123');
    console.log(`Services: ${services.length} services created`);
    console.log('\nSeed data created successfully!');
  } catch (error) {
    console.error('Error seeding data:', error);
  } finally {
    await mongoose.disconnect();
    console.log('Disconnected from MongoDB');
  }
};

seedData();
