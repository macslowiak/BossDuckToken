'use client';

import { useState, useEffect } from 'react';
import { useConfig } from '@/contexts/ConfigContext';

interface AdminPanelProps {
  walletAddress: string;
}

export default function AdminPanel({ walletAddress }: AdminPanelProps) {
  const { config: sharedConfig, refreshConfig } = useConfig();
  const [config, setConfig] = useState<Record<string, any>>({});
  const [loading, setLoading] = useState(false);
  const [saving, setSaving] = useState(false);
  const [savingField, setSavingField] = useState<string | null>(null);
  const [message, setMessage] = useState<{ type: 'success' | 'error'; text: string } | null>(null);
  const [isAuthorized, setIsAuthorized] = useState<boolean | null>(null);

  // CRITICAL: Verify admin status on mount and before any operations
  useEffect(() => {
    verifyAdminStatus();
  }, [walletAddress]);

  const verifyAdminStatus = async () => {
    if (!walletAddress) {
      setIsAuthorized(false);
      return;
    }

    try {
      const response = await fetch(`/api/admin/check?walletAddress=${encodeURIComponent(walletAddress)}`);
      if (response.ok) {
        const data = await response.json();
        const authorized = data.isAdmin === true;
        setIsAuthorized(authorized);
        
        if (!authorized) {
          console.warn(`[SECURITY] Admin panel access denied for wallet: ${walletAddress}`);
        }
      } else {
        setIsAuthorized(false);
      }
    } catch (error) {
      console.error('Error verifying admin status:', error);
      setIsAuthorized(false);
    }
  };

  const [defaultValues, setDefaultValues] = useState<Record<string, any>>({});

  useEffect(() => {
    if (isAuthorized === true) {
      loadConfig();
      loadDefaultValues();
    }
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [isAuthorized, walletAddress]);

  // Load default values from database (for placeholders)
  const loadDefaultValues = async () => {
    // Use shared config context instead of fetching again
    if (sharedConfig) {
      setDefaultValues(sharedConfig);
    }
  };

  const loadConfig = async () => {
    // CRITICAL: Double-check authorization before loading
    if (!isAuthorized || !walletAddress) {
      setMessage({ type: 'error', text: 'Unauthorized: Admin access required' });
      return;
    }

    setLoading(true);
    try {
      // Include wallet address in request for server-side verification
      const response = await fetch(`/api/admin/config?walletAddress=${encodeURIComponent(walletAddress)}`);
      if (!response.ok) {
        if (response.status === 403) {
          setIsAuthorized(false);
          setMessage({ type: 'error', text: 'Unauthorized: Admin access required' });
          return;
        }
        throw new Error('Failed to load config');
      }
      const data = await response.json();
      if (data?.config_data) {
        setConfig(data.config_data);
      } else {
        // If no config exists, use defaults from shared config context
        if (sharedConfig) {
          setConfig(sharedConfig);
        }
      }
    } catch (error) {
      console.error('Error loading config:', error);
      setMessage({ type: 'error', text: 'Failed to load config' });
      // On error, try to use shared config context
      if (sharedConfig) {
        setConfig(sharedConfig);
      } else {
        // If that also fails, set empty config
        setConfig({});
      }
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    // CRITICAL: Double-check authorization before saving
    if (!isAuthorized || !walletAddress) {
      setMessage({ type: 'error', text: 'Unauthorized: Admin access required' });
      return;
    }

    setSaving(true);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ config, walletAddress }),
      });
      
      if (!response.ok) {
        if (response.status === 403) {
          setIsAuthorized(false);
          setMessage({ type: 'error', text: 'Unauthorized: Admin access required' });
          return;
        }
        const error = await response.json();
        throw new Error(error.error || 'Failed to update config');
      }
      
      setMessage({ type: 'success', text: 'Config updated successfully!' });
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || 'Failed to update config' });
    } finally {
      setSaving(false);
    }
  };

  const handleSaveField = async (fieldName: string) => {
    // CRITICAL: Double-check authorization before saving
    if (!isAuthorized || !walletAddress) {
      setMessage({ type: 'error', text: 'Unauthorized: Admin access required' });
      return;
    }

    setSavingField(fieldName);
    setMessage(null);
    try {
      const response = await fetch('/api/admin/config', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({ 
          config: { [fieldName]: config[fieldName] || '' }, 
          walletAddress 
        }),
      });
      
      if (!response.ok) {
        if (response.status === 403) {
          setIsAuthorized(false);
          setMessage({ type: 'error', text: 'Unauthorized: Admin access required' });
          return;
        }
        const error = await response.json();
        throw new Error(error.error || `Failed to update ${fieldName}`);
      }
      
      setMessage({ type: 'success', text: `${fieldName} updated successfully!` });
      
      // Clear token address cache if tokenAddress was updated
      if (fieldName === 'tokenAddress' && typeof window !== 'undefined') {
        sessionStorage.removeItem('token_mint_address');
      }
      
      // Reload config to get latest values
      await loadConfig();
      // Refresh shared config context so other components see the update
      await refreshConfig();
      
      // Reload page if siteEnabled was changed to immediately show/hide coming soon page
      if (fieldName === 'siteEnabled' && typeof window !== 'undefined') {
        setTimeout(() => {
          window.location.reload();
        }, 500);
      }
    } catch (error: any) {
      setMessage({ type: 'error', text: error.message || `Failed to update ${fieldName}` });
    } finally {
      setSavingField(null);
    }
  };

  const updateConfigField = (key: string, value: any) => {
    setConfig((prev) => ({ ...prev, [key]: value }));
  };

  // CRITICAL: Don't render admin panel if not authorized
  if (isAuthorized === false) {
    return (
      <div className="bg-red-50 dark:bg-red-900/20 rounded-xl shadow-lg p-6 border-2 border-red-400">
        <div className="text-center">
          <h2 className="text-xl font-bold text-red-600 dark:text-red-400 mb-2">
            ⛔ Access Denied
          </h2>
          <p className="text-red-600 dark:text-red-400">
            You do not have permission to access the admin panel.
          </p>
        </div>
      </div>
    );
  }

  // Show loading state while verifying authorization
  if (isAuthorized === null) {
    return (
      <div className="bg-black/50 border-2 border-yellow-400/50 rounded-2xl shadow-lg p-6 md:p-8 backdrop-blur-sm">
        <div className="bg-black border border-yellow-400/30 rounded-lg p-6">
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400 mx-auto mb-4"></div>
            <p className="text-white">Verifying admin access...</p>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="bg-black border-2 border-yellow-400 rounded-xl shadow-lg p-6">
      <div className="bg-black border border-yellow-400/30 rounded-lg p-6">
        <div className="flex items-center justify-between mb-6">
          <div>
            <h2 className="text-2xl font-bold text-yellow-400 flex items-center gap-2">
              🔐 Admin Panel
            </h2>
            <p className="text-sm text-gray-300 mt-1">
              Manage application settings - Authorized access only
            </p>
          </div>
        </div>

        {message && (
          <div
            className={`mb-4 p-3 rounded-lg ${
              message.type === 'success'
                ? 'bg-green-100 text-green-800 dark:bg-green-900 dark:text-green-200'
                : 'bg-red-100 text-red-800 dark:bg-red-900 dark:text-red-200'
            }`}
          >
            {message.text}
          </div>
        )}

        {loading ? (
          <div className="text-center py-8">
            <div className="animate-spin rounded-full h-8 w-8 border-b-2 border-yellow-400 mx-auto"></div>
          </div>
        ) : (
          <div className="space-y-4">
            {/* Site Enabled Toggle - Most Important */}
            <div className="bg-yellow-400/10 border-2 border-yellow-400 rounded-lg p-4">
              <label className="block text-lg font-bold text-yellow-400 mb-3">
                🚀 Site Status
              </label>
              <div className="flex items-center gap-4 mb-2">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.siteEnabled === 'true'}
                    onChange={(e) => updateConfigField('siteEnabled', e.target.checked ? 'true' : 'false')}
                    className="sr-only peer"
                  />
                  <div className="w-14 h-7 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-yellow-400/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-6 after:w-6 after:transition-all peer-checked:bg-yellow-400"></div>
                  <span className="ml-3 text-base font-semibold text-white">
                    {config.siteEnabled === 'true' ? '✅ Site Live' : '⏸️ Coming Soon Mode'}
                  </span>
                </label>
                <button
                  onClick={() => handleSaveField('siteEnabled')}
                  disabled={savingField === 'siteEnabled' || !isAuthorized}
                  className="px-6 py-2 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 disabled:opacity-50 transition-colors font-semibold"
                >
                  {savingField === 'siteEnabled' ? 'Saving...' : 'Save'}
                </button>
              </div>
              <p className="text-sm text-gray-300 mt-2">
                {config.siteEnabled === 'true' 
                  ? '✓ Full site is visible to all visitors' 
                  : '⚠️ Coming soon page is shown. Toggle ON to launch the full site.'}
              </p>
            </div>

            <div>
              <label className="block text-sm font-medium text-yellow-400 mb-2">
                X (Twitter) URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={config.xUrl || ''}
                  onChange={(e) => updateConfigField('xUrl', e.target.value)}
                  className="flex-1 px-4 py-2 bg-black border border-yellow-400/50 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 text-white placeholder-gray-500"
                  placeholder={defaultValues.xUrl || 'https://x.com/bossduck'}
                />
                <button
                  onClick={() => handleSaveField('xUrl')}
                  disabled={savingField === 'xUrl' || !isAuthorized}
                  className="px-4 py-2 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 disabled:opacity-50 transition-colors font-semibold text-sm whitespace-nowrap"
                >
                  {savingField === 'xUrl' ? 'Saving...' : 'Save'}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Your X (Twitter) profile URL
              </p>
              {config.xUrl && (
                <p className="text-xs text-gray-500 mt-1">
                  Current: <span className="text-gray-400 break-all">{config.xUrl}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-yellow-400 mb-2">
                Telegram URL
              </label>
              <div className="flex gap-2">
                <input
                  type="url"
                  value={config.telegramUrl || ''}
                  onChange={(e) => updateConfigField('telegramUrl', e.target.value)}
                  className="flex-1 px-4 py-2 bg-black border border-yellow-400/50 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 text-white placeholder-gray-500"
                  placeholder={defaultValues.telegramUrl || 'https://t.me/bossduck'}
                />
                <button
                  onClick={() => handleSaveField('telegramUrl')}
                  disabled={savingField === 'telegramUrl' || !isAuthorized}
                  className="px-4 py-2 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 disabled:opacity-50 transition-colors font-semibold text-sm whitespace-nowrap"
                >
                  {savingField === 'telegramUrl' ? 'Saving...' : 'Save'}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Your Telegram channel or group URL
              </p>
              {config.telegramUrl && (
                <p className="text-xs text-gray-500 mt-1">
                  Current: <span className="text-gray-400 break-all">{config.telegramUrl}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-yellow-400 mb-2">
                Token Address
              </label>
              <div className="flex gap-2">
                <input
                  type="text"
                  value={config.tokenAddress || ''}
                  onChange={(e) => updateConfigField('tokenAddress', e.target.value)}
                  className="flex-1 px-4 py-2 bg-black border border-yellow-400/50 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 text-white placeholder-gray-500 font-mono text-sm"
                  placeholder="TokenkegQfeZyiNwAJbNbGKPFXCWuBvf9Ss623VQ5DA"
                />
                <button
                  onClick={() => handleSaveField('tokenAddress')}
                  disabled={savingField === 'tokenAddress' || !isAuthorized}
                  className="px-4 py-2 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 disabled:opacity-50 transition-colors font-semibold text-sm whitespace-nowrap"
                >
                  {savingField === 'tokenAddress' ? 'Saving...' : 'Save'}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                The Solana token address for your token (optional)
              </p>
              {config.tokenAddress && (
                <p className="text-xs text-gray-500 mt-1">
                  Current: <span className="text-gray-400 font-mono break-all">{config.tokenAddress}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-yellow-400 mb-2">
                Boss Tools Feature
              </label>
              <div className="flex items-center gap-4 mb-2">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.bossToolsEnabled === 'true'}
                    onChange={(e) => updateConfigField('bossToolsEnabled', e.target.checked ? 'true' : 'false')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-yellow-400/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-400"></div>
                  <span className="ml-3 text-sm text-white/90">
                    {config.bossToolsEnabled === 'true' ? 'Enabled' : 'Disabled'}
                  </span>
                </label>
                <button
                  onClick={() => handleSaveField('bossToolsEnabled')}
                  disabled={savingField === 'bossToolsEnabled' || !isAuthorized}
                  className="px-4 py-2 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 disabled:opacity-50 transition-colors font-semibold text-sm whitespace-nowrap"
                >
                  {savingField === 'bossToolsEnabled' ? 'Saving...' : 'Save'}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Enable or disable the Boss Tools page. When disabled, the page will be inaccessible and the navigation link will be hidden.
              </p>
              {config.bossToolsEnabled === 'true' && (
                <p className="text-xs text-green-400 mt-1">
                  ✓ Boss Tools is currently enabled and accessible
                </p>
              )}
              {config.bossToolsEnabled === 'false' && (
                <p className="text-xs text-gray-500 mt-1">
                  Boss Tools is currently disabled
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-yellow-400 mb-2">
                Quack Burn Feature
              </label>
              <div className="flex items-center gap-4 mb-2">
                <label className="relative inline-flex items-center cursor-pointer">
                  <input
                    type="checkbox"
                    checked={config.burnEnabled === 'true'}
                    onChange={(e) => updateConfigField('burnEnabled', e.target.checked ? 'true' : 'false')}
                    className="sr-only peer"
                  />
                  <div className="w-11 h-6 bg-gray-700 peer-focus:outline-none peer-focus:ring-4 peer-focus:ring-yellow-400/50 rounded-full peer peer-checked:after:translate-x-full peer-checked:after:border-white after:content-[''] after:absolute after:top-[2px] after:left-[2px] after:bg-white after:border-gray-300 after:border after:rounded-full after:h-5 after:w-5 after:transition-all peer-checked:bg-yellow-400"></div>
                  <span className="ml-3 text-sm text-white/90">
                    {config.burnEnabled === 'true' ? 'Enabled' : 'Disabled'}
                  </span>
                </label>
                <button
                  onClick={() => handleSaveField('burnEnabled')}
                  disabled={savingField === 'burnEnabled' || !isAuthorized}
                  className="px-4 py-2 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 disabled:opacity-50 transition-colors font-semibold text-sm whitespace-nowrap"
                >
                  {savingField === 'burnEnabled' ? 'Saving...' : 'Save'}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-2">
                Enable or disable the Quack Burn feature. When disabled, the burn button will be disabled and users cannot burn tokens.
              </p>
              {config.burnEnabled === 'true' && (
                <p className="text-xs text-green-400 mt-1">
                  ✓ Quack Burn is currently enabled
                </p>
              )}
              {config.burnEnabled === 'false' && (
                <p className="text-xs text-gray-500 mt-1">
                  Quack Burn is currently disabled
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-yellow-400 mb-2">
                Rate Limit Requests
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="1"
                  max="100"
                  value={config.rateLimitRequests || '30'}
                  onChange={(e) => updateConfigField('rateLimitRequests', e.target.value)}
                  className="flex-1 px-4 py-2 bg-black border border-yellow-400/50 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 text-white placeholder-gray-500"
                  placeholder=""
                />
                <button
                  onClick={() => handleSaveField('rateLimitRequests')}
                  disabled={savingField === 'rateLimitRequests' || !isAuthorized}
                  className="px-4 py-2 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 disabled:opacity-50 transition-colors font-semibold text-sm whitespace-nowrap"
                >
                  {savingField === 'rateLimitRequests' ? 'Saving...' : 'Save'}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Configure the maximum number of Solana RPC requests allowed within a time window. This controls the server-side rate limiting queue.
              </p>
              {config.rateLimitRequests && (
                <p className="text-xs text-gray-500 mt-1">
                  Current: <span className="text-gray-400">{config.rateLimitRequests}</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-yellow-400 mb-2">
                Price Update Interval (milliseconds)
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="10000"
                  max="300000"
                  step="1000"
                  value={config.priceUpdateInterval || '30000'}
                  onChange={(e) => updateConfigField('priceUpdateInterval', e.target.value)}
                  className="flex-1 px-4 py-2 bg-black border border-yellow-400/50 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 text-white placeholder-gray-500"
                  placeholder="30000"
                />
                <button
                  onClick={() => handleSaveField('priceUpdateInterval')}
                  disabled={savingField === 'priceUpdateInterval' || !isAuthorized}
                  className="px-4 py-2 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 disabled:opacity-50 transition-colors font-semibold text-sm whitespace-nowrap"
                >
                  {savingField === 'priceUpdateInterval' ? 'Saving...' : 'Save'}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                How often to fetch token price data from DexScreener API (in milliseconds). Configure based on your needs and API rate limits.
              </p>
              {config.priceUpdateInterval && (
                <p className="text-xs text-gray-500 mt-1">
                  Current: <span className="text-gray-400">{parseInt(config.priceUpdateInterval) / 1000} seconds</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-yellow-400 mb-2">
                Minimum Tokens to Share
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="0"
                  value={config.minTokensToShare || '100000'}
                  onChange={(e) => updateConfigField('minTokensToShare', e.target.value)}
                  className="flex-1 px-4 py-2 bg-black border border-yellow-400/50 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 text-white placeholder-gray-500"
                  placeholder="100000"
                />
                <button
                  onClick={() => handleSaveField('minTokensToShare')}
                  disabled={savingField === 'minTokensToShare' || !isAuthorized}
                  className="px-4 py-2 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 disabled:opacity-50 transition-colors font-semibold text-sm whitespace-nowrap"
                >
                  {savingField === 'minTokensToShare' ? 'Saving...' : 'Save'}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Minimum number of tokens required to share balance or view shared balances
              </p>
              {config.minTokensToShare && (
                <p className="text-xs text-gray-500 mt-1">
                  Current: <span className="text-gray-400">{parseInt(config.minTokensToShare).toLocaleString()} tokens</span>
                </p>
              )}
            </div>

            <div>
              <label className="block text-sm font-medium text-yellow-400 mb-2">
                Minimum Tokens to Burn
              </label>
              <div className="flex gap-2">
                <input
                  type="number"
                  min="0"
                  value={config.minTokensToBurn || '100000'}
                  onChange={(e) => updateConfigField('minTokensToBurn', e.target.value)}
                  className="flex-1 px-4 py-2 bg-black border border-yellow-400/50 rounded-lg focus:ring-2 focus:ring-yellow-400 focus:border-yellow-400 text-white placeholder-gray-500"
                  placeholder="100000"
                />
                <button
                  onClick={() => handleSaveField('minTokensToBurn')}
                  disabled={savingField === 'minTokensToBurn' || !isAuthorized}
                  className="px-4 py-2 bg-yellow-400 text-black rounded-lg hover:bg-yellow-500 disabled:opacity-50 transition-colors font-semibold text-sm whitespace-nowrap"
                >
                  {savingField === 'minTokensToBurn' ? 'Saving...' : 'Save'}
                </button>
              </div>
              <p className="text-xs text-gray-400 mt-1">
                Minimum number of tokens required to use the Quack Burn feature. Users must hold at least this amount to burn tokens.
              </p>
              {config.minTokensToBurn && (
                <p className="text-xs text-gray-500 mt-1">
                  Current: <span className="text-gray-400">{parseInt(config.minTokensToBurn).toLocaleString()} tokens</span>
                </p>
              )}
            </div>

            <div className="flex gap-4 pt-4 border-t border-yellow-400/30">
              <button
                onClick={loadConfig}
                disabled={loading}
                className="px-6 py-3 bg-gray-800 text-white rounded-lg hover:bg-gray-700 disabled:opacity-50 transition-colors border border-yellow-400/30"
              >
                Reload All
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

