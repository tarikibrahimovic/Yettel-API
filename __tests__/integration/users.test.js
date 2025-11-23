const request = require("supertest");
const app = require("../../src/app");
const {
  setupTestDB,
  teardownTestDB,
  clearDatabase,
} = require("../helpers/testDb");
const { USER_ROLES } = require("../../src/constants/roles");
const User = require("../../src/models/User");
const jwtGenerator = require("../../src/utils/jwtGenerator");

let basicUserToken, adminToken, basicUserId, adminId;

beforeAll(async () => {
  await setupTestDB();
});

afterAll(async () => {
  await teardownTestDB();
});

beforeEach(async () => {
  await clearDatabase();

  // Create basic user via register
  const basicRes = await request(app).post("/api/auth/register").send({
    firstName: "John",
    lastName: "Doe",
    username: "johndoe",
    email: "john@example.com",
    password: "password123",
  });
  basicUserToken = basicRes.body.token;
  basicUserId = basicRes.body.user.id;

  // Create admin user directly in database (cannot use register route)
  const adminUser = await User.create({
    firstName: "Admin",
    lastName: "User",
    username: "admin",
    email: "admin@example.com",
    password: "admin123",
    role: USER_ROLES.ADMIN,
  });
  adminToken = jwtGenerator(adminUser);
  adminId = adminUser.id;
});

describe("User API - Update Own Profile", () => {
  test("basic user should update own profile successfully", async () => {
    const res = await request(app)
      .put("/api/users/me")
      .set("Authorization", `Bearer ${basicUserToken}`)
      .send({
        firstName: "Johnny",
        lastName: "Updated",
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.firstName).toBe("Johnny");
    expect(res.body.lastName).toBe("Updated");
    expect(res.body).not.toHaveProperty("password");
  });

  test("should fail update without authentication", async () => {
    const res = await request(app).put("/api/users/me").send({
      firstName: "Johnny",
    });

    expect(res.statusCode).toBe(401);
  });

  test("should update username if unique", async () => {
    const res = await request(app)
      .put("/api/users/me")
      .set("Authorization", `Bearer ${basicUserToken}`)
      .send({
        username: "john_updated",
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.username).toBe("john_updated");
  });

  test("should fail to update with duplicate username", async () => {
    // Admin already has username 'admin'
    const res = await request(app)
      .put("/api/users/me")
      .set("Authorization", `Bearer ${basicUserToken}`)
      .send({
        username: "admin", // Duplicate
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toContain("already in use");
  });

  test("should fail to update with duplicate email", async () => {
    const res = await request(app)
      .put("/api/users/me")
      .set("Authorization", `Bearer ${basicUserToken}`)
      .send({
        email: "admin@example.com", // Duplicate
      });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toContain("already in use");
  });

  test("basic user should not be able to change own role", async () => {
    const res = await request(app)
      .put("/api/users/me")
      .set("Authorization", `Bearer ${basicUserToken}`)
      .send({
        role: USER_ROLES.ADMIN,
      });

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toContain("not allowed to change role");
  });
});

describe("User API - Admin Update Others", () => {
  test("admin should update another user's profile", async () => {
    const res = await request(app)
      .put(`/api/users/${basicUserId}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        firstName: "AdminUpdated",
        role: USER_ROLES.ADMIN,
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.firstName).toBe("AdminUpdated");
    expect(res.body.role).toBe(USER_ROLES.ADMIN);
  });

  test("basic user should not update another user's profile", async () => {
    const res = await request(app)
      .put(`/api/users/${adminId}`)
      .set("Authorization", `Bearer ${basicUserToken}`)
      .send({
        firstName: "Hacked",
      });

    expect(res.statusCode).toBe(403);
  });

  test("should fail update with no fields provided", async () => {
    const res = await request(app)
      .put("/api/users/me")
      .set("Authorization", `Bearer ${basicUserToken}`)
      .send({});

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toContain("at least one field");
  });
});
