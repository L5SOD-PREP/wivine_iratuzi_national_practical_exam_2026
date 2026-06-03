// =============================================
// Seed Script
// Creates the first admin user account
// Run: node models/seed.js
// =============================================

const bcrypt = require('bcrypt');
const db = require('../config/db');

const seed = async () => {
  try {
    console.log('Seeding database...');

    // Check if any users exist
    const [users] = await db.query('SELECT COUNT(*) AS count FROM Users');
    
    if (users[0].count > 0) {
      console.log('Users already exist. Skipping seed.');
      process.exit(0);
    }

    // Check if sample employees exist (from schema.sql)
    const [employees] = await db.query('SELECT COUNT(*) AS count FROM Employee');
    
    if (employees[0].count === 0) {
      console.log('No employees found. Please run schema.sql first.');
      process.exit(1);
    }

    // Get the first employee to link the admin account to
    const [firstEmployee] = await db.query(
      'SELECT EmpID FROM Employee ORDER BY EmpID ASC LIMIT 1'
    );

    // Hash the default password
    const salt = await bcrypt.genSalt(10);
    const hashedPassword = await bcrypt.hash('admin123', salt);

    // Create admin user
    const username = 'admin';

    const securityQuestion = 'What is your favorite color?';
    const securityAnswer = await bcrypt.hash('blue', salt);

    await db.query(
      'INSERT INTO Users (UserName, Password, EmpID, SecurityQuestion, SecurityAnswer) VALUES (?, ?, ?, ?, ?)',
      [username, hashedPassword, firstEmployee[0].EmpID, securityQuestion, securityAnswer]
    );

    console.log(`✓ Default user created!`);
    console.log(`  Username: admin`);
    console.log(`  Password: admin123`);
    console.log(`  Security Question: ${securityQuestion}`);
    console.log(`  Security Answer: blue`);
    console.log('');
    console.log('You can now login at http://localhost:5173');
    
    process.exit(0);
  } catch (error) {
    console.error('Seed error:', error);
    process.exit(1);
  }
};

seed();
