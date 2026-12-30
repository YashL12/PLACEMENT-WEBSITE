/**
 * Automated Unit & Integration Tests for:
 * - Flexible Login (Email, Mobile, Enrollment, Admin)
 * - Disabled Public Registration
 * - Role-Based Access Control (Admin vs Normal User)
 * - User Management & Password Change Flow
 * - Identifier Normalization & Ambiguity Rejection
 */

const assert = require('assert');
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');

const {
  normalizeEmail,
  normalizeMobile,
  normalizeEnrollment,
  buildLoginLookup,
} = require('../src/utils/identifierUtils');
const { protect, protectUser, optionalAuth } = require('../src/middleware/auth');
const {
  login,
  changePassword,
  registerDisabled,
} = require('../src/controllers/authController');
const Admin = require('../src/models/Admin');
const User = require('../src/models/User');

function mockRes() {
  const res = {
    statusCode: 200,
    body: null,
    status(code) {
      this.statusCode = code;
      return this;
    },
    json(payload) {
      this.body = payload;
      return this;
    },
  };
  return res;
}

let passed = 0;
function pass(label) {
  passed++;
  console.log(`PASS: ${label}`);
}

async function runTests() {
  console.log('====================================================');
  console.log('STARTING AUTH, RBAC & USER MANAGEMENT TEST SUITE');
  console.log('====================================================\n');

  // 1. Identifier normalization
  assert.strictEqual(normalizeEmail('  Student@GECR.AC.IN '), 'student@gecr.ac.in');
  pass('Normalizes email (trim + lowercase)');

  assert.strictEqual(normalizeMobile('+91 98765-43210'), '919876543210');
  assert.strictEqual(normalizeMobile('09876543210'), '919876543210');
  assert.strictEqual(normalizeMobile('9876543210'), '919876543210');
  pass('Normalizes mobile numbers consistently with country code');

  assert.strictEqual(normalizeEnrollment(' 220200 107001 '), '220200107001');
  pass('Normalizes enrollment number (trim + uppercase + strip spaces)');

  const emailLookup = buildLoginLookup('user@gecr.ac.in');
  assert.ok(emailLookup.userOr.some((q) => q.email === 'user@gecr.ac.in'));
  const mobileLookup = buildLoginLookup('9876543210');
  assert.ok(mobileLookup.userOr.some((q) => q.mobile === '919876543210'));
  const enrollLookup = buildLoginLookup('220200107001');
  assert.ok(enrollLookup.userOr.some((q) => q.enrollmentNumber === '220200107001'));
  pass('Builds lookup queries for email, mobile, and enrollment');

  // 2. Public registration blocked
  {
    const res = mockRes();
    registerDisabled({}, res);
    assert.strictEqual(res.statusCode, 403);
    assert.strictEqual(res.body.success, false);
    pass('Public registration endpoint returns 403 Forbidden');
  }

  // 3. RBAC Middleware checks
  const secret = process.env.JWT_SECRET || 'placement_portal_jwt_secret_secure_key_2026';
  const origAdminFindById = Admin.findById;
  const origUserFindById = User.findById;
  const origAdminFind = Admin.find;
  const origUserFind = User.find;

  try {
    // Normal user token blocked from admin `protect`
    const userToken = jwt.sign({ id: 'u1', role: 'user' }, secret, { expiresIn: '1h' });
    {
      const req = { headers: { authorization: `Bearer ${userToken}` } };
      const res = mockRes();
      let nextCalled = false;
      await protect(req, res, () => {
        nextCalled = true;
      });
      assert.strictEqual(nextCalled, false);
      assert.strictEqual(res.statusCode, 403);
      pass('Admin protect middleware rejects normal user token with 403');
    }

    // Inactive user blocked from `protectUser`
    User.findById = () => ({
      select: async () => ({ _id: 'u1', role: 'user', isActive: false }),
    });
    {
      const req = { headers: { authorization: `Bearer ${userToken}` } };
      const res = mockRes();
      let nextCalled = false;
      await protectUser(req, res, () => {
        nextCalled = true;
      });
      assert.strictEqual(nextCalled, false);
      assert.strictEqual(res.statusCode, 403);
      pass('protectUser rejects deactivated user with 403');
    }

    // Active user allowed on `protectUser`
    User.findById = () => ({
      select: async () => ({ _id: 'u1', role: 'user', isActive: true }),
    });
    {
      const req = { headers: { authorization: `Bearer ${userToken}` } };
      const res = mockRes();
      let nextCalled = false;
      await protectUser(req, res, () => {
        nextCalled = true;
      });
      assert.strictEqual(nextCalled, true);
      assert.strictEqual(req.role, 'user');
      pass('protectUser allows active normal user');
    }

    // optionalAuth attaches authUserId for active user
    User.findById = () => ({
      select: () => ({
        lean: async () => ({ _id: 'u1', isActive: true }),
      }),
    });
    {
      const req = { headers: { authorization: `Bearer ${userToken}` } };
      const res = mockRes();
      await optionalAuth(req, res, () => {});
      assert.strictEqual(req.authUserId, 'u1');
      pass('optionalAuth attaches authUserId for active user');
    }

    // 4. Flexible login tests (stubbed DB)
    const passwordHash = await bcrypt.hash('TempPass123', 4);
    const makeStubUser = (overrides = {}) => ({
      _id: 'u1',
      fullName: 'Aarav Patel',
      email: 'aarav@gecr.ac.in',
      mobile: '919876543210',
      enrollmentNumber: '220200107001',
      role: 'user',
      isActive: true,
      mustChangePassword: true,
      password: passwordHash,
      comparePassword: (cand) => bcrypt.compare(cand, passwordHash),
      save: async () => {},
      ...overrides,
    });

    // Email login
    Admin.find = () => ({ limit: async () => [] });
    User.find = () => ({ limit: async () => [makeStubUser()] });
    {
      const req = { body: { loginId: '  AARAV@gecr.ac.in ', password: 'TempPass123' } };
      const res = mockRes();
      await login(req, res, (e) => { throw e; });
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.body.data.role, 'user');
      assert.strictEqual(res.body.data.mustChangePassword, true);
      assert.ok(res.body.data.token);
      pass('Flexible login succeeds with email');
    }

    // Mobile login
    {
      const req = { body: { loginId: '9876543210', password: 'TempPass123' } };
      const res = mockRes();
      await login(req, res, (e) => { throw e; });
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.body.data.role, 'user');
      pass('Flexible login succeeds with mobile number');
    }

    // Enrollment login
    {
      const req = { body: { loginId: '220200107001', password: 'TempPass123' } };
      const res = mockRes();
      await login(req, res, (e) => { throw e; });
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.body.data.role, 'user');
      pass('Flexible login succeeds with enrollment number');
    }

    // Wrong password rejected
    {
      const req = { body: { loginId: '220200107001', password: 'WrongPassword' } };
      const res = mockRes();
      await login(req, res, (e) => { throw e; });
      assert.strictEqual(res.statusCode, 401);
      pass('Rejects incorrect password with 401');
    }

    // Inactive user rejected
    User.find = () => ({ limit: async () => [makeStubUser({ isActive: false })] });
    {
      const req = { body: { loginId: '220200107001', password: 'TempPass123' } };
      const res = mockRes();
      await login(req, res, (e) => { throw e; });
      assert.strictEqual(res.statusCode, 403);
      pass('Rejects inactive user login with 403');
    }

    // Ambiguous duplicate identifier rejected
    User.find = () => ({ limit: async () => [makeStubUser(), makeStubUser({ _id: 'u2' })] });
    {
      const req = { body: { loginId: '220200107001', password: 'TempPass123' } };
      const res = mockRes();
      await login(req, res, (e) => { throw e; });
      assert.strictEqual(res.statusCode, 401);
      pass('Rejects ambiguous multi-account identifier safely');
    }

    // Admin login works
    const adminHash = await bcrypt.hash('AdminPass123', 4);
    Admin.find = () => ({
      limit: async () => [
        {
          _id: 'a1',
          username: 'admin',
          email: 'admin@placementportal.edu',
          role: 'admin',
          comparePassword: (cand) => bcrypt.compare(cand, adminHash),
        },
      ],
    });
    User.find = () => ({ limit: async () => [] });
    {
      const req = { body: { loginId: 'admin', password: 'AdminPass123' } };
      const res = mockRes();
      await login(req, res, (e) => { throw e; });
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(res.body.data.role, 'admin');
      pass('Admin login works through unified login endpoint');
    }

    // Change password clears mustChangePassword
    const stubUserForPw = makeStubUser();
    User.findById = async () => stubUserForPw;
    {
      const req = {
        role: 'user',
        user: { _id: 'u1' },
        body: {
          currentPassword: 'TempPass123',
          newPassword: 'NewSecurePassword1',
          confirmPassword: 'NewSecurePassword1',
        },
      };
      const res = mockRes();
      await changePassword(req, res, (e) => { throw e; });
      assert.strictEqual(res.statusCode, 200);
      assert.strictEqual(stubUserForPw.mustChangePassword, false);
      pass('Change password clears mustChangePassword flag');
    }

    // 5. Verify all internal routes reject unauthenticated requests with 401
    {
      const req = { headers: {} };
      const res = mockRes();
      let nextCalled = false;
      await protectUser(req, res, () => {
        nextCalled = true;
      });
      assert.strictEqual(nextCalled, false);
      assert.strictEqual(res.statusCode, 401);
      pass('protectUser rejects unauthenticated requests with 401');
    }

    const routeFiles = [
      '../src/routes/companyRoutes',
      '../src/routes/experienceRoutes',
      '../src/routes/roundRoutes',
      '../src/routes/questionRoutes',
      '../src/routes/learningMaterialRoutes',
      '../src/routes/alumniRoutes',
      '../src/routes/codingQuestionRoutes',
      '../src/routes/executeRoutes',
    ];
    for (const rf of routeFiles) {
      const router = require(rf);
      const hasProtectUser =
        router.stack.some(
          (layer) =>
            layer.handle === protectUser ||
            (layer.route && layer.route.stack.some((s) => s.handle === protectUser))
        );
      assert.ok(hasProtectUser, `Expected protectUser middleware on ${rf}`);
    }
    pass('All 8 internal API route modules enforce protectUser authentication');
  } finally {
    Admin.findById = origAdminFindById;
    User.findById = origUserFindById;
    Admin.find = origAdminFind;
    User.find = origUserFind;
  }

  console.log(`\n====================================================`);
  console.log(`TEST SUMMARY: ${passed} PASSED, 0 FAILED`);
  console.log('====================================================');
}

runTests().catch((err) => {
  console.error('TEST FAILED:', err);
  process.exit(1);
});

