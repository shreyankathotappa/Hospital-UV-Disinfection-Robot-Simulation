-- Create Database HospitalUVDisinfection
CREATE DATABASE HospitalUVDisinfection;
GO
USE HospitalUVDisinfection;
GO

-- Create HospitalRooms table
CREATE TABLE HospitalRooms (
    RoomID INT PRIMARY KEY IDENTITY(1,1),
    RoomName VARCHAR(100) NOT NULL,
    RoomType VARCHAR(50) NOT NULL,
    Width INT NOT NULL CHECK (Width > 0),
    Length INT NOT NULL CHECK (Length > 0)
);
GO

-- Create DisinfectionRequests table
CREATE TABLE DisinfectionRequests (
    RequestID INT PRIMARY KEY IDENTITY(1,1),
    RoomID INT NOT NULL,
    RequestDate DATETIME NOT NULL DEFAULT GETDATE(),
    Status VARCHAR(20) NOT NULL DEFAULT 'Pending',
    FOREIGN KEY (RoomID) REFERENCES HospitalRooms(RoomID),
    CHECK (Status IN ('Pending', 'In Progress', 'Completed', 'Failed'))
);
GO

-- Create RoomObstacles table
CREATE TABLE RoomObstacles (
    ObstacleID INT PRIMARY KEY IDENTITY(1,1),
    RoomID INT NOT NULL,
    ObstacleName VARCHAR(100) NOT NULL,
    PositionX INT NOT NULL CHECK (PositionX >= 0),
    PositionY INT NOT NULL CHECK (PositionY >= 0),
    FOREIGN KEY (RoomID) REFERENCES HospitalRooms(RoomID),
    UNIQUE (RoomID, PositionX, PositionY)
);
GO

-- Create RobotConfigurations table
CREATE TABLE RobotConfigurations (
    RobotID INT PRIMARY KEY IDENTITY(1,1),
    RobotName VARCHAR(100) NOT NULL,
    BatteryLevel INT NOT NULL CHECK (BatteryLevel BETWEEN 0 AND 100),
    FaultStatus BIT NOT NULL DEFAULT 0
);
GO

-- Create SimulationResults table
CREATE TABLE SimulationResults (
    ResultID INT PRIMARY KEY IDENTITY(1,1),
    RequestID INT NOT NULL,
    RobotID INT NOT NULL,
    RemainingBattery INT NOT NULL CHECK (RemainingBattery BETWEEN 0 AND 100),
    UVCoverage DECIMAL(5,2) NOT NULL CHECK (UVCoverage BETWEEN 0 AND 100),
    Outcome VARCHAR(20) NOT NULL CHECK (Outcome IN ('Completed', 'Failed')),
    SimulationDate DATETIME NOT NULL DEFAULT GETDATE(),
    FOREIGN KEY (RequestID) REFERENCES DisinfectionRequests(RequestID),
    FOREIGN KEY (RobotID) REFERENCES RobotConfigurations(RobotID)
);
GO

-- Insert hospital rooms
INSERT INTO HospitalRooms (RoomName, RoomType, Width, Length)
VALUES
('Ward A', 'General Ward', 8, 8),
('Theatre 1', 'Operating Theatre', 10, 10),
('Isolation Room 1', 'Isolation Room', 6, 6);
GO

-- Insert disinfection requests
INSERT INTO DisinfectionRequests (RoomID, Status)
VALUES
(1, 'Pending'),
(2, 'Pending'),
(3, 'Completed');
GO

-- Insert room obstacles
INSERT INTO RoomObstacles (RoomID, ObstacleName, PositionX, PositionY)
VALUES
(1, 'Hospital Bed', 2, 2),
(1, 'Medical Trolley', 4, 4),
(2, 'Operating Table', 3, 3),
(2, 'Equipment Stand', 5, 5),
(3, 'Hospital Bed', 2, 3);
GO

-- Insert robot configurations
INSERT INTO RobotConfigurations (RobotName, BatteryLevel, FaultStatus)
VALUES
('Robot 1', 100, 0),
('Robot 2', 15, 0),
('Robot 3', 80, 1);
GO

-- Insert sample simulation result
INSERT INTO SimulationResults
(RequestID, RobotID, RemainingBattery, UVCoverage, Outcome)
VALUES
(3, 1, 75, 95.00, 'Completed');
GO