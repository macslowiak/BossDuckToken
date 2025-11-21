-- Migration: 011_add_burn_config
-- Version: 11.0.0
-- Description: Add burnEnabled and minTokensToBurn config properties for Quack Burn feature
-- Created: 2025-01-XX

-- Add burnEnabled to config_property_name enum
ALTER TYPE config_property_name ADD VALUE IF NOT EXISTS 'burnEnabled';

-- Add minTokensToBurn to config_property_name enum
ALTER TYPE config_property_name ADD VALUE IF NOT EXISTS 'minTokensToBurn';

-- Insert default value for burnEnabled (false - disabled by default)
INSERT INTO config_properties (property_name, property_value)
VALUES ('burnEnabled', 'false')
ON CONFLICT (property_name) DO NOTHING;

-- Insert default value for minTokensToBurn (100,000 tokens - same as minTokensToShare)
INSERT INTO config_properties (property_name, property_value)
VALUES ('minTokensToBurn', '100000')
ON CONFLICT (property_name) DO NOTHING;

