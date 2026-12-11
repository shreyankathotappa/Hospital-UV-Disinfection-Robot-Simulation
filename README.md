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

# Hospital UV Disinfection Robot Workflow Simulation
## 1. Introduction
This web based information system simulates a hospital UV disinfection robot workflow. It supports room management, disinfection requests, obstacle management, robot configurations, navigation, estimated UV coverage and disinfection planning. Application is an independent academic proof of concept using simulated data without physical robot integration, patient information or clinical validation.

## 2. Organisation Background and Justification
### 2.1 Organisation Background
Akara Robotics is a Dublin based healthcare robotics company that develops solutions, including UV disinfection robots for hospitals.

### 2.2 Reason for Selecting Organisation
I selected Akara Robotics because its work demonstrates how robotics and information systems can support hospital operations. Application combines data management with a simulation of hospital robot disinfection workflows.

### 2.3 Existing System and Workflow
Akara Robotics developed Violet, a UV disinfection robot for healthcare environments [1]. In December 2024, Trinity College Dublin reported deployment of two Akara decontamination robots at Friarage Hospital, supporting cleaning staff through autonomous navigation and digital workflow management [2]. Akara's technology combines autonomous UV disinfection robots with digital room monitoring and workflow management [3]. Proposed application simulates selected aspects of this workflow without reproducing Akara's proprietary software.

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
| FR07 | Obstacle Avoidance | Navigate around obstacles within room |
| FR08 | UV Coverage Simulation | Estimate UV coverage within room using a simplified simulation |
| FR09 | Results Dashboard | Display robot status, remaining battery and estimated UV coverage |
| FR10 | Simulation History | Save and view previous simulation results |
| FR11 | Input Validation | Validate user inputs and display appropriate error messages |
| FR12 | Disinfection Planning | Check proposed dates using an external public holiday API and provide staffing advisories |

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
Application implements functional requirements listed in Section 3.1 using simulated data. Physical robot control, automatic charging, staff authentication and clinical safety validation are outside project scope.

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
Backend uses Node.js, Express.js and SQL Server with mssql package, a dedicated database login and protected environment variables. msnodesqlv8 driver was replaced with Tedious due to Windows Application Control restrictions. All six regression tests passed after migration.

### 4.2 CRUD Implementation
| Module | JavaScript File | API Endpoint | Operations |
|---|---|---|---|
| Hospital Rooms | rooms.js | /api/rooms | CRUD |
| Disinfection Requests | requests.js | /api/requests | CRUD |
| Room Obstacles | obstacles.js | /api/obstacles | CRUD |
| Robot Configurations | robots.js | /api/robots | CRUD |

Each CRUD module is implemented in separate JavaScript file, with API routes defined in 'index.js'. This improves code organisation, maintainability and unit testing. All modules use GET, POST, PUT and DELETE, with record IDs required for PUT and DELETE. Common features include parameterised queries, input validation and error handling.

| Module | Specific Validations |
|---|---|
| Rooms | Dimensions (1–50), obstacle boundaries and foreign key protection |
| Requests | Room existence, valid status and simulation history protection |
| Obstacles | Valid coordinates, room boundaries and duplicate positions |
| Robots | Battery level (0–100), Boolean fault status and foreign key protection |

### 4.3 Robot Simulation
Simulation uses Depth First Search (DFS) for navigation and obstacle avoidance
- Minimum starting battery: 20%, with no active fault
- Battery consumption: 1% every five movements
- Estimated UV coverage: percentage of free cells visited
- SQL transactions maintain consistent results, request status and battery updates
- Completed requests cannot be simulated again
| Method | Endpoint | Operation |
|---|---|---|
| POST | /api/simulation | Run and save simulation |
| GET | /api/results | Retrieve history |

### 4.4 Frontend Development
| File | Responsibility |
|---|---|
| public/index.html | User interface |
| public/script.js | API calls and DOM updates |
| public/style.css | Styling and grid visualisation |
Express serves frontend using static middleware

### 4.5 External API Integration
Nager.Date provides Irish public holiday data through 'holiday.js'. Application checks proposed disinfection dates and provides staffing advisories
Endpoint: GET /api/holidays/:date
Integration includes date validation, five second timeout and service failure handling

### 4.6 Testing
| Test Category | Tests | Result |
|---|---:|---|
| Hospital Rooms API | 11 | Pass |
| Disinfection Requests API | 14 | Pass |
| Room Obstacles API | 14 | Pass |
| Robot Configurations API | 14 | Pass |
| Robot Simulation API | 7 | Pass |
| Frontend Integration | 9 | Pass |
| Driver Migration Regression | 6 | Pass |
| CRUD Refactoring Regression | 16 | Pass |
| External API and Frontend | 8 | Pass |
| External API Regression | 1 | Pass |
| **Total Manual Checks** | **100** | **Pass** |

