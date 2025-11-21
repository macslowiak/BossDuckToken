-- Migration: 009_add_site_enabled
-- Version: 9.0.0
-- Description: Add siteEnabled config property to toggle between "coming soon" mode and full site
-- Created: 2025-11-16

-- Add siteEnabled to the enum
DO $$ BEGIN
  ALTER TYPE config_property_name ADD VALUE IF NOT EXISTS 'siteEnabled';
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Insert default value (disabled by default - coming soon mode)
INSERT INTO config_properties (property_name, property_value, is_default, updated_by)
VALUES
  ('siteEnabled', 'false', true, 'system')
ON CONFLICT (property_name) DO NOTHING;

