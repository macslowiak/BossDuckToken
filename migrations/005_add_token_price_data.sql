-- Migration: 005_add_token_price_data
-- Version: 5.0.0
-- Description: Add token_price_data table to store DexScreener price data and metadata
-- Created: 2025-01-15

-- Token price data table - stores price information from DexScreener API
CREATE TABLE IF NOT EXISTS token_price_data (
  token_address TEXT PRIMARY KEY NOT NULL,
  chain_id TEXT NOT NULL DEFAULT 'solana',
  
  -- Price data
  price_usd TEXT,
  price_native TEXT,
  
  -- Price changes
  price_change_h24 NUMERIC,
  price_change_h6 NUMERIC,
  price_change_h1 NUMERIC,
  price_change_m5 NUMERIC,
  
  -- Volume data
  volume_h24 NUMERIC,
  volume_h6 NUMERIC,
  volume_h1 NUMERIC,
  volume_m5 NUMERIC,
  
  -- Liquidity data
  liquidity_usd NUMERIC,
  liquidity_base NUMERIC,
  liquidity_quote NUMERIC,
  
  -- Market data
  fdv NUMERIC,
  market_cap NUMERIC,
  
  -- Token information
  base_token_address TEXT,
  base_token_name TEXT,
  base_token_symbol TEXT,
  quote_token_address TEXT,
  quote_token_name TEXT,
  quote_token_symbol TEXT,
  
  -- Pair information
  pair_address TEXT,
  dex_id TEXT,
  pair_url TEXT,
  pair_created_at BIGINT,
  
  -- Transaction data
  txns_buys_h24 INTEGER,
  txns_sells_h24 INTEGER,
  txns_buys_h6 INTEGER,
  txns_sells_h6 INTEGER,
  txns_buys_h1 INTEGER,
  txns_sells_h1 INTEGER,
  txns_buys_m5 INTEGER,
  txns_sells_m5 INTEGER,
  
  -- Additional metadata (stored as JSONB for flexibility)
  metadata JSONB DEFAULT '{}',
  
  -- Timestamps
  last_updated TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

-- Create index on last_updated for querying recent updates
CREATE INDEX IF NOT EXISTS idx_token_price_data_updated ON token_price_data(last_updated DESC);

