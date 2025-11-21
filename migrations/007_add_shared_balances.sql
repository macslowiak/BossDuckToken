-- Migration: 007_add_shared_balances
-- Version: 7.0.0
-- Description: Add shared_balances table to store user-shared token balances
-- Created: 2025-01-15

-- Shared balances table - stores balances shared by users
CREATE TABLE IF NOT EXISTS shared_balances (
  id UUID PRIMARY KEY DEFAULT gen_random_uuid(),
  
  -- Wallet and token information
  wallet_address TEXT NOT NULL,
  token_address TEXT NOT NULL,
  
  -- Balance data
  token_amount NUMERIC NOT NULL,
  usd_value_at_share NUMERIC NOT NULL,
  
  -- Timestamp
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for efficient querying
CREATE INDEX IF NOT EXISTS idx_shared_balances_wallet ON shared_balances(wallet_address);
CREATE INDEX IF NOT EXISTS idx_shared_balances_token ON shared_balances(token_address);
CREATE INDEX IF NOT EXISTS idx_shared_balances_created ON shared_balances(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_shared_balances_wallet_token ON shared_balances(wallet_address, token_address);

