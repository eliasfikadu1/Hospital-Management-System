import db from "./config/db.js";
import bcrypt from "bcryptjs";

async function resetPassword() {
  const email = "sel4@gmail.com";

  // Change this to your own new password
  const newPassword = "Sel142536@";

  try {
    const hashedPassword = await bcrypt.hash(newPassword, 10);

    const [result] = await db.query(`
      UPDATE users
       SET password = ?
       WHERE email = ? AND role = 'doctor'`,
      [hashedPassword, email]
    );

    if (result.affectedRows === 1) {
      console.log("Doctor password updated successfully!");
    } else {
      console.log("Doctor account not found!");
    }
  } catch (error) {
    console.error("Error:", error.message);
  } finally {
    await db.end();
  }
}

resetPassword();