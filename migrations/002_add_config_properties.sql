-- Migration: 002_add_config_properties
-- Version: 2.0.0
-- Description: Add config_properties table with enum for all configurable properties
-- Created: 2025-01-12

-- Create enum for config property names
-- Note: tokenName and tokenSymbol are fetched from blockchain, not stored in DB
DO $$ BEGIN
  CREATE TYPE config_property_name AS ENUM (
    'xUrl',
    'telegramUrl',
    'tokenAddress'
  );
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Config properties table - stores all configurable values
CREATE TABLE IF NOT EXISTS config_properties (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  property_name config_property_name UNIQUE NOT NULL,
  property_value TEXT NOT NULL DEFAULT '',
  is_default BOOLEAN DEFAULT true,
  updated_by TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on property_name for faster lookups
CREATE INDEX IF NOT EXISTS idx_config_properties_name ON config_properties(property_name);

-- Insert default values for each property if they don't exist
-- Note: tokenName and tokenSymbol are fetched from blockchain using tokenAddress
-- IMPORTANT: ON CONFLICT DO NOTHING ensures we never override existing values on deployment
INSERT INTO config_properties (property_name, property_value, is_default, updated_by)
VALUES
  ('xUrl', 'https://x.com/bossduckmeme', true, 'system'),
  ('telegramUrl', 'https://t.me/bossduckcartel', true, 'system'),
  ('tokenAddress', '', true, 'system')
ON CONFLICT (property_name) DO NOTHING;

