import * as React from "react";
import { Wheat, Gavel, ShoppingBag, IndianRupee, Download } from "lucide-react";
import { StatCard } from "../../components/StatCard";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { useChartTheme } from "../../components/chartTheme";
import api from "../../services/api";
import {
  extractList,
  getCurrentUserId,
  pickNumberValue,
  pickStringValue,
} from "../../services/responseHelpers";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip,
  ResponsiveContainer,
  LineChart,
  Line,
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

export function FarmerDashboard() {
  const chart = useChartTheme();
  const [displayName, setDisplayName] = React.useState("Farmer");
  const [totalCrops, setTotalCrops] = React.useState(0);
  const [activeBids, setActiveBids] = React.useState(0);
  const [totalOrders, setTotalOrders] = React.useState(0);
  const [revenue, setRevenue] = React.useState(0);
  const [cropData, setCropData] = React.useState<
    { name: string; value: number }[]
  >([]);
  const [revenueData, setRevenueData] = React.useState<
    { month: string; revenue: number }[]
  >([]);
  const [recentOrders, setRecentOrders] = React.useState<
    Array<{
      id: string;
      crop: string;
      amount: number;
      status: string;
      invoice: boolean;
    }>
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

        const [cropsResponse, ordersResponse] = await Promise.all([
          userId
            ? api.get<unknown>(`/crop-batches/farmer/${userId}`)
            : Promise.resolve([]),
          userId
            ? api.get<unknown>(`/orders/farmer/${userId}`)
            : Promise.resolve([]),
        ]);

        const crops = extractList<Record<string, unknown>>(cropsResponse);
        const orders = extractList<Record<string, unknown>>(ordersResponse);

        const bidsByStatus = await Promise.all(
          crops.map(async (crop, cropIndex) => {
            const cropId =
              pickStringValue(crop, ["id", "cropBatchId"]) || String(cropIndex);
            const response = await api.get<unknown>(`/bids/crop/${cropId}`);
            return extractList<Record<string, unknown>>(response);
          }),
        );
        const bids = bidsByStatus.flat();

        const cropStatusCounts = crops.reduce<Record<string, number>>(
          (accumulator, crop) => {
            const status =
              pickStringValue(crop, [
                "status",
                "cropStatus",
                "state",
              ]).toLowerCase() || "available";
            accumulator[status] = (accumulator[status] ?? 0) + 1;
            return accumulator;
          },
          {},
        );

        const monthlyRevenue = orders.reduce<Record<string, number>>(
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
          setDisplayName(name || "Farmer");
          setTotalCrops(crops.length);
          setActiveBids(
            bids.filter(
              (bid) =>
                pickStringValue(bid, ["status", "bidStatus"]).toUpperCase() ===
                "PENDING",
            ).length,
          );
          setTotalOrders(orders.length);
          setRevenue(
            orders.reduce(
              (sum, order) =>
                sum +
                pickNumberValue(order, ["amount", "totalAmount", "price"]),
              0,
            ),
          );
          setCropData(
            [
              { name: "Available", value: cropStatusCounts.available ?? 0 },
              {
                name: "Bidding",
                value:
                  cropStatusCounts.bidding ?? cropStatusCounts.pending ?? 0,
              },
              { name: "Sold", value: cropStatusCounts.sold ?? 0 },
            ].filter((entry) => entry.value > 0),
          );
          setRevenueData(
            MONTHS.filter((month) => month in monthlyRevenue).map((month) => ({
              month,
              revenue: monthlyRevenue[month],
            })),
          );
          setRecentOrders(
            orders.slice(0, 3).map((order, index) => ({
              id:
                pickStringValue(order, ["id", "orderNo", "orderId"]) ||
                `ORDER-${index + 1}`,
              crop: pickStringValue(order, ["crop", "cropName", "productName"]),
              amount: pickNumberValue(order, [
                "amount",
                "totalAmount",
                "price",
              ]),
              status: pickStringValue(order, ["status", "orderStatus"]),
              invoice: Boolean(
                (order as Record<string, unknown>).invoice ??
                (order as Record<string, unknown>).hasInvoice,
              ),
            })),
          );
        }
      } catch {
        if (!cancelled) {
          setDisplayName("Farmer");
          setTotalCrops(0);
          setActiveBids(0);
          setTotalOrders(0);
          setRevenue(0);
          setCropData([]);
          setRevenueData([]);
          setRecentOrders([]);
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
          Welcome, {displayName}
        </h1>
        <p className="text-[var(--text-secondary)] mt-1">
          Here's what's happening with your farm today.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Crops"
          value={totalCrops}
          icon={Wheat}
          variant="green"
          trend={{ value: 12, isUp: true }}
        />
        <StatCard
          title="Active Bids"
          value={activeBids}
          icon={Gavel}
          variant="blue"
          trend={{ value: 8, isUp: false }}
        />
        <StatCard
          title="Total Orders"
          value={totalOrders}
          icon={ShoppingBag}
          variant="purple"
        />
        <StatCard
          title="Revenue"
          value={`₹${revenue.toLocaleString("en-IN")}`}
          icon={IndianRupee}
          variant="amber"
          trend={{ value: 24, isUp: true }}
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-[14px] p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-6 text-[var(--text-primary)]">
            Crop Status Overview
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={cropData} id="crop-status-chart">
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={chart.gridStroke}
                />
                <XAxis
                  dataKey="name"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: chart.tickColor }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: chart.tickColor }}
                />
                <Tooltip
                  cursor={{ fill: chart.cursorFill }}
                  contentStyle={chart.tooltipStyle}
                  itemStyle={chart.tooltipItemStyle}
                  labelStyle={chart.tooltipLabelStyle}
                />
                <Bar
                  dataKey="value"
                  fill="#16a34a"
                  radius={[4, 4, 0, 0]}
                  barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>

        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-[14px] p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-6 text-[var(--text-primary)]">
            Revenue Trend
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <LineChart data={revenueData} id="revenue-trend-chart">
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
                />
                <Tooltip
                  contentStyle={chart.tooltipStyle}
                  itemStyle={chart.tooltipItemStyle}
                  labelStyle={chart.tooltipLabelStyle}
                  formatter={(value: number) => [
                    `₹${value.toLocaleString("en-IN")}`,
                    "Revenue",
                  ]}
                />
                <Line
                  type="monotone"
                  dataKey="revenue"
                  stroke="#16a34a"
                  strokeWidth={3}
                  dot={{
                    r: 4,
                    fill: "#16a34a",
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

      <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-[14px] p-6 shadow-sm overflow-hidden">
        <div className="flex justify-between items-center mb-6">
          <h3 className="text-lg font-semibold text-[var(--text-primary)]">
            Recent Orders
          </h3>
          <Button variant="ghost" size="sm">
            View All
          </Button>
        </div>
        <div className="overflow-x-auto">
          <table className="w-full text-sm text-left">
            <thead className="text-xs text-green-800 uppercase bg-green-50 dark:bg-green-900/20 dark:text-green-400 border-b border-[var(--card-border)]">
              <tr>
                <th className="px-4 py-3 font-semibold rounded-tl-lg">
                  Order ID
                </th>
                <th className="px-4 py-3 font-semibold">Crop</th>
                <th className="px-4 py-3 font-semibold">Amount</th>
                <th className="px-4 py-3 font-semibold">Status</th>
                <th className="px-4 py-3 font-semibold rounded-tr-lg">
                  Invoice
                </th>
              </tr>
            </thead>
            <tbody>
              {recentOrders.map((order, i) => (
                <tr
                  key={order.id}
                  className="border-b border-[var(--card-border)] hover:bg-gray-50 dark:hover:bg-gray-800/50 transition-colors"
                >
                  <td className="px-4 py-3 font-mono font-medium">
                    {order.id}
                  </td>
                  <td className="px-4 py-3 text-[var(--text-primary)]">
                    {order.crop}
                  </td>
                  <td className="px-4 py-3 font-mono text-green-600 font-semibold">
                    ₹{order.amount.toLocaleString("en-IN")}
                  </td>
                  <td className="px-4 py-3">
                    <Badge
                      variant={
                        order.status === "COMPLETED"
                          ? "available"
                          : order.status === "SHIPPED"
                            ? "shipped"
                            : "closed"
                      }
                    >
                      {order.status}
                    </Badge>
                  </td>
                  <td className="px-4 py-3">
                    {order.invoice && (
                      <Button variant="ghost" size="sm" className="h-8 w-8 p-0">
                        <Download className="w-4 h-4" />
                      </Button>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </div>
    </div>
  );
}
