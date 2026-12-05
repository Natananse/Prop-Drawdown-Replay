import { readBalanceData, type CsvRequest } from "./readBalanceData";
self.onmessage = (event: MessageEvent<CsvRequest>) =>
  self.postMessage(readBalanceData(event.data));
