-- Migration: 010_add_burn_transactions
-- Version: 10.0.0
-- Description: Add burn_transactions table to store token burn history
-- Created: 2025-01-XX

-- Burn transactions table
CREATE TABLE IF NOT EXISTS burn_transactions (
  id UUID DEFAULT uuid_generate_v4() PRIMARY KEY,
  transaction_id TEXT UNIQUE NOT NULL,
  wallet_address TEXT NOT NULL,
  token_mint_address TEXT NOT NULL,
  amount NUMERIC(36, 18) NOT NULL,
  raw_amount TEXT NOT NULL,
  decimals INTEGER NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create indexes for faster lookups and filtering
CREATE INDEX IF NOT EXISTS idx_burn_transactions_wallet ON burn_transactions(wallet_address);
CREATE INDEX IF NOT EXISTS idx_burn_transactions_token ON burn_transactions(token_mint_address);
CREATE INDEX IF NOT EXISTS idx_burn_transactions_created_at ON burn_transactions(created_at DESC);
CREATE INDEX IF NOT EXISTS idx_burn_transactions_transaction_id ON burn_transactions(transaction_id);

-- Composite index for common queries (wallet + token)
CREATE INDEX IF NOT EXISTS idx_burn_transactions_wallet_token ON burn_transactions(wallet_address, token_mint_address);

