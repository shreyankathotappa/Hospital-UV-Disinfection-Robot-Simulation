# Assignment Cover Sheet
**Student Name:** Shreyanka Thotappa Shetty  
**Student Number:** 20105735  
**Programme:** MSc in Information Systems with Computing 
**Lecturer Name:** Paul Laird  
**Module/Subject Title:** B9IS123 PROGRAMMING FOR INFORMATION SYSTEMS (B9IS123_2627_TMD1S)  
**Assignment Title:** Hospital UV Disinfection Robot Workflow Simulation  
**Submission Date:** 13 December 2026  

### Declaration
By submitting this assignment, I am confirming that:
- This assignment is all my own work;
- Any sources used have been referenced;
- I have followed the Generative AI instructions/ scale set out in the Assignment Brief;
- I have read the College rules regarding academic integrity in the QAH Part B Section 3, and the Generative AI Guidelines, and understand that penalties will be applied accordingly if work is found not to be my/our own.
- I understand that all work submitted may be code-matched report to show any similarities with other work.
---
# Hospital UV Disinfection Robot Workflow Simulation
## 1. Introduction
This project aims to develop a web-based information system that simulates workflow of hospital UV disinfection robot. Application will allow hospital staff to manage hospital rooms, disinfection requests, room obstacles and robot configurations. System will also simulate robot battery checks, navigation, obstacle avoidance and estimated UV coverage.
This project is an independent academic proof of concept. It uses simulated data and does not involve a physical robot, real patient information or clinical validation of disinfection.

## 2. Organisation Background and Justification
### 2.1 Organisation Background
Akara Robotics is a Dublin based healthcare robotics company that develops robotic solutions, including UV disinfection robots for healthcare environments.

### 2.2 Reason for Selecting Organisation
I selected this organisation because its work demonstrates how robotics and information systems can support hospital operations. Proposed application is inspired by hospital disinfection workflow. It combines data management with a software simulation of robot operations. Application is an independent academic project and is not an official product of Akara Robotics.

## 3. System Requirements
### 3.1 Functional Requirements
| ID | Requirement | Description |
|---|---|---|
| FR01 | Hospital Room Management | Create, view, update and delete hospital room details |
| FR02 | Disinfection Request Management | Create, view, update and delete disinfection requests |
| FR03 | Obstacle Management | Add, view, reposition and remove obstacles within a room |
| FR04 | Robot Configuration | Create, view, update and delete simulated robot configurations |
| FR05 | Robot Readiness Check | Check battery level and fault conditions before starting simulation |
| FR06 | Robot Navigation | Simulate robot movement within a two dimensional room layout |
| FR07 | Obstacle Avoidance | Calculate an alternative route when an obstacle blocks robot's path |
| FR08 | UV Coverage Simulation | Estimate UV coverage within room using a simplified simulation |
| FR09 | Results Dashboard | Display robot status, remaining battery and estimated UV coverage |
| FR10 | Simulation History | Save and view previous simulation results |
| FR11 | Input Validation | Validate user inputs and display appropriate error messages |

### 3.2 Non Functional Requirements
| ID | Requirement | Description |
|---|---|---|
| NFR01 | Usability | Application should provide a simple and user friendly interface |
| NFR02 | Performance | Application should respond to user actions without unnecessary delays |
| NFR03 | Security | Database credentials should be protected and SQL queries should use parameters to prevent SQL injection |
| NFR04 | Reliability | System should handle invalid inputs and errors without crashing |
| NFR05 | Maintainability | Code should be simple, organised and easy to understand and modify |
| NFR06 | Compatibility | Application should work on modern web browsers |
| NFR07 | Data Integrity | Database should maintain valid and consistent records |
| NFR08 | Privacy | Application should use simulated data without real patient information |

### 3.3 System Requirements
A complete hospital robot disinfection system would include:
- Hospital room and disinfection request management
- Staff accounts and access control
- Physical robot monitoring and control
- Battery monitoring and automatic charging
- Room mapping and obstacle detection
- UV disinfection monitoring and safety checks
- Disinfection history and reporting
- Robot maintenance and fault alerts

### 3.4 Proof of Concept Scope
Proposed application will focus on:
- CRUD operations for rooms, requests, obstacles and robot configurations
- Simulated battery and fault checks
- Robot navigation and obstacle avoidance
- Estimated UV coverage
- Simulation results and history
Physical robot control, automatic charging, staff authentication and clinical safety validation are outside the scope of this project.

### 3.5 Data Requirements
| Data | Details | Operations |
|---|---|---|
| Hospital Rooms | Room name, type, width and length | CRUD |
| Disinfection Requests | Room, request date and status | CRUD |
| Room Obstacles | Room, obstacle name and position | CRUD |
| Robot Configurations | Robot name, battery level and fault status | CRUD |
| Simulation Results | Request, robot, remaining battery, estimated UV coverage and outcome | Create, Read |

