import { useEffect, useMemo, useState } from "react";
import {
  readBalanceData,
  type CsvRequest,
  type CsvView,
} from "../lib/readBalanceData";
import type { ColumnMapping } from "../lib/parseBalanceCsv";

export function useParsedBalances(
  text: string,
  mapping?: Partial<ColumnMapping>,
) {
  const request = useMemo(() => ({ text, mapping }), [text, mapping]);
  const background = text.length > 64_000;
  const immediate = useMemo(
    () => (background ? null : readBalanceData(request)),
    [background, request],
  );
  const [response, setResponse] = useState<{
    request: CsvRequest;
    data: CsvView;
  }>();
  useEffect(() => {
    if (!background) return;
    const worker = new Worker(
      new URL("../lib/parseCsv.worker.ts", import.meta.url),
      { type: "module" },
    );
    worker.onmessage = (event: MessageEvent<CsvView>) =>
      setResponse({ request, data: event.data });
    worker.onerror = () =>
      setResponse({
        request,
        data: {
          parsed: {
            kind: "error",
            message:
              "The file could not be read. Try opening it again or paste fewer rows.",
          },
        },
      });
    worker.postMessage(request);
    return () => worker.terminate();
  }, [request, background]);
  return immediate ?? (response?.request === request ? response.data : null);
}

export function useDelayedLoading(busy: boolean) {
  const [delayed, setDelayed] = useState(false);
  useEffect(() => {
    const timer = window.setTimeout(() => setDelayed(busy), busy ? 300 : 0);
    return () => window.clearTimeout(timer);
  }, [busy]);
  return busy && delayed;
}
