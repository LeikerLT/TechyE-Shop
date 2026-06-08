# Adds tracking number and URL to Orders table for shipment tracking
USE `cripstore`;
ALTER TABLE Orders
ADD COLUMN TrackingNumber VARCHAR(100) DEFAULT NULL,
ADD COLUMN TrackingUrl VARCHAR(255) DEFAULT NULL;