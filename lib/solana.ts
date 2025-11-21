import { Connection, PublicKey } from '@solana/web3.js';

const network = process.env.NEXT_PUBLIC_SOLANA_NETWORK || 'devnet';
const RPC_ENDPOINT = network === 'mainnet-beta' 
  ? 'https://api.mainnet-beta.solana.com'
  : 'https://api.devnet.solana.com';

// Create connection with commitment level
// Reference: https://solana.com/developers/cookbook/development/connect-environment
// Note: This connection is only used server-side (in API routes and getTokenMetadata)
// Client-side functions use server-side API routes to avoid 403 errors
export const connection = new Connection(RPC_ENDPOINT, 'confirmed');

async function getTokenMintAddressFromAPI(): Promise<string> {
  // This function is kept for backward compatibility
  // It now only returns the env var fallback since the endpoint is removed
  // Components should use useConfig() hook instead
  return process.env.NEXT_PUBLIC_TOKEN_MINT_ADDRESS || '';
}


const BUSY_ERROR_MESSAGE = 'Server is very busy with requests. Please try refreshing later.';

/**
 * Get both SOL balance and token balance in a single request
 * This reduces HTTP overhead by combining two API calls into one
 */
export async function getBalances(walletAddress: string): Promise<{ solBalance: number; tokenBalance: number }> {
  try {
    const tokenMintAddress = await getTokenMintAddressFromAPI();
    
    // Create abort controller for timeout
    const controller = new AbortController();
    const timeoutId = setTimeout(() => controller.abort(), 10000); // 10 second timeout
    
    try {
      const response = await fetch('/api/solana/balances', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          walletAddress,
          tokenMintAddress: tokenMintAddress || undefined,
        }),
        signal: controller.signal,
      });

      clearTimeout(timeoutId);

      if (!response.ok) {
        const data = await response.json();
        
        // Check if it's a 503 (queue full) - use same message
        if (response.status === 503) {
          throw new Error(BUSY_ERROR_MESSAGE);
        }
        
        throw new Error(data.error || 'Failed to fetch balances');
      }

      const data = await response.json();
      return {
        solBalance: data.success ? data.solBalance : 0,
        tokenBalance: data.success ? data.tokenBalance : 0,
      };
    } catch (fetchError: any) {
      clearTimeout(timeoutId);
      
      // Check if it's a timeout or abort - use same message
      if (fetchError.name === 'AbortError' || fetchError.message?.includes('timeout')) {
        throw new Error(BUSY_ERROR_MESSAGE);
      }
      
      // If it's already our busy message, re-throw it
      if (fetchError.message === BUSY_ERROR_MESSAGE) {
        throw fetchError;
      }
      
      throw fetchError;
    }
  } catch (error: any) {
    console.error('getBalances error:', error);
    
    // Re-throw the error so caller can handle it
    throw error;
  }
}


/**
 * Fetch token metadata (name and symbol) from Solana blockchain
 * Uses Metaplex Token Metadata standard
 */
export async function getTokenMetadata(tokenAddress: string): Promise<{ name: string | null; symbol: string | null }> {
  try {
    // Validate token address
    if (!tokenAddress || typeof tokenAddress !== 'string' || tokenAddress.trim() === '') {
      return { name: null, symbol: null };
    }

    // Validate Solana public key format (basic check: 32-44 base58 characters)
    const solanaAddressRegex = /^[1-9A-HJ-NP-Za-km-z]{32,44}$/;
    if (!solanaAddressRegex.test(tokenAddress.trim())) {
      return { name: null, symbol: null };
    }

    let mintPublicKey: PublicKey;
    try {
      mintPublicKey = new PublicKey(tokenAddress.trim());
    } catch (error) {
      return { name: null, symbol: null };
    }
    
    // Metaplex Token Metadata Program ID
    const METADATA_PROGRAM_ID = new PublicKey('metaqbxxUerdq28cj1RbAWkYQm3ybkjb2S8rBqKjKq');
    
    // Derive metadata account address
    const [metadataPDA] = PublicKey.findProgramAddressSync(
      [
        Buffer.from('metadata'),
        METADATA_PROGRAM_ID.toBuffer(),
        mintPublicKey.toBuffer(),
      ],
      METADATA_PROGRAM_ID
    );

    // Fetch metadata account
    const metadataAccount = await connection.getAccountInfo(metadataPDA);
    
    if (!metadataAccount) {
      // If no metadata account exists, try to get basic info from mint account
      const mintInfo = await connection.getParsedAccountInfo(mintPublicKey);
      if (mintInfo.value && 'parsed' in mintInfo.value.data) {
        // Basic SPL token - no metadata extension
        return { name: null, symbol: null };
      }
      return { name: null, symbol: null };
    }

    // Parse metadata (Metaplex format)
    // Metadata structure: key (1 byte) + update_authority (32 bytes) + mint (32 bytes) + data (variable)
    const data = metadataAccount.data;
    
    // Skip key (1 byte) and update_authority (32 bytes) and mint (32 bytes) = 65 bytes
    // Then data starts with name length (4 bytes) + name (variable) + symbol length (4 bytes) + symbol (variable)
    let offset = 65;
    
    // Read name
    const nameLength = data.readUInt32LE(offset);
    offset += 4;
    const name = data.slice(offset, offset + nameLength).toString('utf8').replace(/\0/g, '');
    offset += nameLength;
    
    // Skip URI length and URI
    const uriLength = data.readUInt32LE(offset);
    offset += 4 + uriLength;
    
    // Read symbol
    const symbolLength = data.readUInt32LE(offset);
    offset += 4;
    const symbol = data.slice(offset, offset + symbolLength).toString('utf8').replace(/\0/g, '');
    
    return { name, symbol };
  } catch (error) {
    return { name: null, symbol: null };
  }
}


