-- Sample data for the Flux Importer guides "Import a SQL Server database into EmDash" and "Import from
-- a private database or file server into EmDash on Cloudflare Workers". A made-up training company's
-- course catalogue: 12 courses, one of them withdrawn. Run it in SQL Server 2017 or later (sqlcmd,
-- SQL Server Management Studio or Azure Data Studio) as an administrator.

CREATE DATABASE Training;
GO

USE Training;
GO

CREATE TABLE dbo.Courses (
	Code       varchar(20)   NOT NULL PRIMARY KEY,
	Title      nvarchar(120) NOT NULL,
	Summary    nvarchar(400) NULL,
	Topic      nvarchar(60)  NOT NULL,
	Price      decimal(10,2) NOT NULL,
	StartsOn   date          NOT NULL,
	Seats      int           NOT NULL,
	Active     bit           NOT NULL DEFAULT 1,
	ModifiedAt datetime2(0)  NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

INSERT INTO dbo.Courses (Code, Title, Summary, Topic, Price, StartsOn, Seats, Active) VALUES
	('XL-101', N'Spreadsheets from scratch', N'Formulas, formatting and charts for new users.', N'Office', 180.00, '2027-02-01', 16, 1),
	('XL-201', N'Pivot tables in a day', N'Summarise and filter large tables without formulas.', N'Office', 220.00, '2027-02-15', 12, 1),
	('XL-301', N'Spreadsheet automation', N'Record, edit and share macros safely.', N'Office', 340.00, '2027-03-08', 10, 1),
	('PM-101', N'Project basics', N'Plans, milestones and risks for first-time project leads.', N'Management', 260.00, '2027-02-08', 20, 1),
	('PM-201', N'Agile in practice', N'Sprints, boards and reviews with a real backlog.', N'Management', 390.00, '2027-03-01', 14, 1),
	('PM-301', N'Leading remote teams', N'Meetings, writing and trust across time zones.', N'Management', 310.00, '2027-03-22', 12, 1),
	('DA-101', N'Data literacy', N'Reading charts and asking better questions of numbers.', N'Data', 150.00, '2027-02-03', 24, 1),
	('DA-201', N'SQL for analysts', N'SELECT, JOIN and GROUP BY on a sample sales database.', N'Data', 420.00, '2027-02-22', 12, 1),
	('DA-301', N'Dashboards that get used', N'Choosing measures, layouts and refresh schedules.', N'Data', 380.00, '2027-03-15', 12, 1),
	('WR-101', N'Clear business writing', N'Short sentences, plain words and a reader in mind.', N'Writing', 190.00, '2027-02-10', 18, 1),
	('WR-201', N'Writing for the web', N'Headings, links and pages people can scan.', N'Writing', 210.00, '2027-03-03', 16, 1),
	('WR-150', N'Report writing', N'Withdrawn: replaced by WR-101 and WR-201.', N'Writing', 170.00, '2027-01-20', 0, 0);
GO

-- A login that can only read the courses table. Choose your own password.
CREATE LOGIN flux_reader WITH PASSWORD = 'Choose-a-long-password-1';
GO

CREATE USER flux_reader FOR LOGIN flux_reader;
GRANT SELECT ON dbo.Courses TO flux_reader;
GO
