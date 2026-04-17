import { useState, useEffect } from 'react';
import { getReports } from '../services/api';
import { AdministrationReport } from '../types';

export const useReports = () => {
  const [reports, setReports] = useState<AdministrationReport[]>([]);
  const [loading, setLoading] = useState(true);

  const refreshReports = async () => {
    setLoading(true);
    const data = await getReports();
    setReports(data);
    setLoading(false);
  };

  useEffect(() => {
    refreshReports();
  }, []);

  return { reports, loading, refreshReports };
};