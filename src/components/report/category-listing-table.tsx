import { Fragment } from "react"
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
import type { CategoryListingReport } from "@/api/company-reports"

export function CategoryListingSummary({ report }: { report: CategoryListingReport }) {
  const tiles = [
    { label: "As on", value: formatDayMonthYear(report.uploadDate) },
    { label: "Share Capital", value: formatNumber(report.shareCapital) },
    { label: "Total Shares", value: formatNumber(report.totalShares) },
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

export function CategoryListingTable({ report }: { report: CategoryListingReport }) {
  return (
    <Table>
      <TableHeader>
        <TableRow>
          <TableHead className="w-14 text-right">Sr. No.</TableHead>
          <TableHead>Category</TableHead>
          <TableHead>FolioNo/DPID-CLID</TableHead>
          <TableHead>Shareholder Name</TableHead>
          <TableHead className="text-right">Shares</TableHead>
          <TableHead className="text-right">Percentage Capital</TableHead>
        </TableRow>
      </TableHeader>

      <TableBody>
        {report.rows.map((row, index) => {
          // The listing is grouped by category, so each one is announced
          // once rather than repeated on every line.
          const startsCategory = index === 0 || report.rows[index - 1].category !== row.category

          return (
            <Fragment key={`${row.parentId}-${row.folio}-${row.srNo}`}>
              {/* {startsCategory ? (
                <TableRow className="bg-muted/40 hover:bg-muted/40">
                  <TableCell colSpan={5} className="text-xs font-semibold tracking-wide uppercase">
                    {row.category || "Uncategorised"}
                  </TableCell>
                </TableRow>
              ) : null} */}

              <TableRow>
                <TableCell className="text-right text-muted-foreground tabular-nums">
                  {row.srNo}
                </TableCell>
                <TableCell className="font-mono text-xs whitespace-nowrap text-xs text-muted-foreground">
                  {row.category || "Uncategorised"}
                </TableCell>
                <TableCell className="font-mono text-xs whitespace-nowrap">
                  {row.folio || "—"}
                </TableCell>
                <TableCell className="max-w-xl whitespace-normal">{row.name || "—"}</TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatNumber(row.shares)}
                </TableCell>
                <TableCell className="text-right tabular-nums">
                  {formatPercent(row.percentageCapital)}
                </TableCell>
              </TableRow>
            </Fragment>
          )
        })}
      </TableBody>

      <TableFooter>
        <TableRow>
          <TableCell colSpan={3}>Total</TableCell>
          <TableCell className="text-right tabular-nums">
            {formatNumber(report.totalShares)}
          </TableCell>
          <TableCell className="text-right tabular-nums">
            {formatPercent(report.totalPercentage)}
          </TableCell>
        </TableRow>
      </TableFooter>
    </Table>
  )
}
