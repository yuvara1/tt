import * as React from "react";
import { AgGridReact } from "ag-grid-react";
import type { ColDef } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import { Badge } from "../../components/ui/Badge";
import { Check, X } from "lucide-react";
import api from "../../services/api";
import {
  extractList,
  getCurrentUserId,
  pickNumberValue,
  pickStringValue,
} from "../../services/responseHelpers";

type BidRow = {
  id: string;
  crop: string;
  retailer: string;
  amount: number;
  quantity: number;
  date: string;
  status: string;
};

export function FarmerBids() {
  const [rowData, setRowData] = React.useState<BidRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;

    const loadBids = async () => {
      try {
        setIsLoading(true);
        const profileResponse = await api.get<unknown>("/auth/me");
        const user = getCurrentUserId(profileResponse);
        const cropsResponse = user
          ? await api.get<unknown>(`/crop-batches/farmer/${user}`)
          : [];
        const crops = extractList<Record<string, unknown>>(cropsResponse);

        const bidGroups = await Promise.all(
          crops.map(async (crop, cropIndex) => {
            const cropId =
              (getCurrentUserId(crop) ??
                pickStringValue(crop, ["id", "cropBatchId", "batchId"])) ||
              String(cropIndex);
            const bidsResponse = await api.get<unknown>(`/bids/crop/${cropId}`);
            return extractList<Record<string, unknown>>(bidsResponse).map(
              (bid, bidIndex) => ({
                id:
                  pickStringValue(bid, ["id", "bidId"]) ||
                  `BID-${cropIndex + 1}-${bidIndex + 1}`,
                crop:
                  pickStringValue(bid, ["crop", "cropName"]) ||
                  pickStringValue(crop, ["name", "cropName"]),
                retailer: pickStringValue(bid, [
                  "retailer",
                  "retailerName",
                  "buyerName",
                ]),
                amount: pickNumberValue(bid, ["amount", "bidAmount", "price"]),
                quantity: pickNumberValue(bid, ["quantity", "qty", "bidQty"]),
                date: pickStringValue(bid, ["date", "createdAt", "bidDate"]),
                status: pickStringValue(bid, ["status", "bidStatus"]),
              }),
            );
          }),
        );

        if (!cancelled) setRowData(bidGroups.flat());
      } catch {
        if (!cancelled) setRowData([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadBids();

    return () => {
      cancelled = true;
    };
  }, []);

  const StatusCellRenderer = (props: any) => {
    return (
      <div className="flex items-center h-full">
        <Badge
          variant={
            props.value === "ACCEPTED"
              ? "available"
              : props.value === "REJECTED"
                ? "error"
                : "closed"
          }
        >
          {props.value}
        </Badge>
      </div>
    );
  };

  const ActionsCellRenderer = (props: any) => {
    if (props.data.status !== "PENDING") return null;
    return (
      <div className="flex items-center gap-2 h-full">
        <button className="w-8 h-8 rounded-full bg-green-100 text-green-700 flex items-center justify-center hover:bg-green-200 transition-colors">
          <Check className="w-4 h-4" />
        </button>
        <button className="w-8 h-8 rounded-full bg-red-100 text-red-700 flex items-center justify-center hover:bg-red-200 transition-colors">
          <X className="w-4 h-4" />
        </button>
      </div>
    );
  };

  const colDefs: ColDef<BidRow>[] = [
    { field: "crop", headerName: "Crop", flex: 2, minWidth: 200 },
    { field: "retailer", headerName: "Retailer", flex: 1.5, minWidth: 150 },
    {
      field: "amount",
      headerName: "Amount",
      flex: 1,
      cellClass: "font-mono text-green-600 font-semibold",
      valueFormatter: (params: any) =>
        `₹${params.value.toLocaleString("en-IN")}`,
    },
    { field: "quantity", headerName: "Qty", flex: 1 },
    { field: "date", headerName: "Date", flex: 1.5 },
    {
      field: "status",
      headerName: "Status",
      flex: 1,
      cellRenderer: StatusCellRenderer,
    },
    {
      colId: "actions",
      headerName: "Actions",
      flex: 1,
      cellRenderer: ActionsCellRenderer,
      sortable: false,
      filter: false,
    },
  ];

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div>
        <h1 className="text-2xl font-display font-bold text-[var(--text-primary)]">
          Bids Received
        </h1>
        <p className="text-[var(--text-secondary)] mt-1">
          Review and accept bids from retailers.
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
                ? "<span>Loading bids...</span>"
                : "<span>No bids found.</span>"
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