## 4. System Implementation
### 4.1 Backend Development
Backend uses Node.js, Express.js and Microsoft SQL Server. Database connectivity is established using Tedious driver through mssql package, SQL Server Authentication and a dedicated application login with limited database permissions. TCP/IP is configured locally using 127.0.0.1 and port 1433. Environment variables are stored in a local .env file, which is excluded from GitHub. Original msnodesqlv8 driver was replaced because Windows Application Control blocked its unsigned native component. Database connectivity and all six planned regression tests passed after switching to new driver without disabling Windows security.

### 4.2 Hospital Rooms Management
| Method | API Endpoint | Operation |
|---|---|---|
| GET | /api/rooms | Retrieve rooms |
| POST | /api/rooms | Create a room |
| PUT | /api/rooms/:id | Update a room |
| DELETE | /api/rooms/:id | Delete a room |
Module includes:
- Parameterised SQL queries
- Room name and type validation
- Room dimensions between 1 and 50 grid cells
- Room ID validation
- Obstacle boundary validation during room resizing
- Foreign key protection during room deletion
- Appropriate HTTP status codes and error messages
All 11 planned manual API test cases were successfully executed using Postman, including positive and negative tests.

### 4.3 Disinfection Requests Management
| Method | API Endpoint | Operation |
|---|---|---|
| GET | /api/requests | Retrieve requests |
| POST | /api/requests | Create a request |
| PUT | /api/requests/:id | Update a request |
| DELETE | /api/requests/:id | Delete a request |
Module includes:
- Parameterised SQL queries
- Automatic request date and initial Pending status
- Room ID and request ID validation
- Request status validation
- Retrieval of room names using an SQL INNER JOIN
- Foreign key protection
- Protection of requests with saved simulation results
- Appropriate HTTP status codes and error messages
All 14 planned manual API test cases were successfully executed using Postman, including 4 positive and 10 negative tests. Additional GET requests confirmed that updated records were saved and deleted records were removed successfully.

### 4.4 Room Obstacles Management
| Method | API Endpoint | Description |
|---|---|---|
| GET | /api/obstacles | Retrieve all obstacles |
| POST | /api/obstacles | Create an obstacle |
| PUT | /api/obstacles/:id | Update an obstacle |
| DELETE | /api/obstacles/:id | Delete an obstacle |
Module includes:
- Parameterised SQL queries
- Room and obstacle ID validation
- Obstacle name and coordinate validation
- Room boundary validation
- Duplicate obstacle position prevention
- Room existence validation
- INNER JOIN to display hospital room names
- Appropriate HTTP status codes and error messages
14 manual API tests were conducted using Postman, including 4 positive and 10 negative tests. All tests passed. Two additional GET requests verified update and deletion operations.

### 4.5 Robot Configurations Management
| Method | API Endpoint | Description |
|---|---|---|
| GET | /api/robots | Retrieve all robots |
| POST | /api/robots | Create a robot |
| PUT | /api/robots/:id | Update a robot |
| DELETE | /api/robots/:id | Delete a robot |
Module includes:
- Parameterised SQL queries
- Robot name and ID validation
- Battery level validation between 0 and 100
- Boolean fault status validation
- Foreign key protection for robots with simulation results
- Appropriate HTTP status codes and error messages
14 manual API tests were conducted using Postman, including 4 positive and 10 negative tests. All 14 tests passed. Two additional GET requests successfully verified update and deletion operations.

### 4.6 Robot Simulation and Results Management
Simulation uses DepthFirst Search (DFS) to navigate a room, avoid obstacles and estimate UV coverage.
| Method | API Endpoint | Description |
|---|---|---|
| POST | /api/simulation | Run and save simulation |
| GET | /api/results | Retrieve simulation history |
Module includes:
- Battery and fault status checks
- Grid based navigation and obstacle avoidance
- Estimated UV coverage calculation
- Automatic request status and battery updates
- Simulation history storage
- SQL transaction for related database updates
- Prevention of repeated simulation of completed requests
Seven manual API tests were conducted using Postman. All seven tests passed.
Ward simulation achieved:
- Estimated UV coverage: 100%
- Remaining battery: 87%
- Free cells visited: 62 out of 62
- Robot movements: 67
- Outcome: Completed
Limitations:
Minimum starting battery is 20% and battery consumption is 1% every five movements. These are
simplified prototype assumptions. Coverage represents visited free cells rather than actual clinical UV disinfection effectiveness. DFS does not guarantee shortest route. Testing covered representative scenarios, not all possible edge cases.