import type { ColumnMapping } from "../lib/parseBalanceCsv";
import { NativeSelect } from "./components/native-select";

const fields = [
  {
    key: "date",
    label: "Date column",
    example: "Where the date appears, e.g. Timestamp.",
  },
  {
    key: "balance",
    label: "Balance column",
    example: "Account value after each entry, e.g. Balance.",
  },
  {
    key: "time",
    label: "Separate time column",
    example: "Use this for a separate clock time, e.g. 15:42.",
  },
] as const;

export function ColumnFields({
  columns,
  chosen,
  onChange,
}: {
  columns: string[];
  chosen: Partial<ColumnMapping>;
  onChange: (value: Partial<ColumnMapping>) => void;
}) {
  return (
    <fieldset className="mapping-fields">
      <legend>Match your columns</legend>
      {fields.map(({ key, label, example }) => (
        <div className="field" key={key}>
          <label htmlFor={`column-${key}`}>{label}</label>
          <NativeSelect
            id={`column-${key}`}
            aria-describedby={`column-help-${key}`}
            value={chosen[key] ?? ""}
            onChange={(e) =>
              onChange({
                ...chosen,
                [key]:
                  e.target.value === "" ? undefined : Number(e.target.value),
              })
            }
          >
            <option value="">
              {key === "time" ? "Included with the date" : "Choose a column"}
            </option>
            {columns.map((name, index) => (
              <option key={index} value={index}>
                {name}
              </option>
            ))}
          </NativeSelect>
          <p className="helper" id={`column-help-${key}`}>
            {example}
          </p>
        </div>
      ))}
    </fieldset>
  );
}
