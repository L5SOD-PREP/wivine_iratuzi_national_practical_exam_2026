-- =============================================
-- HRMS Database Initialization Script
-- Run this script to set up the database
-- =============================================
-- Usage: mysql -u root -p < models/init.sql
-- =============================================

SOURCE schema.sql;

-- =============================================
-- REPORT QUERY: Employees On Leave by Department
-- =============================================
-- This query produces the Employee Status Report
-- showing only employees with status "On Leave"
-- grouped by department with total count.

SELECT 
  d.DepartmentName,
  e.EmpFirstName,
  e.EmpLastName,
  p.PosName,
  e.EmpStatus
FROM Employee e
LEFT JOIN Department d ON e.DepartmentID = d.DepartmentID
LEFT JOIN Position p ON e.PositionID = p.PositionID
WHERE e.EmpStatus = 'On Leave'
ORDER BY d.DepartmentName, e.EmpFirstName;

-- Get total count of employees on leave
SELECT COUNT(*) AS TotalEmployeesOnLeave
FROM Employee
WHERE EmpStatus = 'On Leave';
