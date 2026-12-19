require('dotenv').config();
const mongoose = require('mongoose');
const connectDB = require('../src/config/db');
const Subscription = require('../src/models/Subscription');

const daysFromToday = (days) => {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + days);
  return date;
};

const sampleSubscriptions = [
  {
    name: 'Netflix',
    price: 15.99,
    billingCycle: 'monthly',
    nextBillingDate: daysFromToday(1),
    category: 'Entertainment',
    usage: 'frequent',
    status: 'active',
    notes: 'Standard HD family plan',
  },
  {
    name: 'Spotify',
    price: 11.99,
    billingCycle: 'monthly',
    nextBillingDate: daysFromToday(3),
    category: 'Music',
    usage: 'frequent',
    status: 'active',
    notes: 'Individual plan with offline downloads',
  },
  {
    name: 'Anytime Gym',
    price: 45,
    billingCycle: 'monthly',
    nextBillingDate: daysFromToday(6),
    category: 'Fitness',
    usage: 'rarely',
    status: 'active',
    notes: 'Haven’t visited much since last month',
  },
  {
    name: 'Notion Plus',
    price: 10,
    billingCycle: 'monthly',
    nextBillingDate: daysFromToday(14),
    category: 'Productivity',
    usage: 'frequent',
    status: 'active',
    notes: 'Personal notes and semester planner',
  },
  {
    name: 'YouTube Premium',
    price: 13.99,
    billingCycle: 'monthly',
    nextBillingDate: daysFromToday(0),
    category: 'Entertainment',
    usage: 'occasional',
    status: 'active',
    notes: 'Ad-free videos and background play',
  },
  {
    name: 'Coursera Plus',
    price: 399,
    billingCycle: 'yearly',
    nextBillingDate: daysFromToday(42),
    category: 'Education',
    usage: 'rarely',
    status: 'active',
    notes: 'Subscribed for one backend course',
  },
  {
    name: 'Amazon Prime',
    price: 139,
    billingCycle: 'yearly',
    nextBillingDate: daysFromToday(95),
    category: 'Shopping',
    usage: 'occasional',
    status: 'active',
    notes: 'Fast delivery and Prime Video',
  },
  {
    name: 'Meal Prep Box',
    price: 22.5,
    billingCycle: 'weekly',
    nextBillingDate: daysFromToday(5),
    category: 'Other',
    usage: 'frequent',
    status: 'active',
    notes: 'Weekday lunch box delivery',
  },
  {
    name: 'Disney+',
    price: 7.99,
    billingCycle: 'monthly',
    nextBillingDate: daysFromToday(-2),
    category: 'Entertainment',
    usage: 'rarely',
    status: 'cancelled',
    notes: 'Cancelled after finishing series',
  },
];

const seedDatabase = async () => {
  try {
    await connectDB();
    await Subscription.deleteMany({});
    const inserted = await Subscription.insertMany(sampleSubscriptions);
    console.log(`Seeded ${inserted.length} subscriptions successfully.`);
  } catch (error) {
    console.error('Seed failed:', error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
};

seedDatabase();
