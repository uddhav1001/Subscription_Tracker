const mongoose = require('mongoose');
const request = require('supertest');
const { MongoMemoryServer } = require('mongodb-memory-server');
const app = require('../src/app');
const Subscription = require('../src/models/Subscription');
const {
  roundToTwo,
  getDaysUntilRenewal,
  calculateMonthlyCost,
  attachComputedFields,
} = require('../src/utils/dateHelpers');

let mongoServer;

const daysFromTodayIso = (days) => {
  const date = new Date();
  date.setUTCHours(0, 0, 0, 0);
  date.setUTCDate(date.getUTCDate() + days);
  return date.toISOString();
};

describe('Date and cost helper unit tests', () => {
  test('roundToTwo rounds floating point values cleanly', () => {
    expect(roundToTwo(10.005)).toBe(10.01);
    expect(roundToTwo(12.344)).toBe(12.34);
    expect(roundToTwo(0)).toBe(0);
  });

  test('calculateMonthlyCost handles weekly, monthly, and yearly cycles', () => {
    expect(calculateMonthlyCost(12, 'weekly')).toBe(52);
    expect(calculateMonthlyCost(15.99, 'monthly')).toBe(15.99);
    expect(calculateMonthlyCost(120, 'yearly')).toBe(10);
    expect(calculateMonthlyCost(99, 'yearly')).toBe(8.25);
  });

  test('calculateMonthlyCost returns 0 for non-positive or invalid prices', () => {
    expect(calculateMonthlyCost(0, 'monthly')).toBe(0);
    expect(calculateMonthlyCost(-10, 'monthly')).toBe(0);
    expect(calculateMonthlyCost(NaN, 'monthly')).toBe(0);
  });

  test('getDaysUntilRenewal computes whole day differences in UTC', () => {
    const ref = new Date('2026-05-10T18:30:00.000Z');
    expect(getDaysUntilRenewal('2026-05-10T02:00:00.000Z', ref)).toBe(0);
    expect(getDaysUntilRenewal('2026-05-13T00:00:00.000Z', ref)).toBe(3);
    expect(getDaysUntilRenewal('2026-05-08T23:59:59.000Z', ref)).toBe(-2);
  });

  test('attachComputedFields adds daysUntilRenewal and monthlyCost', () => {
    const ref = new Date('2026-05-10T00:00:00.000Z');
    const enriched = attachComputedFields(
      {
        name: 'Test App',
        price: 120,
        billingCycle: 'yearly',
        nextBillingDate: '2026-05-15T00:00:00.000Z',
      },
      ref
    );
    expect(enriched.daysUntilRenewal).toBe(5);
    expect(enriched.monthlyCost).toBe(10);
  });
});

