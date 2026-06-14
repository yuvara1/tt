import * as React from "react";
import { AgGridReact } from "ag-grid-react";
import type { ColDef } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import { Badge } from "../../components/ui/Badge";
import { Download } from "lucide-react";
import { Button } from "../../components/ui/Button";
import api from "../../services/api";
import {
  extractList,
  getCurrentUserId,
  pickNumberValue,
  pickStringValue,
} from "../../services/responseHelpers";

type OrderRow = {
  id: string;
  crop: string;
  retailer: string;
  amount: number;
  quantity: number;
  status: string;
  payment: string;
  date: string;
};

export function FarmerOrders() {
  const [rowData, setRowData] = React.useState<OrderRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;

    const loadOrders = async () => {
      try {
        setIsLoading(true);
        const profileResponse = await api.get<unknown>("/auth/me");
        const user = getCurrentUserId(profileResponse);
        const response = user
          ? await api.get<unknown>(`/orders/farmer/${user}`)
          : [];
        const orders = extractList<Record<string, unknown>>(response).map(
          (order, index) => ({
            id:
              pickStringValue(order, ["id", "orderNo", "orderId"]) ||
              `ORDER-${index + 1}`,
            crop: pickStringValue(order, ["crop", "cropName", "productName"]),
            retailer: pickStringValue(order, [
              "retailer",
              "retailerName",
              "buyerName",
            ]),
            amount: pickNumberValue(order, ["amount", "totalAmount", "price"]),
            quantity: pickNumberValue(order, ["quantity", "qty", "orderQty"]),
            status: pickStringValue(order, ["status", "orderStatus"]),
            payment: pickStringValue(order, [
              "payment",
              "paymentStatus",
              "paymentState",
            ]),
            date: pickStringValue(order, ["date", "createdAt", "orderDate"]),
          }),
        );

        if (!cancelled) setRowData(orders);
      } catch {
        if (!cancelled) setRowData([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadOrders();

    return () => {
      cancelled = true;
    };
  }, []);

  const StatusCellRenderer = (props: any) => {
    return (
      <div className="flex items-center h-full">
        <Badge
          variant={
            props.value === "COMPLETED"
              ? "available"
              : props.value === "SHIPPED"
                ? "shipped"
                : "closed"
          }
        >
          {props.value}
        </Badge>
      </div>
    );
  };

  const PaymentCellRenderer = (props: any) => {
    return (
      <div className="flex items-center h-full">
        <Badge variant={props.value === "PAID" ? "available" : "error"}>
          {props.value}
        </Badge>
      </div>
    );
  };

  const InvoiceCellRenderer = (props: any) => {
    return (
      <div className="flex items-center h-full">
        <Button variant="outline" size="sm" className="h-8 gap-2 px-3 text-xs">
          <Download className="w-3 h-3" />
          PDF
        </Button>
      </div>
    );
  };

  const colDefs: ColDef<OrderRow>[] = [
    {
      field: "id",
      headerName: "Order#",
      flex: 1,
      cellClass: "font-mono font-medium text-gray-500",
    },
    { field: "crop", headerName: "Crop", flex: 2 },
    { field: "retailer", headerName: "Retailer", flex: 1.5 },
    {
      field: "amount",
      headerName: "Amount",
      flex: 1,
      cellClass: "font-mono text-green-600 font-semibold",
      valueFormatter: (params: any) =>
        `₹${params.value.toLocaleString("en-IN")}`,
    },
    { field: "quantity", headerName: "Qty", flex: 1 },
    {
      field: "status",
      headerName: "Status",
      flex: 1,
      cellRenderer: StatusCellRenderer,
    },
    {
      field: "payment",
      headerName: "Payment",
      flex: 1,
      cellRenderer: PaymentCellRenderer,
    },
    { field: "date", headerName: "Date", flex: 1.5 },
    {
      colId: "invoice",
      headerName: "Invoice",
      flex: 1,
      cellRenderer: InvoiceCellRenderer,
      sortable: false,
      filter: false,
    },
  ];

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div>
        <h1 className="text-2xl font-display font-bold text-[var(--text-primary)]">
          Order History
        </h1>
        <p className="text-[var(--text-secondary)] mt-1">
          Track all your completed and ongoing orders.
        </p>
      </div>

      <div className="flex-1 min-h-[500px] w-full bg-[var(--card-bg)] rounded-[14px] shadow-sm border border-[var(--card-border)] overflow-hidden">
        <div className="ag-theme-krishi w-full h-full">
          <AgGridReact
            rowData={rowData}
            columnDefs={colDefs}
            defaultColDef={{
              sortable: true,
              filter: true,
              resizable: true,
            }}
            overlayNoRowsTemplate={
              isLoading
                ? "<span>Loading orders...</span>"
                : "<span>No orders found.</span>"
            }
            rowHeight={52}
            headerHeight={48}
            theme="legacy"
            pagination={true}
            paginationPageSize={10}
            paginationPageSizeSelector={[10, 20, 50]}
          />
        </div>
      </div>
    </div>
  );
}
