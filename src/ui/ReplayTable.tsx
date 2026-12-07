import { useId, useState } from "react";
import { ChevronDown, CircleX, Table2 } from "lucide-react";
import type { ReplayResult } from "../engine/replayTypes";
import { formatMoney, formatTime } from "../lib/formatReplay";
import { Button } from "./components/button";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "./components/table";

import styles from "./ReplayTable.module.scss";

const pageSize = 50;
const fullDate = new Intl.DateTimeFormat("en-GB", {
  day: "numeric",
  month: "short",
  year: "numeric",
  timeZone: "UTC",
});

export function ReplayTable({ result }: { result: ReplayResult }) {
  const id = useId();
  const [open, setOpen] = useState(false);
  const [requestedPage, setRequestedPage] = useState(0);
  const { points, firstBreachIndex } = result;
  const totalPages = Math.ceil(points.length / pageSize);
  const page = Math.min(requestedPage, totalPages - 1);
  const start = page * pageSize;
  return (
    <div className={styles.details}>
      <Button
        type="button"
        variant="ghost"
        className={styles.toggle}
        aria-expanded={open}
        aria-controls={id}
        onClick={() => setOpen(!open)}
      >
        <Table2 size={15} aria-hidden="true" /> View numbers
        <ChevronDown size={15} aria-hidden="true" />
      </Button>
      <div id={id} hidden={!open}>
        {open && (
          <>
            <Table
              className={styles.table}
              aria-label="Recorded balances and loss limits, in UTC"
            >
              <TableHeader>
                <TableRow>
                  <TableHead scope="col">Date and time (UTC)</TableHead>
                  <TableHead scope="col">Balance</TableHead>
                  <TableHead scope="col">Loss limit</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {points.slice(start, start + pageSize).map((point, index) => (
                  <TableRow key={start + index}>
                    <TableCell>
                      <time dateTime={new Date(point.time).toISOString()}>
                        {fullDate.format(point.time)}{" "}
                        <span>{formatTime(point.time)}</span>
                      </time>
                      {start + index === firstBreachIndex && (
                        <span className={styles.breach}>
                          <CircleX size={12} /> First breach
                        </span>
                      )}
                    </TableCell>
                    <TableCell>{formatMoney(point.balanceCents)}</TableCell>
                    <TableCell>{formatMoney(point.floorCents)}</TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
            {totalPages > 1 && (
              <div className={styles.pages}>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={page === 0}
                  onClick={() => setRequestedPage(page - 1)}
                >
                  Previous
                </Button>
                <span aria-live="polite">
                  {page + 1} of {totalPages}
                </span>
                <Button
                  type="button"
                  variant="ghost"
                  disabled={page + 1 >= totalPages}
                  onClick={() => setRequestedPage(page + 1)}
                >
                  Next
                </Button>
              </div>
            )}
          </>
        )}
      </div>
    </div>
  );
}
