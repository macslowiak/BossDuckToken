-- Migration: 001_initial_schema
-- Version: 1.0.0
-- Description: Initial database schema with admin_wallets and admin_config tables
-- Created: 2025-01-01

-- Enable UUID extension
CREATE EXTENSION IF NOT EXISTS "uuid-ossp";

-- Admin wallets table
CREATE TABLE IF NOT EXISTS admin_wallets (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  wallet_address TEXT UNIQUE NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Admin config table
CREATE TABLE IF NOT EXISTS admin_config (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  config_data JSONB NOT NULL DEFAULT '{}',
  updated_by TEXT NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on wallet_address for faster lookups
CREATE INDEX IF NOT EXISTS idx_admin_wallets_address ON admin_wallets(wallet_address);

-- Create index on updated_at for admin_config
CREATE INDEX IF NOT EXISTS idx_admin_config_updated_at ON admin_config(updated_at DESC);