Manual testing was performed across different development stages and covered CRUD operations,invalid inputs, database constraints, robot readiness, simulation results, frontend updates and external service failures.

| Automated Test File | Tests | Result |
|---|---:|---|
| rooms.test.js | 6 | Pass |
| requests.test.js | 6 | Pass |
| obstacles.test.js | 6 | Pass |
| robots.test.js | 6 | Pass |
| simulation.test.js | 9 | Pass |
| holiday.test.js | 5 | Pass |
| **Total Automated Tests** | **38** | **Pass** |

Automated unit tests were implemented using Node.js built in test runner and assertions. Mock database and external API responses were used to test CRUD functions, validation, robot simulation logic and holiday planning. All 38 automated tests passed in final test run using 'npm test'. Total of 138 manual checks and automated tests were completed. Additional GET requests and initial data retrieval checks were performed separately.

### 4.7 Implementation and Testing Results
Implementation and testing results for database operations, CRUD functions, data validation, robot simulation, frontend integration, external API integration and automated unit testing are available in [Project Results](Project%20Results/) folder.

#### Simulation Results
| Metric | Ward A | Theatre 1 |
|---|---|---|
| Estimated UV coverage | 100% | 100% |
| Free cells visited | 62/62 | 98/98 |
| Movements | 67 | 111 |
| Starting battery | 100% | 87% |
| Remaining battery | 87% | 65% |
| Outcome | Completed | Completed |

## 5. System Architecture

Application uses a three tier architecture
```text
Frontend (HTML, CSS, JavaScript)
              ↕
        REST API (JSON)
              ↕
Backend (Node.js and Express.js) ↔ Nager.Date API
              ↕
    Microsoft SQL Server
```
Frontend uses Fetch API to communicate with backend and updates DOM without reloading page. Backend manages database operations and retrieves external public holiday data.

## 6. Database Design
Database uses Microsoft SQL Server with five related tables.
| Table | Primary Key | Foreign Keys |
|---|---|---|
| HospitalRooms | RoomID | - |
| DisinfectionRequests | RequestID | RoomID |
| RoomObstacles | ObstacleID | RoomID |
| RobotConfigurations | RobotID | - |
| SimulationResults | ResultID | RequestID, RobotID |

Data integrity is maintained through database constraints and transactions. Database structure and sample data are provided in 'Database.sql'.

## 7. Installation and Execution
### Prerequisites
- Node.js and npm
- Microsoft SQL Server Express
- SQL Server Management Studio (SSMS)
- Internet connection for public holiday API

### Setup
1. Clone GitHub repository
2. Execute 'Database.sql' in SSMS
3. Enable SQL Server Authentication and local TCP/IP on port 1433
4. Create a SQL login with read and write permissions for project database
5. Copy '.env.example' to '.env' and configure database credentials
6. Install dependencies:
   ```bash
   npm install
   ```
7. Start the application:
   ```bash
   npm start
   ```
8. Open http://localhost:3000 in a browser.

### Run Unit Tests
```bash
npm test
```
Database credentials are excluded from GitHub using '.gitignore'.

## 8. Limitations
- Simulated robot operations without physical robot integration
- UV coverage and battery consumption are simulated estimates, not real world measurements
- Clinical disinfection effectiveness is not validated
- DFS does not guarantee shortest route
- Staff login and access control are not implemented
- Holiday planning provides date based advisories only and requires internet connectivity
- Testing covered representative scenarios in a local development environment

## 9. Conclusion
Project demonstrates an API based information system for hospital robot disinfection workflows, including CRUD operations, robot simulation, results management and holiday based planning. Proof of concept was verified through manual API testing, frontend integration testing and automated unit testing.

## 10. References
### Organisation Research
1. [Health Innovation Hub Ireland - Violet](https://hih.ie/products/disinfection-robot/)
2. [Trinity College Dublin - Akara Robotics Hospital Deployment (2024)](https://www.tcd.ie/e3/news/akara-robotics-deploys-decontamination-robots-at-nhs-hospital/)
3. [Akara Robotics - Technology](https://www.akara.ai/technology)

### Technical Resources
- [Node.js](https://nodejs.org/)
- [Express.js](https://expressjs.com/)
- [Microsoft SQL Server](https://learn.microsoft.com/en-us/sql/)
- [Node MSSQL](https://www.npmjs.com/package/mssql)
- [Dotenv](https://www.npmjs.com/package/dotenv)
- [GitHub](https://github.com/)
- [Nager.Date API](https://nagerholidays.com/)
- [ChatGPT - OpenAI](https://chatgpt.com/)

## 11. Attribution Summary
AI assistance and external resources used in this project are acknowledged in [ATTRIBUTIONS.md](ATTRIBUTIONS.md).