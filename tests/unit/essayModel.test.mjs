import { describe, it, expect, beforeAll, afterAll } from "vitest";
import mongoose from "mongoose";
import { Essay, User } from "../../src/db.mjs";

describe("Essay Model", () => {
  let author;

  beforeAll(async () => {
    await mongoose.connect(process.env.DSN || "mongodb://localhost/test_db");

    author = await User.create({
      username: "essayAuthor",
      email: "essay@example.com",
      passwordHash: "hashedpw",
    });
  });

  afterAll(async () => {
    await mongoose.connection.dropDatabase();
    await mongoose.connection.close();
  });

  it("should create an essay linked to a user", async () => {
    const essay = new Essay({
      author: author._id,
      title: "Testing with Vitest",
      content: "This is a test essay for Vitest.",
      visibility: "private",
    });

    const savedEssay = await essay.save();
    expect(savedEssay.title).toBe("Testing with Vitest");
    expect(savedEssay.author.toString()).toBe(author._id.toString());
  });

  it("should default visibility to private", async () => {
    const essay = new Essay({
      author: author._id,
      title: "Visibility Test",
      content: "Checking default value.",
    });

    const saved = await essay.save();
    expect(saved.visibility).toBe("private");
  });
});
