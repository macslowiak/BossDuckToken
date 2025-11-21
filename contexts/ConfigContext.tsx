'use client';

import { createContext, useContext, useState, useEffect, ReactNode } from 'react';

interface ConfigContextType {
  config: Record<string, any> | null;
  loading: boolean;
  error: Error | null;
  refreshConfig: () => Promise<void>;
}

const ConfigContext = createContext<ConfigContextType>({
  config: null,
  loading: true,
  error: null,
  refreshConfig: async () => {},
});

export function useConfig() {
  return useContext(ConfigContext);
}

export function ConfigProvider({ children }: { children: ReactNode }) {
  const [config, setConfig] = useState<Record<string, any> | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<Error | null>(null);
  const [isFetching, setIsFetching] = useState(false);

  const fetchConfig = async () => {
    // Prevent concurrent fetches
    if (isFetching) {
      return;
    }

    setIsFetching(true);
    setLoading(true);
    setError(null);

    try {
      const response = await fetch('/api/config/all');
      if (response.ok) {
        const data = await response.json();
        setConfig(data);
      } else {
        throw new Error('Failed to fetch config');
      }
    } catch (err) {
      const error = err instanceof Error ? err : new Error('Unknown error');
      setError(error);
      console.error('Error fetching config:', error);
    } finally {
      setLoading(false);
      setIsFetching(false);
    }
  };

  useEffect(() => {
    // Only fetch once on mount
    fetchConfig();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  const refreshConfig = async () => {
    await fetchConfig();
  };

  return (
    <ConfigContext.Provider value={{ config, loading, error, refreshConfig }}>
      {children}
    </ConfigContext.Provider>
  );
}

