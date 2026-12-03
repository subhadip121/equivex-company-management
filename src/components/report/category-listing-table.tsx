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
import { MULTIPLE_FOLIO_LABEL, type CategoryListingReport } from "@/api/company-reports"

export function CategoryListingSummary({ report }: { report: CategoryListingReport }) {
  const tiles = [
    { label: "As on", value: formatDayMonthYear(report.uploadDate) },
    { label: "Share Capital", value: formatNumber(report.shareCapital) },
    { label: "Total Holders", value: formatNumber(report.totalRecords) },
    { label: "Total Shares", value: formatNumber(report.totalShares) },
    { label: "% To Equity", value: formatPercent(report.totalPercentage) },
  ]

  return (
    <div className="mb-3 space-y-3">
      <Card className="py-0">
        <CardContent className="grid grid-cols-2 divide-border p-0 sm:grid-cols-5 sm:divide-x">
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

      {report.categoriesSummary && report.categoriesSummary.length > 0 ? (
        <Card className="overflow-hidden py-0">
          <div className="border-b bg-muted/40 px-4 py-2 text-xs font-semibold uppercase tracking-wider text-muted-foreground">
            Category-wise Summary
          </div>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Category</TableHead>
                <TableHead className="text-right">Holders</TableHead>
                <TableHead className="text-right">Shares</TableHead>
                <TableHead className="text-right">% To Equity</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {report.categoriesSummary.map((item) => (
                <TableRow key={item.category}>
                  <TableCell className="text-xs font-medium">
                    {item.categoryName || item.category}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-xs">
                    {formatNumber(item.holders)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-xs">
                    {formatNumber(item.shares)}
                  </TableCell>
                  <TableCell className="text-right tabular-nums text-xs">
                    {formatPercent(item.percentage)}
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </Card>
      ) : null}
    </div>
  )
}

export function CategoryListingTable({
  report,
  onOpenFolios,
}: {
  report: CategoryListingReport
  onOpenFolios?: (pan: string) => void
}) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-14 text-right">Sr. No.</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>FolioNo/DPID-CLID</TableHead>
          <TableHead>Shareholder Name</TableHead>
          <TableHead>PAN</TableHead>
          <TableHead className="text-right">Shares</TableHead>
          <TableHead className="text-right">Percentage Capital</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {report.rows.map((row, index) => {
          const hasManyFolios =
            row.clientId.trim().toLowerCase() === MULTIPLE_FOLIO_LABEL.toLowerCase() ||
            row.totalPan1 > 1

          return (
            <TableRow key={`${row.srNo}-${row.clientId}-${row.pan}-${index}`}>
              <TableCell className="text-right text-muted-foreground tabular-nums">
                {row.srNo}
              </TableCell>
              <TableCell className="max-w-56 whitespace-normal text-xs text-muted-foreground">
                <span>{row.categoryName || row.category || "Uncategorised"}</span>
              </TableCell>
              <TableCell className="font-mono text-xs whitespace-nowrap">
                {hasManyFolios && onOpenFolios && row.pan ? (
                  <button
                    type="button"
                    onClick={() => onOpenFolios(row.pan)}
                    className="font-medium text-primary underline-offset-4 hover:underline"
                  >
                    {MULTIPLE_FOLIO_LABEL}
                    {row.totalPan1 > 1 ? ` (${row.totalPan1})` : null}
                  </button>
                ) : (
                  row.folio || row.clientId || "—"
                )}
              </TableCell>
              <TableCell className="max-w-xl whitespace-normal">
                {row.name || row.userName || "—"}
              </TableCell>
              <TableCell className="font-mono text-xs whitespace-nowrap text-muted-foreground">
                {row.pan || "—"}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatNumber(row.shares)}
              </TableCell>
              <TableCell className="text-right tabular-nums">
                {formatPercent(row.percentageCapital ?? row.percentage)}
              </TableCell>
            </TableRow>
          )
        })}
      </TableBody>

      <TableFooter>
        <TableRow>
          <TableCell colSpan={5} className="font-semibold">
            Total
          </TableCell>
          <TableCell className="text-right font-semibold tabular-nums">
            {formatNumber(report.totalShares)}
          </TableCell>
          <TableCell className="text-right font-semibold tabular-nums">
            {formatPercent(report.totalPercentage)}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}
