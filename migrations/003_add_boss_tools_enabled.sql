-- Migration: 003_add_boss_tools_enabled
-- Version: 3.0.0
-- Description: Add bossToolsEnabled config property to enable/disable Boss Tools feature
-- Created: 2025-01-12

-- Add bossToolsEnabled to the enum
DO $$ BEGIN
  ALTER TYPE config_property_name ADD VALUE IF NOT EXISTS 'bossToolsEnabled';
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Insert default value (disabled by default)
INSERT INTO config_properties (property_name, property_value, is_default, updated_by)
VALUES
  ('bossToolsEnabled', 'false', true, 'system')
ON CONFLICT (property_name) DO NOTHING;

