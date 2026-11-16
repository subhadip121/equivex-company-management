import { Badge } from "@/components/ui/badge"
import { Card, CardContent } from "@/components/ui/card"
import {
  Table,
  TableBody,
  TableCell,
  TableFooter,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table"
import { formatDayMonthYear, formatNumber, formatPercent } from "@/lib/format"
import { MULTIPLE_FOLIO_LABEL, type OnePercentOnDateReport } from "@/api/company-reports"

export function OnePercentOnDateSummary({ report }: { report: OnePercentOnDateReport }) {
  const tiles = [
    { label: "As on", value: formatDayMonthYear(report.currentDate) },
    { label: "Share Capital", value: formatNumber(report.shareCapital) },
    { label: "Total Shares", value: formatNumber(report.totalHolding) },
    { label: "% To Equity", value: formatPercent(report.totalEquity) },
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

export function OnePercentOnDateTable({
  report,
  startIndex,
  onOpenFolios,
}: {
  report: OnePercentOnDateReport
  startIndex: number
  /** Called with the row's PAN when it holds several folios. */
  onOpenFolios: (pan: string) => void
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-14 text-center">Sr No</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>FolioNo/DPID-CLID</TableHead>
          <TableHead>Shareholder Name</TableHead>
          {/* <TableHead>PAN</TableHead> */}
          <TableHead className="text-right">Shares</TableHead>
          <TableHead className="text-right">Percentage Capital</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {report.rows.map((row, index) => {
          const hasManyFolios =
            row.clientId.trim().toLowerCase() === MULTIPLE_FOLIO_LABEL.toLowerCase()

          return (
            <TableRow key={`${row.clientId}-${row.pan}-${index}`}>
              <TableCell className="text-center font-mono text-xs text-muted-foreground">
                {startIndex + index}
              </TableCell>

              <TableCell className="max-w-48">
                {row.categoryCode ? (
                  <Badge variant="outline" className="mr-1.5 align-middle font-mono text-[10px]">
                    {row.categoryCode}
                  </Badge>
                ) : null}
                <span className="text-xs text-muted-foreground">{row.categoryName}</span>
              </TableCell>

              <TableCell className="font-mono text-xs whitespace-nowrap">
                {hasManyFolios ? (
                  <button
                    type="button"
                    onClick={() => onOpenFolios(row.pan)}
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {MULTIPLE_FOLIO_LABEL}
                    {row.folioCount ? ` (${row.folioCount})` : null}
                  </button>
                ) : (
                  (row.clientId || row.folioId || "—")
                )}
              </TableCell>

              <TableCell className="max-w-sm whitespace-normal">
                {row.userName || "—"}
              </TableCell>

              

              {/* <TableCell className="font-mono text-xs whitespace-nowrap">
                {row.pan || "—"}
              </TableCell> */}

              

              <TableCell className="text-right tabular-nums">
                {formatNumber(row.presentHolding)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatPercent(row.presentHoldingPercentage)}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>

      <TableFooter>
        <TableRow>
          <TableCell colSpan={5}>Total</TableCell>
          <TableCell className="text-right tabular-nums">
            {formatNumber(report.totalHolding)}
          </TableCell>
          <TableCell className="text-right tabular-nums">
            {formatPercent(report.totalEquity)}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}
