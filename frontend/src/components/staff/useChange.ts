import { useState } from "react";
import { api, errorOf, type ApiError } from "@/lib/api";

/** Save one change to one thing, then refresh. */
export function useChange(path: string, after: () => void) {
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<ApiError>();
  const change = async (body: unknown) => {
    setBusy(true);
    setError(undefined);
    try {
      await api(path, "PATCH", body);
      after();
      return true;
    } catch (e) {
      setError(errorOf(e));
      return false;
    } finally {
      setBusy(false);
    }
  };
  return { busy, error, change };
}
