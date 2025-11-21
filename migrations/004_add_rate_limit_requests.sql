-- Migration: 004_add_rate_limit_requests
-- Version: 4.0.0
-- Description: Add rateLimitRequests config property to configure rate limit for Solana RPC queue
-- Created: 2025-01-15

-- Add rateLimitRequests to the enum
DO $$ BEGIN
  ALTER TYPE config_property_name ADD VALUE IF NOT EXISTS 'rateLimitRequests';
EXCEPTION
  WHEN duplicate_object THEN null;
END $$;

-- Insert default value (30 requests per 10 seconds)
INSERT INTO config_properties (property_name, property_value, is_default, updated_by)
VALUES
  ('rateLimitRequests', '30', true, 'system')
ON CONFLICT (property_name) DO NOTHING;

