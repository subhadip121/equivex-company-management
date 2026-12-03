import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatNumber, formatPercent, humaniseKey } from "@/lib/format"
import {
  MULTIPLE_FOLIO_LABEL,
  SHARE_HOLDING_KEYS,
  type ShareHoldingReport,
} from "@/api/company-reports"

type ColumnSpec = {
  value: string
  label: string
  numeric?: boolean
  percentage?: boolean
}

function specFor(key: string): ColumnSpec {
  const known = SHARE_HOLDING_KEYS.find((column) => column.value === key)
  if (known) return known
  if (key === "client_id" || key === "folio_dpid_clid") return { value: key, label: "Folio ID" }
  if (key === "user_name" || key === "shareholder_name") return { value: key, label: "Holder name" }
  if (key === "total_pan1") return { value: key, label: "Folio count", numeric: true }
  if (key === "percentage_capital") return { value: key, label: "% To Equity", percentage: true }
  return { value: key, label: humaniseKey(key) }
}

function getFieldValue(row: Record<string, unknown>, key: string): unknown {
  const direct = row[key]
  if (direct !== undefined && direct !== null && direct !== "") return direct

  switch (key) {
    case "folio_id":
      return row.client_id ?? row.folio_dpid_clid
    case "client_id":
    case "folio_dpid_clid":
      return row.folio_id
    case "holder_name":
      return row.shareholder_name ?? row.user_name
    case "shareholder_name":
    case "user_name":
      return row.holder_name
    case "pan1":
      return row.pan ?? row.Pan1 ?? row.PAN1
    case "pan":
      return row.pan1 ?? row.Pan1 ?? row.PAN1
    case "folio_count":
      return row.total_pan1
    case "total_pan1":
      return row.folio_count
    case "category":
      return row.category_name
    case "category_name":
      return row.category
    case "percentage":
      return row.percentage_capital
    case "percentage_capital":
      return row.percentage
    default:
      return direct
  }
}

export function ShareHoldingSummary({ report }: { report: ShareHoldingReport }) {
  const tiles = [
    { label: "Share Capital", value: formatNumber(report.shareCapital) },
    { label: "Top Range", value: formatNumber(report.range) },
    { label: "Total Shares", value: formatNumber(report.totalTopShares) },
    { label: "% To Equity", value: formatPercent(report.totalPercentage) },
  ]

  return (
    <Card className="mb-3 py-0">
      <CardContent className="grid grid-cols-2 divide-border p-0 sm:grid-cols-4 sm:divide-x">
        {tiles.map((tile) => (
          <div key={tile.label} className="px-4 py-3">
            <p className="truncate text-xs text-muted-foreground">{tile.label}</p>
            <p className="truncate text-lg font-semibold tracking-tight tabular-nums">
              {tile.value}
            </p>
          </div>
        ))}
      </CardContent>
    </Card>
  )
}

/** Columns follow the keys that were requested, in that order. */
export function ShareHoldingTable({
  report,
  keys,
  startIndex,
  onOpenFolios,
}: {
  report: ShareHoldingReport
  keys: string[]
  startIndex: number
  /** Called with the row's PAN when its folio cell is clicked. */
  onOpenFolios: (pan: string) => void
}) {
  const columns = keys.map(specFor)

  function render(column: ColumnSpec, value: unknown) {
    if (value === null || value === undefined || value === "") return "—"
    if (column.percentage) return formatPercent(Number(value))
    if (column.numeric) return formatNumber(Number(value))
    return String(value)
  }

  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-12 text-right">#</TableHead>
          {columns.map((column) => (
            <TableHead
              key={column.value}
              className={column.numeric || column.percentage ? "text-right" : undefined}
            >
              {column.label}
            </TableHead>
          ))}
        </TableRow>
      </TableHeader>

      <TableBody>
        {report.rows.map((row, index) => (
          <TableRow key={index}>
            <TableCell className="text-right text-muted-foreground tabular-nums">
              {row.sr_no ? Number(row.sr_no) : startIndex + index}
            </TableCell>
            {columns.map((column) => {
              const value = getFieldValue(row, column.value)
              // A folio of "Multiple Folio ID" means the holder has several,
              // so the cell opens them in a dialog. Matched loosely, so
              // stray spacing or casing from the API still counts.
              const isMultipleFolio =
                (column.value === "folio_id" ||
                  column.value === "client_id" ||
                  column.value === "folio_dpid_clid") &&
                String(value ?? "")
                  .trim()
                  .toLowerCase() === MULTIPLE_FOLIO_LABEL.toLowerCase()
              // The PAN may come back under any of these spellings.
              const pan = String(row.pan1 ?? row.pan ?? row.Pan1 ?? row.PAN1 ?? "").trim()

              return (
                <TableCell
                  key={column.value}
                  className={
                    column.numeric || column.percentage
                      ? "text-right tabular-nums"
                      : "max-w-56 truncate"
                  }
                >
                  {isMultipleFolio ? (
                    <button
                      type="button"
                      onClick={() => onOpenFolios(pan)}
                      className="font-medium text-primary underline-offset-4 hover:underline"
                    >
                      {MULTIPLE_FOLIO_LABEL}
                    </button>
                  ) : (
                    render(column, value)
                  )}
                </TableCell>
              )
            })}
          </TableRow>
        ))}
      </TableBody>
    </Table>
  )
}
