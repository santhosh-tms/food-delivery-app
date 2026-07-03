import { useState, useEffect } from 'react';
import api from '../services/api';

const useFetch = (url, dependencies = []) => {
  const [data, setData] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  useEffect(() => {
    const fetchData = async () => {
      try {
        setLoading(true);
        const res = await api.get(url);
        setData(res.data);
        setError(null);
      } catch (err) {
        setError(err.response?.data?.message || 'Something went wrong');
        setData(null);
      } finally {
        setLoading(false);
      }
    };

    fetchData();
  }, dependencies);

  return { data, loading, error, refetch: () => window.location.reload() };
};

export default useFetch;