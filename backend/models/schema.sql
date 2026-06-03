-- =============================================
-- HRMS Database Schema
-- Human Resource Management System
-- DAB Enterprise LTD, Kigali, Rwanda
-- =============================================

CREATE DATABASE IF NOT EXISTS hrms_db;
USE hrms_db;

-- =============================================
-- DEPARTMENT TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS Department (
  DepartmentID INT PRIMARY KEY AUTO_INCREMENT,
  DepartmentName VARCHAR(100) NOT NULL UNIQUE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- POSITION TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS `Position` (
  PositionID INT PRIMARY KEY AUTO_INCREMENT,
  PosName VARCHAR(100) NOT NULL UNIQUE,
  RequiredQualification VARCHAR(255)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- EMPLOYEE TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS Employee (
  EmpID INT PRIMARY KEY AUTO_INCREMENT,
  EmpFirstName VARCHAR(50) NOT NULL,
  EmpLastName VARCHAR(50) NOT NULL,
  EmpGender ENUM('Male', 'Female', 'Other') NOT NULL,
  EmpDateOfBirth DATE NOT NULL,
  EmpEmail VARCHAR(100) NOT NULL UNIQUE,
  EmpTelephone VARCHAR(20),
  EmpAddress VARCHAR(255),
  EmpHireDate DATE NOT NULL,
  EmpStatus ENUM('Active', 'On Leave', 'Left', 'Blacklisted', 'Deceased', 'On Mission') NOT NULL DEFAULT 'Active',
  DepartmentID INT,
  PositionID INT,
  FOREIGN KEY (DepartmentID) REFERENCES Department(DepartmentID) ON DELETE SET NULL,
  FOREIGN KEY (PositionID) REFERENCES `Position`(PositionID) ON DELETE SET NULL
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- USERS TABLE
-- =============================================
CREATE TABLE IF NOT EXISTS Users (
  UserID INT PRIMARY KEY AUTO_INCREMENT,
  UserName VARCHAR(50) NOT NULL UNIQUE,
  Password VARCHAR(255) NOT NULL,
  EmpID INT NOT NULL UNIQUE,
  SecurityQuestion VARCHAR(255),
  SecurityAnswer VARCHAR(255),
  FOREIGN KEY (EmpID) REFERENCES Employee(EmpID) ON DELETE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;

-- =============================================
-- SAMPLE DATA (Optional)
-- =============================================

-- =============================================
-- SAMPLE DATA
-- =============================================
-- Note: After loading this schema, run the seed script to create
-- the first user account with a bcrypt-hashed password:
--   node backend/models/seed.js
-- =============================================

-- Insert sample departments
INSERT INTO Department (DepartmentName) VALUES
('Human Resources'),
('Information Technology'),
('Finance'),
('Marketing'),
('Operations');

-- Insert sample positions
INSERT INTO `Position` (PosName, RequiredQualification) VALUES
('Software Engineer', 'BSc in Computer Science'),
('HR Officer', 'BSc in Human Resources'),
('Accountant', 'BSc in Accounting'),
('Marketing Specialist', 'BSc in Marketing'),
('Operations Manager', 'MBA or equivalent');

-- Insert sample employees
The first employee (John Doe) will get the default user account
-- Password for john.doe will be set via the seed script
INSERT INTO Employee (EmpFirstName, EmpLastName, EmpGender, EmpDateOfBirth, EmpEmail, EmpTelephone, EmpAddress, EmpHireDate, EmpStatus, DepartmentID, PositionID) VALUES
('John', 'Doe', 'Male', '1990-05-15', 'john.doe@dabenterprise.rw', '+250788100001', 'Kigali, Rwanda', '2023-01-10', 'Active', 2, 1),
('Jane', 'Smith', 'Female', '1985-08-22', 'jane.smith@dabenterprise.rw', '+250788100002', 'Kigali, Rwanda', '2022-06-15', 'On Leave', 1, 2),
('Peter', 'Kamali', 'Male', '1992-11-03', 'peter.kamali@dabenterprise.rw', '+250788100003', 'Kigali, Rwanda', '2023-03-20', 'Active', 3, 3),
('Alice', 'Mutesi', 'Female', '1988-07-19', 'alice.mutesi@dabenterprise.rw', '+250788100004', 'Kigali, Rwanda', '2021-09-01', 'On Leave', 4, 4),
('Bob', 'Habimana', 'Male', '1995-02-28', 'bob.habimana@dabenterprise.rw', '+250788100005', 'Kigali, Rwanda', '2024-01-05', 'Active', 5, 5);
