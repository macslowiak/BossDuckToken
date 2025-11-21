import { query } from './db';

const ADMIN_WALLET = process.env.ADMIN_WALLET_ADDRESS || '';

/**
 * Check if a wallet address is an admin wallet
 * SECURITY: This function is critical - always returns false on error (fail-secure)
 */
export async function isAdminWallet(walletAddress: string): Promise<boolean> {
  if (!walletAddress) {
    return false;
  }
  
  // Normalize wallet address to lowercase for comparison
  const normalizedAddress = walletAddress.toLowerCase().trim();
  
  // Validate format (basic check)
  if (normalizedAddress.length < 32 || normalizedAddress.length > 44) {
    return false;
  }
  
  // Check against environment variable first
  const adminWalletNormalized = ADMIN_WALLET ? ADMIN_WALLET.toLowerCase().trim() : '';
  if (adminWalletNormalized && normalizedAddress === adminWalletNormalized) {
    return true;
  }
  
  // Check against database
  try {
    const result = await query(
      'SELECT wallet_address FROM admin_wallets WHERE LOWER(TRIM(wallet_address)) = $1',
      [normalizedAddress]
    );
    
    return result.rows.length > 0;
  } catch (error) {
    // SECURITY: Fail-secure - return false on any error
    console.error('[SECURITY] Error checking admin wallet:', error);
    return false;
  }
}

export async function getAdminConfig() {
  try {
    const result = await query(
      'SELECT * FROM admin_config ORDER BY created_at DESC LIMIT 1'
    );
    
    if (result.rows.length === 0) {
      return null;
    }
    
    return result.rows[0];
  } catch (error) {
    console.error('Error fetching admin config:', error);
    return null;
  }
}

export async function getTokenMintAddress(): Promise<string> {
  try {
    const allConfig = await getAllConfigValues();
    if (allConfig.tokenAddress) {
      return allConfig.tokenAddress;
    }
  } catch (error) {
    console.error('Error fetching token address:', error);
  }
  // Fallback to env var for backward compatibility
  return process.env.NEXT_PUBLIC_TOKEN_MINT_ADDRESS || '';
}

export async function updateAdminConfig(config: Record<string, any>, walletAddress: string) {
  if (!(await isAdminWallet(walletAddress))) {
    throw new Error('Unauthorized: Not an admin wallet');
  }
  
  try {
    const result = await query(
      `INSERT INTO admin_config (config_data, updated_by, updated_at)
       VALUES ($1, $2, NOW())
       RETURNING *`,
      [JSON.stringify(config), walletAddress]
    );
    
    return result.rows[0];
  } catch (error: any) {
    throw new Error(`Failed to update config: ${error.message}`);
  }
}

/**
 * Get all config values (public - for frontend)
 * Returns all properties as a key-value object
 */
export async function getAllConfigValues(): Promise<Record<string, string>> {
  try {
    const result = await query(
      'SELECT property_name, property_value FROM config_properties ORDER BY property_name'
    );
    
    const config: Record<string, string> = {};
    for (const row of result.rows) {
      config[row.property_name] = row.property_value;
    }
    
    return config;
  } catch (error) {
    console.error('Error fetching config values:', error);
    // Return empty object on error
    return {};
  }
}

/**
 * Update a single config property (admin only)
 */
export async function updateConfigProperty(
  propertyName: string,
  propertyValue: string,
  walletAddress: string
) {
  if (!(await isAdminWallet(walletAddress))) {
    throw new Error('Unauthorized: Not an admin wallet');
  }
  
  try {
    const result = await query(
      `UPDATE config_properties 
       SET property_value = $1, updated_by = $2, updated_at = NOW(), is_default = false
       WHERE property_name = $3
       RETURNING *`,
      [propertyValue, walletAddress, propertyName]
    );
    
    if (result.rows.length === 0) {
      // If property doesn't exist, create it
      const insertResult = await query(
        `INSERT INTO config_properties (property_name, property_value, updated_by, is_default)
         VALUES ($1, $2, $3, false)
         RETURNING *`,
        [propertyName, propertyValue, walletAddress]
      );
      return insertResult.rows[0];
    }
    
    return result.rows[0];
  } catch (error: any) {
    throw new Error(`Failed to update config property: ${error.message}`);
  }
}

/**
 * Update multiple config properties at once (admin only)
 * SECURITY: This function verifies admin status server-side before any updates.
 * The walletAddress must be validated and checked against admin_wallets table or ADMIN_WALLET_ADDRESS env var.
 */
export async function updateConfigProperties(
  properties: Record<string, string>,
  walletAddress: string
) {
  // SECURITY: Server-side admin verification - cannot be bypassed
  if (!(await isAdminWallet(walletAddress))) {
    throw new Error('Unauthorized: Not an admin wallet');
  }
  
  try {
    const updates = [];
    for (const [propertyName, propertyValue] of Object.entries(properties)) {
      const result = await query(
        `UPDATE config_properties 
         SET property_value = $1, updated_by = $2, updated_at = NOW(), is_default = false
         WHERE property_name = $3
         RETURNING *`,
        [propertyValue, walletAddress, propertyName]
      );
      
      if (result.rows.length === 0) {
        // If property doesn't exist, create it
        await query(
          `INSERT INTO config_properties (property_name, property_value, updated_by, is_default)
           VALUES ($1, $2, $3, false)
           ON CONFLICT (property_name) DO UPDATE
           SET property_value = EXCLUDED.property_value, updated_by = EXCLUDED.updated_by, updated_at = NOW(), is_default = false`,
          [propertyName, propertyValue, walletAddress]
        );
      }
    }
    
    return await getAllConfigValues();
  } catch (error: any) {
    throw new Error(`Failed to update config properties: ${error.message}`);
  }
}

