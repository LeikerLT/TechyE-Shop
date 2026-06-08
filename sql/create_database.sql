DROP DATABASE IF EXISTS `cripstore`;
CREATE DATABASE IF NOT EXISTS `cripstore` DEFAULT CHARACTER SET utf8mb4 COLLATE utf8mb4_general_ci;
USE `cripstore`;

CREATE TABLE `ProductCategories` (
  `Id` INT NOT NULL AUTO_INCREMENT,
  `Name` VARCHAR(255) NOT NULL UNIQUE,
  PRIMARY KEY (`Id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `Users` (
  `Id` INT NOT NULL AUTO_INCREMENT,
  `Name` VARCHAR(255) NOT NULL,
  `Email` VARCHAR(255) NOT NULL UNIQUE,
  `Password` VARCHAR(255) NOT NULL,
  `CreationDate` VARCHAR(255) NOT NULL,
  `UserRole` VARCHAR(50) NOT NULL DEFAULT 'User',
  PRIMARY KEY (`Id`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `Products` (
  `Id` INT NOT NULL AUTO_INCREMENT,
  `Name` VARCHAR(255) NOT NULL,
  `Description` TEXT,
  `Price` INT NOT NULL,
  `ImageUrl` VARCHAR(255) NOT NULL,
  `CategoryId` INT,
  PRIMARY KEY (`Id`),
  KEY `idx_products_category` (`CategoryId`),
  CONSTRAINT `fk_products_category` FOREIGN KEY (`CategoryId`) REFERENCES `ProductCategories`(`Id`) ON DELETE SET NULL ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `Orders` (
  `Id` INT NOT NULL AUTO_INCREMENT,
  `UserId` INT NOT NULL,
  `OrderStatus` VARCHAR(50) NOT NULL DEFAULT 'Pending',
  `StripeSessionId` VARCHAR(255),
  `TotalAmount` INT NOT NULL,
  `Timestamp` VARCHAR(255),
  PRIMARY KEY (`Id`),
  KEY `idx_orders_user` (`UserId`),
  CONSTRAINT `fk_orders_user` FOREIGN KEY (`UserId`) REFERENCES `Users`(`Id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;

CREATE TABLE `OrderItems` (
  `Id` INT NOT NULL AUTO_INCREMENT,
  `OrderId` INT NOT NULL,
  `ProductId` INT NOT NULL,
  `Price` INT NOT NULL,
  `Quantity` INT NOT NULL,
  PRIMARY KEY (`Id`),
  KEY `idx_orderitems_order` (`OrderId`),
  KEY `idx_orderitems_product` (`ProductId`),
  CONSTRAINT `fk_orderitems_order` FOREIGN KEY (`OrderId`) REFERENCES `Orders`(`Id`) ON DELETE CASCADE ON UPDATE CASCADE,
  CONSTRAINT `fk_orderitems_product` FOREIGN KEY (`ProductId`) REFERENCES `Products`(`Id`) ON DELETE CASCADE ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_general_ci;
