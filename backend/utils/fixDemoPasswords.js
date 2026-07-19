require('dotenv').config();
const mongoose = require('mongoose');
const User = require('../models/User');

const demoAccounts = [
  { email: 'admin@example.com', password: 'admin123' },
  { email: 'john@example.com', password: 'customer123' },
  { email: 'jane@example.com', password: 'customer123' },
];

const fixDemoPasswords = async () => {
  try {
    await mongoose.connect(
      process.env.MONGODB_URI || 'mongodb://localhost:27017/appointment-scheduler'
    );
    console.log('Connected to MongoDB');

    for (const account of demoAccounts) {
      const user = await User.findOne({ email: account.email });
      if (!user) {
        console.log(`Skipped (not found): ${account.email}`);
        continue;
      }

      user.password = account.password;
      await user.save();
      console.log(`Fixed password for: ${account.email}`);
    }

    console.log('Demo password fix completed.');
    process.exit(0);
  } catch (error) {
    console.error('Error fixing demo passwords:', error);
    process.exit(1);
  }
};

fixDemoPasswords();
