-- Sample data for the Flux Importer guide "Import a SQL Server database into WordPress".
-- A made-up bike workshop's parts catalogue: 12 parts, one of them inactive. Run it in SQL Server
-- 2017 or later (sqlcmd, SQL Server Management Studio or Azure Data Studio) as an administrator.

CREATE DATABASE Catalogue;
GO

USE Catalogue;
GO

CREATE TABLE dbo.Parts (
	PartNo      varchar(20)   NOT NULL PRIMARY KEY,
	Name        nvarchar(120) NOT NULL,
	Description nvarchar(400) NULL,
	Category    nvarchar(60)  NOT NULL,
	Price       decimal(10,2) NOT NULL,
	InStock     int           NOT NULL,
	Active      bit           NOT NULL DEFAULT 1,
	ModifiedAt  datetime2(0)  NOT NULL DEFAULT SYSUTCDATETIME()
);
GO

INSERT INTO dbo.Parts (PartNo, Name, Description, Category, Price, InStock, Active) VALUES
	('DRV-1101', N'11-speed chain', N'116 links, with a reusable quick link.', N'Drivetrain', 32.50, 40, 1),
	('DRV-1102', N'11-34 cassette', N'Steel sprockets on an alloy carrier.', N'Drivetrain', 64.00, 12, 1),
	('DRV-1103', N'Chainring 40T', N'Narrow-wide teeth, 104 mm bolt circle.', N'Drivetrain', 38.90, 9, 1),
	('BRK-2201', N'Disc brake pads, resin', N'Quiet pads for everyday riding. One pair.', N'Brakes', 14.50, 75, 1),
	('BRK-2202', N'Disc rotor 160 mm', N'Six-bolt stainless rotor.', N'Brakes', 27.00, 30, 1),
	('BRK-2203', N'Brake cable set', N'Inner and outer cables for front and rear.', N'Brakes', 11.90, 52, 1),
	('WHL-3301', N'Inner tube 700x28c', N'Presta valve, 48 mm.', N'Wheels and tyres', 6.50, 120, 1),
	('WHL-3302', N'Road tyre 700x28c', N'Folding bead, puncture-resistant belt.', N'Wheels and tyres', 42.00, 24, 1),
	('WHL-3303', N'Tubeless sealant 500 ml', N'Enough for about six tyres.', N'Wheels and tyres', 19.80, 18, 1),
	('CKP-4401', N'Bar tape, black', N'Cork blend with end plugs.', N'Cockpit', 16.00, 33, 1),
	('CKP-4402', N'Stem 90 mm', N'Alloy, 31.8 mm clamp, -6 degrees.', N'Cockpit', 35.00, 7, 1),
	('CKP-4403', N'Lock-on grips', N'Discontinued: replaced by CKP-4404.', N'Cockpit', 18.00, 0, 0);
GO

-- A login that can only read the parts table, for Flux Relay. Choose your own password.
CREATE LOGIN flux_reader WITH PASSWORD = 'Choose-a-long-password-1';
GO

CREATE USER flux_reader FOR LOGIN flux_reader;
GRANT SELECT ON dbo.Parts TO flux_reader;
GO
