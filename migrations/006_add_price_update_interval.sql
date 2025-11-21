-- Migration: 006_add_price_update_interval
-- Version: 6.0.0
-- Description: Add priceUpdateInterval config property to configure DexScreener price update interval
-- Created: 2025-01-15

-- Add priceUpdateInterval to the enum
DO $$ BEGIN
  ALTER TYPE config_property_name ADD VALUE IF NOT EXISTS 'priceUpdateInterval';
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Insert default value (30000 milliseconds = 30 seconds)
INSERT INTO config_properties (property_name, property_value, is_default, updated_by)
VALUES
  ('priceUpdateInterval', '30000', true, 'system')
ON CONFLICT (property_name) DO NOTHING;

