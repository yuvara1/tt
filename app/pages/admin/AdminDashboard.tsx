import * as React from "react";
import { Users, Wheat, ShoppingBag, IndianRupee } from "lucide-react";
import { StatCard } from "../../components/StatCard";
import { useChartTheme } from "../../components/chartTheme";
import api from "../../services/api";
import { extractList, pickStringValue } from "../../services/responseHelpers";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  CartesianGrid,
  Tooltip as RechartsTooltip,
  ResponsiveContainer,
  PieChart,
  Pie,
  Cell,
} from "recharts";

export function AdminDashboard() {
  const chart = useChartTheme();
  const [userCount, setUserCount] = React.useState(0);
  const [cropCount, setCropCount] = React.useState(0);
  const [orderCount, setOrderCount] = React.useState(0);
  const [revenue, setRevenue] = React.useState(0);
  const [userDistData, setUserDistData] = React.useState<
    { name: string; value: number; color: string }[]
  >([]);
  const [orderStatusData, setOrderStatusData] = React.useState<
    { status: string; count: number }[]
  >([]);

  React.useEffect(() => {
    let cancelled = false;

    const loadDashboard = async () => {
      try {
        const [usersResponse, cropsResponse, ordersResponse, paymentsResponse] =
          await Promise.all([
            api.get<unknown>("/admin/users"),
            api.get<unknown>("/crop-batches"),
            api.get<unknown>("/orders"),
            api.get<unknown>("/payments"),
          ]);

        const users = extractList<Record<string, unknown>>(usersResponse);
        const crops = extractList<Record<string, unknown>>(cropsResponse);
        const orders = extractList<Record<string, unknown>>(ordersResponse);
        const payments = extractList<Record<string, unknown>>(paymentsResponse);

        const roleCounts = users.reduce<Record<string, number>>(
          (accumulator, user) => {
            const role =
              pickStringValue(user, [
                "role",
                "userRole",
                "type",
              ]).toLowerCase() || "other";
            accumulator[role] = (accumulator[role] ?? 0) + 1;
            return accumulator;
          },
          {},
        );

        const orderCounts = orders.reduce<Record<string, number>>(
          (accumulator, order) => {
            const status =
              pickStringValue(order, ["status", "orderStatus"]).toLowerCase() ||
              "unknown";
            accumulator[status] = (accumulator[status] ?? 0) + 1;
            return accumulator;
          },
          {},
        );

        const totalRevenue = payments.reduce((sum, payment) => {
          const amount =
            Number(
              pickStringValue(payment, ["amount", "totalAmount", "paidAmount"]),
            ) || 0;
          return sum + amount;
        }, 0);

        if (!cancelled) {
          setUserCount(users.length);
          setCropCount(crops.length);
          setOrderCount(orders.length);
          setRevenue(totalRevenue);
          setUserDistData(
            [
              {
                name: "Farmers",
                value: roleCounts.farmer ?? 0,
                color: "#16a34a",
              },
              {
                name: "Retailers",
                value: roleCounts.retailer ?? 0,
                color: "#3b82f6",
              },
              {
                name: "Admins",
                value: roleCounts.admin ?? 0,
                color: "#8b5cf6",
              },
            ].filter((entry) => entry.value > 0),
          );
          setOrderStatusData(
            Object.entries(orderCounts).map(([status, count]) => ({
              status: status.charAt(0).toUpperCase() + status.slice(1),
              count,
            })),
          );
        }
      } catch {
        if (!cancelled) {
          setUserCount(0);
          setCropCount(0);
          setOrderCount(0);
          setRevenue(0);
          setUserDistData([]);
          setOrderStatusData([]);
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
          Admin Dashboard
        </h1>
        <p className="text-[var(--text-secondary)] mt-1">
          Platform overview and analytics.
        </p>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        <StatCard
          title="Total Users"
          value={userCount}
          icon={Users}
          variant="purple"
        />
        <StatCard
          title="Total Crops"
          value={cropCount}
          icon={Wheat}
          variant="green"
        />
        <StatCard
          title="Total Orders"
          value={orderCount}
          icon={ShoppingBag}
          variant="blue"
        />
        <StatCard
          title="Platform Revenue"
          value={`₹${revenue.toLocaleString("en-IN")}`}
          icon={IndianRupee}
          variant="amber"
        />
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-[14px] p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-6 text-[var(--text-primary)]">
            User Distribution
          </h3>
          <div className="h-[300px] flex items-center justify-center relative">
            <ResponsiveContainer width="100%" height="100%">
              <PieChart id="user-dist-chart">
                <Pie
                  data={userDistData}
                  cx="50%"
                  cy="50%"
                  innerRadius={80}
                  outerRadius={120}
                  paddingAngle={5}
                  dataKey="value"
                >
                  {userDistData.map((entry, index) => (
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
                {userCount}
              </span>
              <span className="text-sm text-[var(--text-secondary)]">
                Total
              </span>
            </div>
          </div>
        </div>

        <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-[14px] p-6 shadow-sm">
          <h3 className="text-lg font-semibold mb-6 text-[var(--text-primary)]">
            Orders by Status
          </h3>
          <div className="h-[300px]">
            <ResponsiveContainer width="100%" height="100%">
              <BarChart data={orderStatusData} id="order-status-chart">
                <CartesianGrid
                  strokeDasharray="3 3"
                  vertical={false}
                  stroke={chart.gridStroke}
                />
                <XAxis
                  dataKey="status"
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: chart.tickColor }}
                />
                <YAxis
                  axisLine={false}
                  tickLine={false}
                  tick={{ fill: chart.tickColor }}
                />
                <RechartsTooltip
                  cursor={{ fill: chart.cursorFill }}
                  contentStyle={chart.tooltipStyle}
                  itemStyle={chart.tooltipItemStyle}
                  labelStyle={chart.tooltipLabelStyle}
                />
                <Bar
                  dataKey="count"
                  fill="#16a34a"
                  radius={[4, 4, 0, 0]}
                  barSize={40}
                />
              </BarChart>
            </ResponsiveContainer>
          </div>
        </div>
      </div>
    </div>
  );
}
