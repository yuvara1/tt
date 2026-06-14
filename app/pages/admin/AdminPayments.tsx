import * as React from "react";
import { AgGridReact } from "ag-grid-react";
import type { ColDef } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import api from "../../services/api";
import {
  extractList,
  pickNumberValue,
  pickStringValue,
} from "../../services/responseHelpers";

type PaymentRow = {
  id: string;
  orderId: string;
  amount: number;
  method: string;
  status: string;
  date: string;
};

export function AdminPayments() {
  const [rowData, setRowData] = React.useState<PaymentRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;

    const loadPayments = async () => {
      try {
        setIsLoading(true);
        const response = await api.get<unknown>("/payments");
        const payments = extractList<Record<string, unknown>>(response).map(
          (payment, index) => ({
            id:
              pickStringValue(payment, ["id", "paymentId"]) ||
              `PAY-${index + 1}`,
            orderId: pickStringValue(payment, ["orderId", "order", "orderNo"]),
            amount: pickNumberValue(payment, [
              "amount",
              "totalAmount",
              "paidAmount",
            ]),
            method: pickStringValue(payment, [
              "method",
              "paymentMethod",
              "provider",
            ]),
            status: pickStringValue(payment, ["status", "paymentStatus"]),
            date: pickStringValue(payment, [
              "date",
              "createdAt",
              "paymentDate",
            ]),
          }),
        );

        if (!cancelled) setRowData(payments);
      } catch {
        if (!cancelled) setRowData([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadPayments();

    return () => {
      cancelled = true;
    };
  }, []);

  const StatusCellRenderer = (props: any) => {
    return (
      <div className="flex items-center h-full">
        <Badge variant={props.value === "SUCCESS" ? "available" : "error"}>
          {props.value}
        </Badge>
      </div>
    );
  };

  const colDefs: ColDef<PaymentRow>[] = [
    {
      field: "id",
      headerName: "Payment ID",
      flex: 1,
      cellClass: "font-mono text-gray-500",
    },
    {
      field: "orderId",
      headerName: "Order ID",
      flex: 1,
      cellClass: "font-mono",
    },
    {
      field: "amount",
      headerName: "Amount",
      flex: 1,
      cellClass: "font-mono text-green-600 font-semibold",
      valueFormatter: (params: any) =>
        `₹${params.value.toLocaleString("en-IN")}`,
    },
    { field: "method", headerName: "Method", flex: 1 },
    {
      field: "status",
      headerName: "Status",
      flex: 1,
      cellRenderer: StatusCellRenderer,
    },
    { field: "date", headerName: "Date", flex: 1.5 },
  ];

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div>
        <h1 className="text-2xl font-display font-bold text-[var(--text-primary)]">
          Payment Management
        </h1>
        <p className="text-[var(--text-secondary)] mt-1">
          Track all platform transactions.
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
                ? "<span>Loading payments...</span>"
                : "<span>No payments found.</span>"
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
