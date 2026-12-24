require("./setup");

const request = require("supertest");
const app = require("../app");
const User = require("../features/users/users.model");

const newUser = {
  name: "Mostafa Ahmed",
  email: "mostafa@test.com",
  password: "password123",
};

const signup = () => request(app).post("/auth/signup").send(newUser);

describe("Auth API", () => {
  it("signs up with a hashed password and an unconfirmed account", async () => {
    const res = await signup();

    expect(res.status).toBe(201);
    expect(res.body.data.email).toBe(newUser.email);
    expect(res.body.data.isConfirmed).toBe(false);
    expect(res.body.data.password).toBeUndefined();
    expect(res.body.data.resetCode).toBeUndefined();

    const stored = await User.findOne({ email: newUser.email }).select("+password +resetCode");
    expect(stored.password.startsWith("$2")).toBe(true);
    expect(stored.resetCode).toHaveLength(6);
    expect(stored.slug).toBe("mostafa-ahmed");
  });

  it("rejects a duplicate email and a weak password", async () => {
    await signup();

    const duplicate = await signup();
    expect(duplicate.status).toBe(400);
    expect(duplicate.body.message).toBe("This email is already in use");

    const weak = await request(app)
      .post("/auth/signup")
      .send({ ...newUser, email: "other@test.com", password: "123" });
    expect(weak.status).toBe(400);
    expect(weak.body.message).toContain("Password");
  });

  it("blocks login before the email is confirmed", async () => {
    await signup();

    const res = await request(app)
      .post("/auth/login")
      .send({ email: newUser.email, password: newUser.password });

    expect(res.status).toBe(400);
    expect(res.body.message).toBe("Please confirm your email first");
  });

  it("confirms the email with the code, logs in and protects the users routes", async () => {
    await signup();
    const stored = await User.findOne({ email: newUser.email }).select("+resetCode");

    const wrong = await request(app)
      .post("/auth/confirm-email")
      .send({ email: newUser.email, code: "000000" });
    expect(wrong.status).toBe(400);
    expect(wrong.body.message).toBe("The code is wrong");

    const confirmed = await request(app)
      .post("/auth/confirm-email")
      .send({ email: newUser.email, code: stored.resetCode });
    expect(confirmed.status).toBe(200);
    expect(confirmed.body.data.isConfirmed).toBe(true);

    const login = await request(app)
      .post("/auth/login")
      .send({ email: newUser.email, password: newUser.password });
    expect(login.status).toBe(200);
    expect(typeof login.body.data).toBe("string");

    const token = login.body.data;
    const users = await request(app).get("/users").set("Authorization", `Bearer ${token}`);
    expect(users.status).toBe(403); // confirmed user, but not an admin

    const anonymous = await request(app).get("/users");
    expect(anonymous.status).toBe(401);
  });

  it("resends the OTP and rejects an expired code", async () => {
    await signup();
    const first = await User.findOne({ email: newUser.email }).select("+resetCode");

    const resend = await request(app).post("/auth/resend-otp").send({ email: newUser.email });
    expect(resend.status).toBe(200);

    const second = await User.findOne({ email: newUser.email }).select("+resetCode");
    expect(second.resetCode).toBeDefined();

    second.resetCodeExpired = new Date(Date.now() - 1000);
    await second.save({ validateBeforeSave: false });

    const expired = await request(app)
      .post("/auth/confirm-email")
      .send({ email: newUser.email, code: second.resetCode });
    expect(expired.status).toBe(400);
    expect(expired.body.message).toContain("expired");

    expect(first.resetCode).toBeDefined();
  });

  it("resets the password with the emailed token and kills the old tokens", async () => {
    await signup();
    const stored = await User.findOne({ email: newUser.email }).select("+resetCode");
    await request(app).post("/auth/confirm-email").send({ email: newUser.email, code: stored.resetCode });

    const login = await request(app)
      .post("/auth/login")
      .send({ email: newUser.email, password: newUser.password });
    const oldToken = login.body.data;

    const forget = await request(app).post("/auth/forget-password").send({ email: newUser.email });
    expect(forget.status).toBe(200);

    const withToken = await User.findOne({ email: newUser.email }).select("+resetToken");
    expect(withToken.resetToken).toHaveLength(64);

    const badToken = await request(app)
      .post("/auth/reset-password/not-the-token")
      .send({ password: "newPassword123" });
    expect(badToken.status).toBe(400);
    expect(badToken.body.message).toBe("Token is invalid or has expired");

    // the raw token is not stored, only its sha256 hash, so drive the flow through the service
    const AuthService = require("../features/auth/auth.service");
    const crypto = require("crypto");
    const raw = crypto.randomBytes(32).toString("hex");
    withToken.resetToken = crypto.createHash("sha256").update(raw).digest("hex");
    withToken.resetTokenExpired = new Date(Date.now() + 600000);
    await withToken.save({ validateBeforeSave: false });

    const reset = await request(app).post(`/auth/reset-password/${raw}`).send({ password: "newPassword123" });
    expect(reset.status).toBe(200);

    const newLogin = await request(app)
      .post("/auth/login")
      .send({ email: newUser.email, password: "newPassword123" });
    expect(newLogin.status).toBe(200);

    const oldPassword = await request(app)
      .post("/auth/login")
      .send({ email: newUser.email, password: newUser.password });
    expect(oldPassword.status).toBe(401);

    const usersWithOldToken = await request(app).get("/users").set("Authorization", `Bearer ${oldToken}`);
    expect(usersWithOldToken.status).toBe(401);
    expect(AuthService).toBeDefined();
  });
});