describe('Subscriptions REST API', () => {
  beforeAll(async () => {
    mongoServer = await MongoMemoryServer.create();
    await mongoose.connect(mongoServer.getUri());
  });

  afterEach(async () => {
    await Subscription.deleteMany({});
  });

  afterAll(async () => {
    await mongoose.disconnect();
    await mongoServer.stop();
  });

  test('GET /api/health returns ok', async () => {
    const res = await request(app).get('/api/health');
    expect(res.status).toBe(200);
    expect(res.body.success).toBe(true);
    expect(res.body.status).toBe('ok');
  });

  test('GET unknown route returns 404 JSON', async () => {
    const res = await request(app).get('/api/does-not-exist');
    expect(res.status).toBe(404);
    expect(res.body.success).toBe(false);
    expect(res.body.message).toMatch(/Route not found/);
  });

  test('POST /api/subscriptions creates a valid subscription (201)', async () => {
    const payload = {
      name: 'Netflix',
      price: 15.99,
      billingCycle: 'monthly',
      nextBillingDate: daysFromTodayIso(4),
      category: 'Entertainment',
      usage: 'frequent',
      notes: 'HD plan',
    };

    const res = await request(app).post('/api/subscriptions').send(payload);
    expect(res.status).toBe(201);
    expect(res.body.success).toBe(true);
    expect(res.body.data.name).toBe('Netflix');
    expect(res.body.data.status).toBe('active');
    expect(res.body.data.monthlyCost).toBe(15.99);
    expect(res.body.data.daysUntilRenewal).toBe(4);
  });

  test('POST /api/subscriptions rejects invalid payload with 400 and field errors', async () => {
    const res = await request(app).post('/api/subscriptions').send({
      name: 'A',
      price: -5,
      billingCycle: 'daily',
      nextBillingDate: 'not-a-date',
      category: 'InvalidCategory',
    });

    expect(res.status).toBe(400);
    expect(res.body.success).toBe(false);
    expect(res.body.errors.length).toBeGreaterThanOrEqual(4);
  });

  test('GET /api/subscriptions supports category, status, search, and sort', async () => {
    await Subscription.insertMany([
      {
        name: 'Spotify',
        price: 11.99,
        billingCycle: 'monthly',
        nextBillingDate: daysFromTodayIso(10),
        category: 'Music',
        status: 'active',
      },
      {
        name: 'Apple Music',
        price: 10.99,
        billingCycle: 'monthly',
        nextBillingDate: daysFromTodayIso(2),
        category: 'Music',
        status: 'cancelled',
      },
      {
        name: 'Gym Membership',
        price: 45,
        billingCycle: 'monthly',
        nextBillingDate: daysFromTodayIso(5),
        category: 'Fitness',
        status: 'active',
      },
    ]);

    const musicRes = await request(app).get('/api/subscriptions?category=Music');
    expect(musicRes.status).toBe(200);
    expect(musicRes.body.count).toBe(2);

    const activeSearchRes = await request(app).get('/api/subscriptions?status=active&search=spot');
    expect(activeSearchRes.status).toBe(200);
    expect(activeSearchRes.body.count).toBe(1);
    expect(activeSearchRes.body.data[0].name).toBe('Spotify');

    const sortByPriceRes = await request(app).get('/api/subscriptions?sort=price');
    expect(sortByPriceRes.body.data[0].name).toBe('Gym Membership');

    const sortByNameRes = await request(app).get('/api/subscriptions?sort=name');
    expect(sortByNameRes.body.data[0].name).toBe('Apple Music');
  });

  test('GET /api/subscriptions/:id handles found, 404, and invalid ObjectId', async () => {
    const created = await Subscription.create({
      name: 'Notion',
      price: 10,
      billingCycle: 'monthly',
      nextBillingDate: daysFromTodayIso(7),
      category: 'Productivity',
    });

    const foundRes = await request(app).get(`/api/subscriptions/${created._id}`);
    expect(foundRes.status).toBe(200);
    expect(foundRes.body.data.name).toBe('Notion');

    const missingId = new mongoose.Types.ObjectId();
    const notFoundRes = await request(app).get(`/api/subscriptions/${missingId}`);
    expect(notFoundRes.status).toBe(404);
    expect(notFoundRes.body.success).toBe(false);

    const invalidRes = await request(app).get('/api/subscriptions/not-an-id');
    expect(invalidRes.status).toBe(400);
    expect(invalidRes.body.success).toBe(false);
  });

  test('PUT /api/subscriptions/:id updates an existing subscription', async () => {
    const created = await Subscription.create({
      name: 'Figma',
      price: 12,
      billingCycle: 'monthly',
      nextBillingDate: daysFromTodayIso(12),
      category: 'Productivity',
      usage: 'frequent',
    });

    const res = await request(app)
      .put(`/api/subscriptions/${created._id}`)
      .send({ price: 15, usage: 'occasional' });

    expect(res.status).toBe(200);
    expect(res.body.data.price).toBe(15);
    expect(res.body.data.usage).toBe('occasional');
    expect(res.body.data.monthlyCost).toBe(15);
  });

  test('PATCH /api/subscriptions/:id/cancel marks subscription as cancelled', async () => {
    const created = await Subscription.create({
      name: 'Hulu',
      price: 9.99,
      billingCycle: 'monthly',
      nextBillingDate: daysFromTodayIso(3),
      category: 'Entertainment',
      status: 'active',
    });

    const res = await request(app).patch(`/api/subscriptions/${created._id}/cancel`);
    expect(res.status).toBe(200);
    expect(res.body.data.status).toBe('cancelled');
  });

  test('DELETE /api/subscriptions/:id removes subscription and returns 404 when missing', async () => {
    const created = await Subscription.create({
      name: 'Audible',
      price: 14.95,
      billingCycle: 'monthly',
      nextBillingDate: daysFromTodayIso(9),
      category: 'Education',
    });

    const delRes = await request(app).delete(`/api/subscriptions/${created._id}`);
    expect(delRes.status).toBe(200);
    expect(delRes.body.success).toBe(true);

    const secondDel = await request(app).delete(`/api/subscriptions/${created._id}`);
    expect(secondDel.status).toBe(404);
  });

  test('GET /api/subscriptions/summary computes accurate spend, counts, and upcoming renewals', async () => {
    await Subscription.insertMany([
      {
        name: 'Netflix',
        price: 20,
        billingCycle: 'monthly',
        nextBillingDate: daysFromTodayIso(2),
        category: 'Entertainment',
        status: 'active',
      },
      {
        name: 'Coursera',
        price: 120,
        billingCycle: 'yearly',
        nextBillingDate: daysFromTodayIso(6),
        category: 'Education',
        status: 'active',
      },
      {
        name: 'Meal Box',
        price: 12,
        billingCycle: 'weekly',
        nextBillingDate: daysFromTodayIso(15),
        category: 'Other',
        status: 'active',
      },
      {
        name: 'Cancelled App',
        price: 100,
        billingCycle: 'monthly',
        nextBillingDate: daysFromTodayIso(1),
        category: 'Entertainment',
        status: 'cancelled',
      },
    ]);

    // Monthly totals: Netflix 20 + Coursera (120/12 = 10) + Meal Box (12*52/12 = 52) = 82
    const res = await request(app).get('/api/subscriptions/summary');
    expect(res.status).toBe(200);
    expect(res.body.data.totalMonthlySpend).toBe(82);
    expect(res.body.data.totalYearlySpend).toBe(984);
    expect(res.body.data.activeCount).toBe(3);
    expect(res.body.data.upcomingRenewals).toHaveLength(2);
    expect(res.body.data.spendByCategory[0]).toEqual({ category: 'Other', total: 52 });
  });

  test('GET /api/subscriptions/suggestions returns only active rarely-used subscriptions', async () => {
    await Subscription.insertMany([
      {
        name: 'Unused Gym',
        price: 40,
        billingCycle: 'monthly',
        nextBillingDate: daysFromTodayIso(5),
        category: 'Fitness',
        usage: 'rarely',
        status: 'active',
      },
      {
        name: 'Old Course',
        price: 120,
        billingCycle: 'yearly',
        nextBillingDate: daysFromTodayIso(20),
        category: 'Education',
        usage: 'rarely',
        status: 'active',
      },
      {
        name: 'Frequent App',
        price: 15,
        billingCycle: 'monthly',
        nextBillingDate: daysFromTodayIso(5),
        category: 'Productivity',
        usage: 'frequent',
        status: 'active',
      },
      {
        name: 'Already Cancelled',
        price: 30,
        billingCycle: 'monthly',
        nextBillingDate: daysFromTodayIso(1),
        category: 'Entertainment',
        usage: 'rarely',
        status: 'cancelled',
      },
    ]);

    const res = await request(app).get('/api/subscriptions/suggestions');
    expect(res.status).toBe(200);
    expect(res.body.data.suggestions).toHaveLength(2);
    expect(res.body.data.suggestions[0].name).toBe('Unused Gym');
    expect(res.body.data.suggestions[0].yearlySavings).toBe(480);
    expect(res.body.data.suggestions[1].monthlyCost).toBe(10);
    expect(res.body.data.suggestions[1].yearlySavings).toBe(120);
    expect(res.body.data.totalPotentialMonthlySavings).toBe(50);
  });
});
