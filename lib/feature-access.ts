/**
 * Feature Access Configuration
 * Define which features require user login to access
 */

export enum Feature {
  // Pages
  HOME = 'home',
  ABOUT = 'about',
  TOKENOMICS = 'tokenomics',
  COMMUNITY = 'community',
  STAKING = 'staking',
  VOTING = 'voting',
  BOSS_TOOLS = 'bossTools',
  ADMIN = 'admin',
  
  // Features
  VIEW_BALANCE = 'viewBalance',
  VIEW_TRANSACTIONS = 'viewTransactions',
  STAKE_TOKENS = 'stakeTokens',
  VOTE = 'vote',
  USE_BOSS_TOOLS = 'useBossTools',
  BURN_TOKENS = 'burnTokens',
}

/**
 * Configuration: Which features require login
 * Set to true if the feature requires user to be logged in
 */
export const FEATURE_LOGIN_REQUIRED: Record<Feature, boolean> = {
  // Pages - most are public
  [Feature.HOME]: false,
  [Feature.ABOUT]: false,
  [Feature.TOKENOMICS]: false,
  [Feature.COMMUNITY]: false,
  [Feature.STAKING]: true, // Requires login
  [Feature.VOTING]: true, // Requires login
  [Feature.BOSS_TOOLS]: false, // Already has its own enable/disable logic
  [Feature.ADMIN]: false, // Already has admin check
  
  // Features - most require login
  [Feature.VIEW_BALANCE]: true,
  [Feature.VIEW_TRANSACTIONS]: true,
  [Feature.STAKE_TOKENS]: true,
  [Feature.VOTE]: true,
  [Feature.USE_BOSS_TOOLS]: false, // Already has its own enable/disable logic
  [Feature.BURN_TOKENS]: true, // Requires login to burn tokens
};

/**
 * Check if a feature requires login
 */
export function requiresLogin(feature: Feature): boolean {
  return FEATURE_LOGIN_REQUIRED[feature] === true;
}

/**
 * Get user-friendly feature names
 */
export const FEATURE_NAMES: Record<Feature, string> = {
  [Feature.HOME]: 'Home',
  [Feature.ABOUT]: 'About',
  [Feature.TOKENOMICS]: 'Tokenomics',
  [Feature.COMMUNITY]: 'Community',
  [Feature.STAKING]: 'Staking',
  [Feature.VOTING]: 'Voting',
  [Feature.BOSS_TOOLS]: 'Boss Tools',
  [Feature.ADMIN]: 'Admin Panel',
  [Feature.VIEW_BALANCE]: 'View Balance',
  [Feature.VIEW_TRANSACTIONS]: 'View Transactions',
  [Feature.STAKE_TOKENS]: 'Stake Tokens',
  [Feature.VOTE]: 'Vote',
  [Feature.USE_BOSS_TOOLS]: 'Use Boss Tools',
  [Feature.BURN_TOKENS]: 'Burn Tokens',
};

