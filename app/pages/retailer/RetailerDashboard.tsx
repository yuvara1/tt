import * as React from "react";
import { Wheat, Gavel, ShoppingBag, IndianRupee } from "lucide-react";
import { StatCard } from "../../components/StatCard";
import { useChartTheme } from "../../components/chartTheme";
import api from "../../services/api";
import {
  extractList,
  getCurrentUserId,
  pickNumberValue,
  pickStringValue,
} from "../../services/responseHelpers";
import {
  PieChart,
  Pie,
  Cell,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  LineChart,
  Line,
  XAxis,
  YAxis,
  CartesianGrid,
} from "recharts";

const MONTHS = [
  "Jan",
  "Feb",
  "Mar",
  "Apr",
  "May",
  "Jun",
  "Jul",
  "Aug",
  "Sep",
  "Oct",
  "Nov",
  "Dec",
];

function getMonthName(value: string): string {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) return "";
  return MONTHS[date.getMonth()];
}

export function RetailerDashboard() {
  const chart = useChartTheme();
  const [displayName, setDisplayName] = React.useState("Retailer");
  const [availableCrops, setAvailableCrops] = React.useState(0);
  const [activeBids, setActiveBids] = React.useState(0);
  const [totalOrders, setTotalOrders] = React.useState(0);
  const [totalSpent, setTotalSpent] = React.useState(0);
  const [bidStatusData, setBidStatusData] = React.useState<
    { name: string; value: number; color: string }[]
  >([]);
  const [spendingData, setSpendingData] = React.useState<
    { month: string; spent: number }[]
  >([]);

  React.useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        const profileResponse = await api.get<unknown>("/auth/me");
        const userId = getCurrentUserId(profileResponse);
        const profile = profileResponse as Record<string, unknown>;
        const name = pickStringValue(profile, [
          "name",
          "fullName",
          "displayName",
          "username",
        ]);

        const [cropsResponse, bidsResponse, ordersResponse] = await Promise.all(
          [
            api.get<unknown>("/crop-batches"),
            userId
              ? api.get<unknown>(`/bids/retailer/${userId}`)
              : Promise.resolve([]),
            userId
              ? api.get<unknown>(`/orders/retailer/${userId}`)
              : Promise.resolve([]),
          ],
        );

        const crops = extractList<Record<string, unknown>>(cropsResponse);
        const bids = extractList<Record<string, unknown>>(bidsResponse);
        const orders = extractList<Record<string, unknown>>(ordersResponse);

        const bidCounts = bids.reduce<Record<string, number>>(
          (accumulator, bid) => {
            const status =
              pickStringValue(bid, ["status", "bidStatus"]).toLowerCase() ||
              "pending";
            accumulator[status] = (accumulator[status] ?? 0) + 1;
            return accumulator;
          },
          {},
        );

        const monthlySpend = orders.reduce<Record<string, number>>(
          (accumulator, order) => {
            const month = getMonthName(
              pickStringValue(order, ["date", "createdAt", "orderDate"]),
            );
            if (!month) return accumulator;
            accumulator[month] =
              (accumulator[month] ?? 0) +
              pickNumberValue(order, ["amount", "totalAmount", "price"]);
            return accumulator;
          },
          {},
        );

        if (!cancelled) {
          setDisplayName(name || "Retailer");
          setAvailableCrops(
            crops.filter(
              (crop) =>
                pickStringValue(crop, [
                  "status",
                  "cropStatus",
                  "state",
                ]).toUpperCase() === "AVAILABLE",
            ).length,
          );
          setActiveBids(
            bids.filter(
              (bid) =>
                pickStringValue(bid, ["status", "bidStatus"]).toUpperCase() ===
                "PENDING",
            ).length,
          );
          setTotalOrders(orders.length);
          setTotalSpent(
            orders.reduce(
              (sum, order) =>
                sum +
                pickNumberValue(order, ["amount", "totalAmount", "price"]),
              0,
            ),
          );
          setBidStatusData(
            [
              {
                name: "Accepted",
                value: bidCounts.accepted ?? 0,
                color: "#16a34a",
              },
              {
                name: "Pending",
                value: bidCounts.pending ?? 0,
                color: "#a67c3d",
              },
              {
                name: "Rejected",
                value: bidCounts.rejected ?? 0,
                color: "#b91c1c",
              },
            ].filter((entry) => entry.value > 0),
          );
          setSpendingData(
            MONTHS.filter((month) => month in monthlySpend).map((month) => ({
              month,
              spent: monthlySpend[month],
            })),
          );
        }
      } catch {
        if (!cancelled) {
          setDisplayName("Retailer");
          setAvailableCrops(0);
          setActiveBids(0);
          setTotalOrders(0);
          setTotalSpent(0);
          setBidStatusData([]);
          setSpendingData([]);
        }
      }
    };

    loadDashboard();

    return () => {
      cancelled = true;
    };
  }, []);

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-[var(--text-primary)]">
          Welcome back, {displayName}
        </h1>
        <p className="text-[var(--text-secondary)] mt-1">
          Here is your sourcing overview.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Available Crops"
          value={availableCrops}
          icon={Wheat}
          variant="green"
        />
        <StatCard
          title="Active Bids"
          value={activeBids}
          icon={Gavel}
          variant="amber"
        />
        <StatCard
          title="Total Orders"
          value={totalOrders}
          icon={ShoppingBag}
          variant="blue"
        />
        <StatCard
          title="Total Spent"
          value={`₹${totalSpent.toLocaleString("en-IN")}`}
          icon={IndianRupee}
          variant="purple"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-[14px] p-6 shadow-sm flex flex-col">
          <h3 className="text-lg font-semibold mb-6 text-[var(--text-primary)]">
            Bid Status Distribution
          </h3>
          <div className="flex-1 min-h-[300px] flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart id="bid-status-chart">
                <Pie
                  data={bidStatusData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {bidStatusData.map((entry, index) => (
                    <Cell key={`cell-${index}`} fill={entry.color} />
                  ))}
                </Pie>
                <RechartsTooltip
                  contentStyle={chart.tooltipStyle}
                  itemStyle={chart.tooltipItemStyle}
                  labelStyle={chart.tooltipLabelStyle}
                />
              </PieChart>
            </ResponsiveContainer>
            <div className="absolute inset-0 flex flex-col items-center justify-center pointer-events-none">
              <span className="text-3xl font-display font-bold text-[var(--text-primary)]">
                {activeBids +
                  bidStatusData
                    .filter((entry) => entry.name !== "Pending")
                    .reduce((sum, entry) => sum + entry.value, 0)}
              </span>
              <span className="text-sm text-[var(--text-secondary)]">
                Total Bids
              </span>
            </div>
          </div>
        </div>

        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-[14px] p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-6 text-[var(--text-primary)]">
            Spending Trend
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={spendingData} id="spending-trend-chart">
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={chart.gridStroke}
                />
                <XAxis
                  dataKey="month"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: chart.tickColor }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: chart.tickColor }}
                  tickFormatter={(v) => `₹${v / 1000}k`}
                />
                <RechartsTooltip
                  contentStyle={chart.tooltipStyle}
                  itemStyle={chart.tooltipItemStyle}
                  labelStyle={chart.tooltipLabelStyle}
                  formatter={(value: number) => [
                    `₹${value.toLocaleString("en-IN")}`,
                    "Spent",
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="spent"
                  stroke="#3b82f6"
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    fill: "#3b82f6",
                    strokeWidth: 2,
                    stroke: chart.dotStroke,
                  }}
                  activeDot={{ r: 6 }}
                />
              </LineChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
