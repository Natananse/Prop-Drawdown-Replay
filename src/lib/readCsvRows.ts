export type CsvRow = { cells: string[]; line: number };

type ReadResult = { rows: CsvRow[] } | { message: string };

function detectSeparator(input: string): string {
  const firstLine = input.split(/\n/, 1)[0] ?? "";
  const unquoted = firstLine.replace(/"(?:[^"]|"")*"/g, "");
  return ["\t", ";", ","].reduce(
    (best, next) =>
      unquoted.split(next).length > unquoted.split(best).length ? next : best,
    ",",
  );
}

export function readCsvRows(text: string): ReadResult {
  const input = text.replace(/^\uFEFF/, "").replace(/\r\n?/g, "\n");
  const separator = detectSeparator(input.replace(/^(?:[ \t]*\n)+/, ""));
  const rows: CsvRow[] = [];
  let cells: string[] = [];
  let field = "";
  let quoted = false;
  let closed = false;
  let line = 1;
  let rowStart = line;

  function endField() {
    cells.push(field.trim());
    field = "";
    closed = false;
  }

  function endRow() {
    endField();
    if (cells.length > 1 || cells[0] !== "")
      rows.push({ cells, line: rowStart });
    cells = [];
  }

  for (let index = 0; index < input.length; index++) {
    const char = input.charAt(index);
    if (quoted) {
      if (char === '"') {
        if (input[index + 1] === '"') {
          field += '"';
          index++;
        } else {
          quoted = false;
          closed = true;
        }
      } else {
        field += char;
        if (char === "\n") line++;
      }
    } else if (char === separator) {
      endField();
    } else if (char === "\n") {
      endRow();
      rowStart = ++line;
    } else if (char === '"' && !closed && field.trim() === "") {
      field = "";
      quoted = true;
    } else if (char === '"' || (closed && char.trim() !== "")) {
      return {
        message: `Row ${line} has a misplaced quote. Put quotes around the whole value or remove the quote.`,
      };
    } else {
      field += char;
    }
  }
  if (quoted)
    return {
      message: `Row ${rowStart} has an open quote. Add a closing quote at the end of that value.`,
    };
  endRow();
  return { rows };
}
