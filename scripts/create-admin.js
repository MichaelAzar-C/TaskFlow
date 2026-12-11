// Creates an admin account, or promotes an existing one.
// Usage (from the project root): npm run create-admin
require("dotenv").config();
const readline = require("node:readline");
const mongoose = require("mongoose");
const User = require("../src/models/User");

const rl = readline.createInterface({ input: process.stdin, output: process.stdout });

// Hide what is typed while a password is being entered
let hidden = false;
const write = rl._writeToOutput.bind(rl);
rl._writeToOutput = (text) => {
  if (!hidden) write(text);
};

const ask = (question) => new Promise((resolve) => rl.question(question, resolve));

const askHidden = async (question) => {
  const answer = ask(question);
  hidden = true;
  const value = await answer;
  hidden = false;
  process.stdout.write("\n");
  return value;
};

async function main() {
  await mongoose.connect(process.env.MONGO_URI);

  const email = (await ask("Admin email: ")).trim().toLowerCase();
  const existing = await User.findOne({ email });

  if (existing) {
    const newPassword = await askHidden("New password (hidden, press Enter to keep the current one): ");
    existing.role = "admin";
    if (newPassword) existing.password = newPassword; // validated and hashed on save
    await existing.save();
    console.log(`${email} is an admin. Password ${newPassword ? "updated" : "unchanged"}.`);
    return;
  }

  const name = (await ask("No account with that email. Name for the new admin: ")).trim();
  const password = await askHidden("Password (8+ characters, hidden): ");

  // The User model validates the fields and hashes the password
  await User.create({ name, email, password, role: "admin" });
  console.log(`Admin account created for ${email}.`);
}

main()
  .catch((err) => {
    console.error("Failed:", err.message);
    process.exitCode = 1;
  })
  .finally(async () => {
    rl.close();
    await mongoose.disconnect();
  });
