import "dotenv/config";
import { describe, it, expect, beforeAll, afterAll } from "vitest";
import mongoose from "mongoose";
import bcrypt from "bcrypt";
import { User } from "../../src/db.mjs";

describe("User Model", () => {
  beforeAll(async () => {
    await mongoose.connect(process.env.DSN || "mongodb://localhost/test_db");
    await User.syncIndexes(); // ensure unique indexes are created
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  it("should create a user with a hashed password", async () => {
    const password = "mysecret";
    const passwordHash = await bcrypt.hash(password, 10);

    const user = new User({
      username: "vitestUser",
      email: "vitest@example.com",
      passwordHash,
    });

    const saved = await user.save();
    expect(saved.username).toBe("vitestUser");
    expect(saved.passwordHash).not.toBe(password);
  });

  it("should not allow duplicate usernames", async () => {
    const passwordHash = await bcrypt.hash("another", 10);

    const user1 = new User({
      username: "duplicateUser",
      email: "dupe1@example.com",
      passwordHash,
    });
    await user1.save();

    const user2 = new User({
      username: "duplicateUser",
      email: "dupe2@example.com",
      passwordHash,
    });

    await expect(user2.save()).rejects.toThrow(/duplicate key/);
  });
});
