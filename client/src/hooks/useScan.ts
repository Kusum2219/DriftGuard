
import { useCallback, useEffect, useState } from 'react';
import { scanService, type Scan } from '../services/scanService';

export function useScan(projectId: string | undefined) {
  const [latestScan, setLatestScan] = useState<Scan | null>(null);
  const [loading, setLoading] = useState(false);
  const [starting, setStarting] = useState(false);
  const [error, setError] = useState('');

  const refreshScan = useCallback(async () => {
    if (!projectId) return;

    try {
      setLoading(true);
      setError('');

      const scans = await scanService.getProjectScans(projectId);

      const latest = [...scans].sort(
        (a, b) =>
          new Date(b.startedAt).getTime() -
          new Date(a.startedAt).getTime(),
      )[0];

      setLatestScan(latest || null);
    } catch (err) {
      setError(
        err instanceof Error ? err.message : 'Unable to fetch scan history.',
      );
    } finally {
      setLoading(false);
    }
  }, [projectId]);

  const startScan = async () => {
    if (!projectId || starting) return;

    try {
      setStarting(true);
      setError('');

      const scan = await scanService.startScan(projectId);
      setLatestScan(scan);

      return scan;
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'Unable to start scan.';
      setError(message);
      throw err;
    } finally {
      setStarting(false);
    }
  };

  useEffect(() => {
    void refreshScan();
  }, [refreshScan]);

  useEffect(() => {
    if (
      !latestScan ||
      !['PENDING', 'RUNNING'].includes(latestScan.status)
    ) {
      return;
    }

    const interval = window.setInterval(async () => {
      try {
        const updated = await scanService.getScanById(latestScan.id);
        setLatestScan(updated);
      } catch {
        // A temporary polling failure should not stop the scan.
      }
    }, 3000);

    return () => window.clearInterval(interval);
  }, [latestScan]);

  return {
    latestScan,
    loading,
    starting,
    error,
    startScan,
    refreshScan,
  };
}
