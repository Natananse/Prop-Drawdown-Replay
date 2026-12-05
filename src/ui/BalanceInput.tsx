import { useRef } from "react";
import {
  ArrowUp,
  CheckCheck,
  CircleAlert,
  FileSpreadsheet,
  RotateCcw,
  Upload,
} from "lucide-react";
import type { CsvView } from "../lib/readBalanceData";
import type { ColumnMapping } from "../lib/parseBalanceCsv";
import { Button } from "./components/button";
import { Textarea } from "./components/textarea";
import { StepHeading } from "./StepHeading";
import { ColumnFields } from "./ColumnFields";

type BalanceInputProps = {
  text: string;
  data: CsvView | null;
  fileError: string;
  loading: boolean;
  onText: (text: string) => void;
  onFile: (file: File) => void;
  onExample: () => void;
  onMapping: (mapping: Partial<ColumnMapping>) => void;
};
export function BalanceInput({
  text,
  data,
  fileError,
  loading,
  onText,
  onFile,
  onExample,
  onMapping,
}: BalanceInputProps) {
  const picker = useRef<HTMLInputElement>(null);
  const parsed = data?.parsed;
  const error =
    fileError ||
    (parsed?.kind === "error" && text.trim() ? parsed.message : "");
  return (
    <section className="step-card data-card" aria-labelledby="step-2">
      <StepHeading step={2} title="Add your numbers">
        <FileSpreadsheet className="step-icon" aria-hidden="true" />
      </StepHeading>
      <div className="card-body data-fields">
        <div className="import-actions">
          <input
            type="file"
            ref={picker}
            accept=".csv,.tsv,text/csv,text/tab-separated-values"
            hidden
            aria-label="Choose CSV file"
            aria-describedby="paste-help"
            onChange={(e) => {
              const file = e.target.files?.[0];
              e.target.value = "";
              if (file) onFile(file);
            }}
          />
          <Button
            className="import-button"
            onClick={() => picker.current?.click()}
          >
            <Upload size={16} />
            Choose CSV file
          </Button>
          <Button
            variant="ghost"
            className="example-button"
            onClick={onExample}
          >
            <RotateCcw size={15} />
            Try with example data
          </Button>
        </div>
        <div className="field paste-field">
          <label htmlFor="balance-data">Or paste your balances</label>
          <p className="helper" id="paste-help">
            Use a date, time and balance, e.g. 2026-03-14 15:42,9400.
          </p>
          <Textarea
            id="balance-data"
            wrap="soft"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            value={text}
            onChange={(e) => onText(e.target.value)}
            aria-describedby={error ? "paste-help data-status" : "paste-help"}
            aria-invalid={Boolean(error)}
            placeholder={"Date and time,Balance\n2026-03-14 15:42,9400"}
          />
        </div>
        {data?.columns && (
          <ColumnFields
            columns={data.columns}
            chosen={data.chosen ?? {}}
            onChange={onMapping}
          />
        )}
        <div
          className={`data-status ${error ? "field-error" : ""}`}
          role="status"
          id="data-status"
        >
          {error ? (
            <>
              <CircleAlert />
              {error}
            </>
          ) : loading ? (
            "Reading your balances…"
          ) : parsed?.kind === "ready" ? (
            <>
              <CheckCheck />
              {parsed.points.length.toLocaleString()}{" "}
              {parsed.points.length === 1 ? "balance" : "balances"} detected
            </>
          ) : null}
          {parsed?.kind === "ready" && !fileError && (
            <a className="view-result" href="#summary-title">
              View result <ArrowUp size={13} />
            </a>
          )}
        </div>
      </div>
    </section>
  );
}
