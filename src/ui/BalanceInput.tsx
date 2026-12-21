import { useRef, useState } from "react";
import { ArrowDown, CircleAlert, CircleCheck, FileUp, X } from "lucide-react";
import type { ColumnMapping } from "../lib/parseBalanceCsv";
import type { CsvView } from "../lib/readBalanceData";
import { Button } from "./components/button";
import { Textarea } from "./components/textarea";
import { StepHeading } from "./StepHeading";
import { ColumnFields } from "./ColumnFields";
import tool from "./ReplayTool.module.scss";
import styles from "./BalanceInput.module.scss";

type BalanceInputProps = {
  text: string;
  data: CsvView | null;
  fileError: string;
  source: string;
  loading: boolean;
  resultReady: boolean;
  onText: (text: string) => void;
  onFile: (file: File) => void;
  onExample: () => void;
  onMapping: (mapping: Partial<ColumnMapping>) => void;
};

export function BalanceInput({
  text,
  data,
  loading,
  resultReady,
  fileError,
  source,
  onText,
  onFile,
  onExample,
  onMapping,
}: BalanceInputProps) {
  const picker = useRef<HTMLInputElement>(null);
  const editor = useRef<HTMLTextAreaElement>(null);
  const [dragging, setDragging] = useState(false);
  const parsed = data?.parsed;
  const canClear = Boolean(text || source || fileError || !data);
  let error = fileError;
  if (!error && parsed?.kind === "error") {
    if (text.trim()) error = parsed.message;
    else if (source)
      error = "This file is empty. Choose another file or paste your balances.";
  }
  return (
    <section className={tool.step} aria-labelledby="step-2">
      <StepHeading step={2} title="Add your numbers" />
      <div className={styles.fields}>
        <input
          type="file"
          ref={picker}
          accept=".csv,.tsv,text/csv,text/tab-separated-values"
          hidden
          aria-label="Choose CSV file"
          onChange={(event) => {
            const file = event.target.files?.[0];
            event.target.value = "";
            if (file) onFile(file);
          }}
        />
        <button
          type="button"
          className={styles.dropZone}
          data-dragging={dragging}
          onClick={() => picker.current?.click()}
          onDragOver={(event) => {
            if (!event.dataTransfer.types.includes("Files")) return;
            event.preventDefault();
            event.dataTransfer.dropEffect = "copy";
            setDragging(true);
          }}
          onDragLeave={(event) => {
            if (
              !(event.relatedTarget instanceof Node) ||
              !event.currentTarget.contains(event.relatedTarget)
            )
              setDragging(false);
          }}
          onDrop={(event) => {
            event.preventDefault();
            setDragging(false);
            const file = event.dataTransfer.files[0];
            if (file) onFile(file);
          }}
        >
          <FileUp aria-hidden="true" />
          <strong>
            {dragging ? (
              "Release to load your balances"
            ) : (
              <>
                Drop a CSV or <span>choose a file</span>
              </>
            )}
          </strong>
          <span>CSV or TSV with dates and balances</span>
        </button>
        <div className={styles.paste}>
          <div className={styles.labelRow}>
            <label htmlFor="balance-data">Paste balances</label>
            {canClear ? (
              <Button
                className={styles.clear}
                variant="ghost"
                type="button"
                size="sm"
                aria-label="Clear balance data"
                onClick={() => {
                  onText("");
                  editor.current?.focus();
                }}
              >
                <X aria-hidden="true" /> Clear
              </Button>
            ) : (
              <Button
                variant="ghost"
                type="button"
                size="sm"
                onClick={onExample}
              >
                Use example data
              </Button>
            )}
          </div>
          <Textarea
            ref={editor}
            id="balance-data"
            wrap="soft"
            spellCheck={false}
            autoCapitalize="off"
            autoCorrect="off"
            rows={3}
            value={text}
            onChange={(event) => onText(event.target.value)}
            aria-describedby={error ? "paste-help data-status" : "paste-help"}
            aria-invalid={Boolean(error)}
            placeholder={"Date and time,Balance\n2026-03-14 15:42,9400"}
          />
          <p
            className={tool.hint}
            id="paste-help"
            hidden={parsed?.kind === "ready"}
          >
            Include a date and a balance for each entry. Times use UTC.
          </p>
        </div>
        {data?.columns && (
          <ColumnFields
            columns={data.columns}
            chosen={data.chosen ?? {}}
            onChange={onMapping}
          />
        )}
        <div className={styles.feedback} id="data-status" role="status">
          {error ? (
            <span className={tool.error}>
              <CircleAlert aria-hidden="true" />
              {error}
            </span>
          ) : loading ? (
            "Reading your balances…"
          ) : parsed?.kind === "ready" ? (
            <>
              <span className={styles.loaded}>
                <CircleCheck aria-hidden="true" />
                <span>
                  {parsed.points.length.toLocaleString()}{" "}
                  {parsed.points.length === 1 ? "balance" : "balances"}
                  {source && (
                    <span className={styles.source} title={source}>
                      {source}
                    </span>
                  )}
                </span>
              </span>
              {resultReady && (
                <a href="#result">
                  View result <ArrowDown aria-hidden="true" />
                </a>
              )}
            </>
          ) : null}
        </div>
      </div>
    </section>
  );
}
