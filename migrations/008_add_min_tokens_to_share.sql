-- Migration: 008_add_min_tokens_to_share
-- Version: 8.0.0
-- Description: Add minTokensToShare config property to set minimum token requirement for sharing/viewing balances
-- Created: 2025-01-15

-- Add minTokensToShare to config_property_name enum
ALTER TYPE config_property_name ADD VALUE IF NOT EXISTS 'minTokensToShare';

-- Insert default value for minTokensToShare (100,000 tokens)
INSERT INTO config_properties (property_name, property_value)
VALUES ('minTokensToShare', '100000')
ON CONFLICT (property_name) DO NOTHING;

