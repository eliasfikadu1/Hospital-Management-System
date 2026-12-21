import db from "./config/db.js";
import bcrypt from "bcryptjs";
import readline from "node:readline/promises";

const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout
});

async function resetPassword() {
  try {
    const password = await rl.question("Enter new nurse password: ");

    if (password.length < 8) {
      throw new Error("Password must be at least 8 characters");
    }

    const hash = await bcrypt.hash(password, 10);

    const [result] = await db.query(
      "UPDATE users SET password = ? WHERE email = ? AND role = 'nurse'",
      [hash, "hana55@gmail.com"]
    );

    console.log(
      result.affectedRows === 1
        ? "Nurse password updated successfully!"
        : "Nurse account not found!"
    );
  } catch (error) {
    console.error(error.message);
  } finally {
    rl.close();
    await db.end();
  }
}

resetPassword();