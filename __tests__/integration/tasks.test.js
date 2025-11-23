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

let basicUserToken, adminToken, basicUserId, basicTask1Id, basicTask2Id;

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

  // Create tasks for basic user
  const task1 = await request(app)
    .post("/api/tasks")
    .set("Authorization", `Bearer ${basicUserToken}`)
    .send({ body: "First task" });
  basicTask1Id = task1.body.id;

  const task2 = await request(app)
    .post("/api/tasks")
    .set("Authorization", `Bearer ${basicUserToken}`)
    .send({ body: "Second task" });
  basicTask2Id = task2.body.id;
});

describe("Task API - Create Task", () => {
  test("basic user should create task successfully", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${basicUserToken}`)
      .send({
        body: "New task for basic user",
      });

    expect(res.statusCode).toBe(201);
    expect(res.body.body).toBe("New task for basic user");
    expect(res.body.userId).toBe(basicUserId);
    expect(res.body).toHaveProperty("id");
  });

  test("admin should not be able to create task", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        body: "Admin trying to create task",
      });

    expect(res.statusCode).toBe(403);
    expect(res.body.message).toContain(
      "Access denied: You don't have permission to perform this action"
    );
  });

  test("should fail to create task without authentication", async () => {
    const res = await request(app).post("/api/tasks").send({
      body: "Unauthorized task",
    });

    expect(res.statusCode).toBe(401);
  });

  test("should fail to create task without body", async () => {
    const res = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${basicUserToken}`)
      .send({});

    expect(res.statusCode).toBe(400);
  });
});

describe("Task API - List Tasks", () => {
  test("basic user should see only own tasks", async () => {
    // Create another user with task
    const anotherRes = await request(app).post("/api/auth/register").send({
      firstName: "Jane",
      lastName: "Smith",
      username: "janesmith",
      email: "jane@example.com",
      password: "password123",
    });
    const anotherToken = anotherRes.body.token;

    await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${anotherToken}`)
      .send({ body: "Jane's task" });

    // Basic user lists tasks
    const res = await request(app)
      .get("/api/tasks")
      .set("Authorization", `Bearer ${basicUserToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(2); // Only John's tasks
    expect(res.body.data.every((task) => task.userId === basicUserId)).toBe(
      true
    );
  });

  test("admin should see all tasks", async () => {
    // Create another user with task
    const anotherRes = await request(app).post("/api/auth/register").send({
      firstName: "Jane",
      lastName: "Smith",
      username: "janesmith",
      email: "jane@example.com",
      password: "password123",
    });
    const anotherToken = anotherRes.body.token;

    await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${anotherToken}`)
      .send({ body: "Jane's task" });

    // Admin lists all tasks
    const res = await request(app)
      .get("/api/tasks")
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(3); // All tasks
  });

  test("pagination should work correctly", async () => {
    // Create more tasks
    await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${basicUserToken}`)
      .send({ body: "Third task" });

    await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${basicUserToken}`)
      .send({ body: "Fourth task" });

    const res = await request(app)
      .get("/api/tasks?page=1&pageSize=2")
      .set("Authorization", `Bearer ${basicUserToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.page).toBe(1);
    expect(res.body.pageSize).toBe(2);
    expect(res.body.data).toHaveLength(2);
    expect(res.body.total).toBe(4);
    expect(res.body.totalPages).toBe(2);
  });

  test("sorting by createdAt DESC should work", async () => {
    const res = await request(app)
      .get("/api/tasks?order=desc")
      .set("Authorization", `Bearer ${basicUserToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(2);
    // Newer task should be first
    expect(res.body.data[0].body).toBe("Second task");
  });

  test("sorting by createdAt ASC should work", async () => {
    const res = await request(app)
      .get("/api/tasks?order=asc")
      .set("Authorization", `Bearer ${basicUserToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.data).toHaveLength(2);
    // Older task should be first
    expect(res.body.data[0].body).toBe("First task");
  });
});

describe("Task API - Update Task", () => {
  test("basic user should update own task", async () => {
    const res = await request(app)
      .put(`/api/tasks/${basicTask1Id}`)
      .set("Authorization", `Bearer ${basicUserToken}`)
      .send({
        body: "Updated first task",
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.body).toBe("Updated first task");
  });

  test("basic user should not update another user's task", async () => {
    // Create another user with task
    const anotherRes = await request(app).post("/api/auth/register").send({
      firstName: "Jane",
      lastName: "Smith",
      username: "janesmith",
      email: "jane@example.com",
      password: "password123",
    });
    const anotherToken = anotherRes.body.token;

    const taskRes = await request(app)
      .post("/api/tasks")
      .set("Authorization", `Bearer ${anotherToken}`)
      .send({ body: "Jane's task" });

    // Basic user tries to update Jane's task
    const res = await request(app)
      .put(`/api/tasks/${taskRes.body.id}`)
      .set("Authorization", `Bearer ${basicUserToken}`)
      .send({
        body: "Hacked task",
      });

    expect(res.statusCode).toBe(403);
  });

  test("admin should update any user's task", async () => {
    const res = await request(app)
      .put(`/api/tasks/${basicTask1Id}`)
      .set("Authorization", `Bearer ${adminToken}`)
      .send({
        body: "Admin updated this task",
      });

    expect(res.statusCode).toBe(200);
    expect(res.body.body).toBe("Admin updated this task");
  });

  test("should fail to update non-existent task", async () => {
    const res = await request(app)
      .put(`/api/tasks/00000000-0000-0000-0000-000000000000`)
      .set("Authorization", `Bearer ${basicUserToken}`)
      .send({
        body: "Updated",
      });

    expect(res.statusCode).toBe(404);
  });

  test("should fail to update without body", async () => {
    const res = await request(app)
      .put(`/api/tasks/${basicTask1Id}`)
      .set("Authorization", `Bearer ${basicUserToken}`)
      .send({});

    expect(res.statusCode).toBe(400);
  });
});

describe("Task API - Get Task by ID", () => {
  test("basic user should get own task by ID", async () => {
    const res = await request(app)
      .get(`/api/tasks/${basicTask1Id}`)
      .set("Authorization", `Bearer ${basicUserToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(basicTask1Id);
    expect(res.body.body).toBe("First task");
  });

  test("admin should get any task by ID", async () => {
    const res = await request(app)
      .get(`/api/tasks/${basicTask1Id}`)
      .set("Authorization", `Bearer ${adminToken}`);

    expect(res.statusCode).toBe(200);
    expect(res.body.id).toBe(basicTask1Id);
  });

  test("should fail to get non-existent task", async () => {
    const res = await request(app)
      .get(`/api/tasks/00000000-0000-0000-0000-000000000000`)
      .set("Authorization", `Bearer ${basicUserToken}`);

    expect(res.statusCode).toBe(404);
  });
});
