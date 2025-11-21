/**
 * Configuration property names enum
 * All configurable properties must be defined here
 * Note: tokenName and tokenSymbol are fetched from blockchain, not stored in DB
 */
export enum ConfigProperty {
  X_URL = 'xUrl',
  TELEGRAM_URL = 'telegramUrl',
  TOKEN_ADDRESS = 'tokenAddress',
  BOSS_TOOLS_ENABLED = 'bossToolsEnabled',
  RATE_LIMIT_REQUESTS = 'rateLimitRequests',
  PRICE_UPDATE_INTERVAL = 'priceUpdateInterval',
  MIN_TOKENS_TO_SHARE = 'minTokensToShare',
  BURN_ENABLED = 'burnEnabled',
  MIN_TOKENS_TO_BURN = 'minTokensToBurn',
}

/**
 * Default values for each config property
 */
export const DEFAULT_CONFIG_VALUES: Record<ConfigProperty, string> = {
  [ConfigProperty.X_URL]: 'https://x.com/bossduck',
  [ConfigProperty.TELEGRAM_URL]: 'https://t.me/bossduck',
  [ConfigProperty.TOKEN_ADDRESS]: '',
  [ConfigProperty.BOSS_TOOLS_ENABLED]: 'false',
  [ConfigProperty.RATE_LIMIT_REQUESTS]: '30',
  [ConfigProperty.PRICE_UPDATE_INTERVAL]: '30000',
  [ConfigProperty.MIN_TOKENS_TO_SHARE]: '100000',
  [ConfigProperty.BURN_ENABLED]: 'false',
  [ConfigProperty.MIN_TOKENS_TO_BURN]: '100000',
};

/**
 * Get all config property names as array
 */
export function getAllConfigProperties(): ConfigProperty[] {
  return Object.values(ConfigProperty);
}

