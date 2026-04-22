import { useState, useEffect, useCallback } from 'react';

/**
 * Hook genérico para ejecutar funciones asíncronas (APIs)
 * 
 * @param {Function} apiFunction 
 * @param {Array} deps 
 * @returns {Object}
 */
export function useApi(apiFunction, deps = []) {
  const [data, setData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  const fetchData = useCallback(async () => {
    setLoading(true);
    setError(null);
    try {
      const result = await apiFunction();
      setData(result);
    } catch (err) {
      console.error('Error en useApi:', err);
      setError(err);
    } finally {
      setLoading(false);
    }
  }, deps); 

  useEffect(() => {
    fetchData();
  }, [fetchData]);

  return { data, loading, error, refetch: fetchData };
}
