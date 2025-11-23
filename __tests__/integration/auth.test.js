const request = require("supertest");
const app = require("../../src/app");
const {
  setupTestDB,
  teardownTestDB,
  clearDatabase,
} = require("../helpers/testDb");
const { USER_ROLES } = require("../../src/constants/roles");

beforeAll(async () => {
  await setupTestDB();
});

afterAll(async () => {
  await teardownTestDB();
});

beforeEach(async () => {
  await clearDatabase();
});

describe("Auth API - Register", () => {
  test("should register a new user successfully", async () => {
    const res = await request(app).post("/api/auth/register").send({
      firstName: "John",
      lastName: "Doe",
      username: "johndoe",
      email: "john@example.com",
      password: "password123",
    });

    expect(res.statusCode).toBe(201);
    expect(res.body).toHaveProperty("token");
    expect(res.body.user).toHaveProperty("email", "john@example.com");
    expect(res.body.user).toHaveProperty("role", USER_ROLES.BASIC);
    expect(res.body.user).not.toHaveProperty("password");
  });

  test("should fail registration with missing fields", async () => {
    const res = await request(app).post("/api/auth/register").send({
      email: "john@example.com",
      password: "password123",
    });

    expect(res.statusCode).toBe(400);
    expect(res.body).toHaveProperty("errors");
    expect(res.body.errors.length).toBeGreaterThan(0);
  });

  test("should fail registration with duplicate email", async () => {
    await request(app).post("/api/auth/register").send({
      firstName: "John",
      lastName: "Doe",
      username: "johndoe",
      email: "john@example.com",
      password: "password123",
    });

    const res = await request(app).post("/api/auth/register").send({
      firstName: "Jane",
      lastName: "Smith",
      username: "janesmith",
      email: "john@example.com", // Duplicate
      password: "password123",
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toContain("already exists");
  });

  test("should fail registration with duplicate username", async () => {
    await request(app).post("/api/auth/register").send({
      firstName: "John",
      lastName: "Doe",
      username: "johndoe",
      email: "john@example.com",
      password: "password123",
    });

    const res = await request(app).post("/api/auth/register").send({
      firstName: "Jane",
      lastName: "Smith",
      username: "johndoe", // Duplicate
      email: "jane@example.com",
      password: "password123",
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toContain("already taken");
  });
});

describe("Auth API - Login", () => {
  beforeEach(async () => {
    await request(app).post("/api/auth/register").send({
      firstName: "John",
      lastName: "Doe",
      username: "johndoe",
      email: "john@example.com",
      password: "password123",
    });
  });

  test("should login successfully with valid credentials", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "john@example.com",
      password: "password123",
    });

    expect(res.statusCode).toBe(200);
    expect(res.body).toHaveProperty("token");
    expect(res.body.user).toHaveProperty("email", "john@example.com");
    expect(res.body.user).not.toHaveProperty("password");
  });

  test("should fail login with invalid email", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "wrong@example.com",
      password: "password123",
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toContain("Invalid credentials");
  });

  test("should fail login with invalid password", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "john@example.com",
      password: "wrongpassword",
    });

    expect(res.statusCode).toBe(400);
    expect(res.body.message).toContain("Invalid credentials");
  });

  test("should fail login with missing email", async () => {
    const res = await request(app).post("/api/auth/login").send({
      password: "password123",
    });

    expect(res.statusCode).toBe(400);
  });

  test("should fail login with missing password", async () => {
    const res = await request(app).post("/api/auth/login").send({
      email: "john@example.com",
    });

    expect(res.statusCode).toBe(400);
  });
});
