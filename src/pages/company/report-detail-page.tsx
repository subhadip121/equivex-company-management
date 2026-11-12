import { ArrowLeft, Construction } from "lucide-react"
import { Link, Navigate, useNavigate, useParams } from "react-router-dom"
import { PageHeader } from "@/components/layout/page-header"
import { Button } from "@/components/ui/button"
import { Card, CardContent } from "@/components/ui/card"
import {
  Select,
  SelectContent,
  SelectGroup,
  SelectItem,
  SelectLabel,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select"
import { REPORT_GROUPS, findReport } from "@/lib/company-reports"
import { BenposeDetailsReport } from "@/pages/company/reports/benpose-details"
import { ConsolidatedChangeInShareholdingReport } from "@/pages/company/reports/consolidated-change-in-shareholding"
import { ConsolidatedShareholdingPatternReport } from "@/pages/company/reports/consolidated-shareholding-pattern"
import { DistributionByNotionalValueReport } from "@/pages/company/reports/distribution-by-notional-value"
import { DistributionByShareHoldingReport } from "@/pages/company/reports/distribution-by-share-holding"
import { LockInSharesSummaryReport } from "@/pages/company/reports/lock-in-shares-summary"
import { OnePercentOnDateReport } from "@/pages/company/reports/one-percent-on-date"
import { OnePercentShareholdersReport } from "@/pages/company/reports/one-percent-shareholders"
import { PledgeSharesSummaryReport } from "@/pages/company/reports/pledge-shares-summary"
import { SearchReport } from "@/pages/company/reports/search"
import { ShareHoldingReport } from "@/pages/company/reports/share-holding"
import { ShareholderCategoryWiseListingReport } from "@/pages/company/reports/shareholder-category-wise-listing"
import { SummaryOfShareholdingReport } from "@/pages/company/reports/summary-of-shareholding"
import { TopHundredComparisonReport } from "@/pages/company/reports/top-hundred-comparison"
import { TopShareholdersReport } from "@/pages/company/reports/top-shareholders"

/** Reports that are built. Anything absent shows the pending notice. */
const REPORT_SCREENS: Record<string, () => React.ReactElement> = {
  "consolidated-shareholding-pattern": ConsolidatedShareholdingPatternReport,
  "consolidated-change-in-shareholding-pattern": ConsolidatedChangeInShareholdingReport,
  "summary-of-shareholding": SummaryOfShareholdingReport,
  "top-shareholders": TopShareholdersReport,
  "movement-of-shareholders-above-one-percent": OnePercentShareholdersReport,
  "one-percent-and-above-shareholders-holding": OnePercentOnDateReport,
  "distribution-by-share-holding": DistributionByShareHoldingReport,
  "distribution-by-notional-value": DistributionByNotionalValueReport,
  "top-100-comparison-two-weeks": TopHundredComparisonReport,
  "lock-in-shares-summary": LockInSharesSummaryReport,
  "share-holding": ShareHoldingReport,
  "shareholder-category-wise-listing": ShareholderCategoryWiseListingReport,
  search: SearchReport,
  "benpose-details": BenposeDetailsReport,
  "pledge-shares-summary": PledgeSharesSummaryReport,
}

export function CompanyReportDetailPage() {
  const { reportSlug } = useParams()
  const navigate = useNavigate()
  const report = findReport(reportSlug)

  // An unknown slug goes back to the hub rather than showing an empty shell.
  if (!report) return <Navigate to="/reports" replace />

  const Screen = REPORT_SCREENS[report.slug]

  return (
    <>
      <Button asChild variant="ghost" size="xs" className="mb-1 -ml-2 gap-1.5">
        <Link to="/reports">
          <ArrowLeft className="size-3.5" />
          All reports
        </Link>
      </Button>

      <PageHeader
        // The description repeats the hub card, so it is dropped here to
        // bring the data further up the page.
        className="mb-4"
        title={report.title}
        action={
          <Select value={report.slug} onValueChange={(slug) => navigate(`/reports/${slug}`)}>
            <SelectTrigger className="w-full sm:w-72" aria-label="Switch report">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {REPORT_GROUPS.map((group) => (
                <SelectGroup key={group.label}>
                  <SelectLabel>{group.label}</SelectLabel>
                  {group.reports.map((entry) => (
                    <SelectItem key={entry.slug} value={entry.slug}>
                      {entry.title}
                    </SelectItem>
                  ))}
                </SelectGroup>
              ))}
            </SelectContent>
          </Select>
        }
      />

      {Screen ? (
        <Screen />
      ) : (
        <Card>
          <CardContent className="flex flex-col items-center justify-center gap-3 py-16 text-center">
            <div className="rounded-full bg-muted p-3">
              <Construction className="size-6 text-muted-foreground" />
            </div>
            <p className="text-sm font-medium">This report is not built yet</p>
            <p className="max-w-sm text-sm text-muted-foreground">
              The screen is wired up and waiting for its endpoint.
            </p>
          </CardContent>
        </Card>
      )}
    </>
  )
}
