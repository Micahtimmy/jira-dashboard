# Team Contribution Dashboard

A production-grade JIRA analytics web application that provides clear, defensible team contribution metrics. Select any JIRA project or board, choose a date window and priority filters, and instantly see who did what, whether it was delivered on time, and where the risks are.

The key design principle is transparency: every number shown is traceable back to a raw JIRA issue, every metric has an inline explanation, and nothing requires a separate explanation document. Anyone who looks at this dashboard for 30 seconds should understand team performance with zero ambiguity.

## Prerequisites

- Node.js 18+ 
- A JIRA Cloud account with API token access
- Access to the projects/boards you want to analyze

## Setup Instructions

1. **Clone the repository and install dependencies**
   ```bash
   cd jira-dashboard
   npm install
   ```

2. **Configure JIRA credentials**
   
   Create a `.env.local` file in the project root:
   ```
   JIRA_BASE_URL=https://yourcompany.atlassian.net
   JIRA_EMAIL=your@email.com
   JIRA_API_TOKEN=your_api_token_here
   NEXT_PUBLIC_APP_NAME=Team Contribution Dashboard
   ```

3. **Get a JIRA API Token**
   
   Visit [Atlassian API Token Management](https://id.atlassian.com/manage-profile/security/api-tokens) and:
   - Click "Create API token"
   - Give it a label (e.g., "Team Dashboard")
   - Copy the token and paste it into `.env.local`

4. **Run the development server**
   ```bash
   npm run dev
   ```

5. **Open the dashboard**
   
   Navigate to [http://localhost:3000](http://localhost:3000)

## How to Use

1. **Select a Project** — Choose from any JIRA project you have access to
2. **Select a Board/Team (Optional)** — Filter to a specific Scrum or Kanban board to focus on a particular team
3. **Set Date Range** — Use presets (7/14/30/60/90 days) or custom range
4. **Select Priorities** — Filter by priority levels from your JIRA instance (dynamically loaded)
5. **Generate Report** — Click to fetch and analyze data

## How JQL Queries Are Constructed

The dashboard builds JQL queries based on your selections:

- **Base filter**: `status = Done` (only completed tasks)
- **Project filter**: `project = "PROJECT_KEY"`
- **Date filter**: `resolutiondate >= "YYYY-MM-DD" AND resolutiondate <= "YYYY-MM-DD"`
- **Priority filter**: `priority IN ("High", "Medium", ...)` (based on your JIRA's priority scheme)
- **Board filter**: When a board is selected, queries are routed through the Agile API to respect board scope

You can always see the exact JQL being used by expanding "Query Preview" in the filter panel.

## How Metrics Are Calculated

| Metric | Calculation |
|--------|-------------|
| **Weighted Score** | Sum of task weights based on priority. Priority weights are assigned based on your JIRA's priority scheme (higher = more weight). |
| **On-Time Rate** | Percentage of tasks completed by or before their JIRA due date. **Only tasks WITH a due date are counted** in this calculation. |
| **Late Count** | Number of tasks resolved AFTER their due date. |
| **Avg Delay** | Average number of calendar days after the due date that late tasks were resolved. |
| **No Due Date** | Tasks completed but with no due date recorded in JIRA. These cannot be assessed for timeliness and are tracked separately. |
| **High Priority** | Count of tasks with priority levels that include "high", "critical", "urgent", or "blocker" in their name. |

### Risk Flags

The dashboard automatically generates risk flags based on patterns:

- **HIGH_LATE_RATE** (Critical): On-time rate below 50% with 3+ tasks
- **CONSISTENTLY_LATE** (Warning): More than 5 late tasks and on-time rate below 70%
- **ALL_TASKS_MISSING_DUE_DATE** (Warning): 100% of tasks have no due date
- **LOW_OUTPUT** (Warning): Fewer than 2 tasks completed
- **ZERO_HIGH_PRIORITY** (Warning): No high-priority tasks with 5+ total tasks

## Known Limitations

1. **Caching**: API responses are cached for 5 minutes (issues) to 1 hour (projects/boards) to reduce JIRA API calls
2. **Issue Limit**: Maximum 1000 issues per query to avoid performance issues
3. **Due Date Dependency**: On-time rate can only be calculated for tasks with due dates set in JIRA
4. **Board API**: Board filtering requires JIRA Agile API access; if unavailable, use project-level filtering
5. **Priority Scheme**: Priority weights are inferred from names; for best results, use standard JIRA priority names
6. **Story Points**: Custom field `customfield_10016` is used for story points (Atlassian default); may need adjustment for your instance

## Development

```bash
npm run dev          # Start development server
npm run build        # Production build
npm run lint         # Run ESLint
npm run type-check   # TypeScript type checking
npm run format       # Format with Prettier
```

## Tech Stack

- **Framework**: Next.js 14 (App Router)
- **Language**: TypeScript
- **Styling**: Tailwind CSS
- **Data Fetching**: TanStack Query (React Query)
- **Charts**: Recharts
- **UI Components**: Radix UI primitives
- **Validation**: Zod
- **Date Handling**: date-fns
