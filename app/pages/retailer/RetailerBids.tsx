import * as React from "react";
import { AgGridReact } from "ag-grid-react";
import type { ColDef } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import { Badge } from "../../components/ui/Badge";
import { Button } from "../../components/ui/Button";
import { Trash2, CreditCard } from "lucide-react";
import { toast } from "sonner";
import api from "../../services/api";
import { authService, bidService, razorpayService } from "../../services";
import {
  extractList,
  getCurrentUserId,
  pickNumberValue,
  pickStringValue,
} from "../../services/responseHelpers";

type BidRow = {
  id: string;
  crop: string;
  farmer: string;
  amount: number;
  quantity: number;
  date: string;
  status: string;
  paid?: boolean;
};

export function RetailerBids() {
  const [rowData, setRowData] = React.useState<BidRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;

    const loadBids = async () => {
      try {
        setIsLoading(true);
        const profileResponse = await authService.getProfile();
        const userId = getCurrentUserId(profileResponse);
        const response = userId ? await bidService.getByRetailer(userId) : [];
        const bids = extractList<Record<string, unknown>>(response).map(
          (bid, index) => ({
            id: pickStringValue(bid, ["id", "bidId"]) || `BID-${index + 1}`,
            crop: pickStringValue(bid, ["crop", "cropName", "productName"]),
            farmer: pickStringValue(bid, [
              "farmer",
              "farmerName",
              "sellerName",
            ]),
            amount: pickNumberValue(bid, ["amount", "bidAmount", "price"]),
            quantity: pickNumberValue(bid, ["quantity", "qty", "bidQty"]),
            date: pickStringValue(bid, ["date", "createdAt", "bidDate"]),
            status: pickStringValue(bid, ["status", "bidStatus"]),
            paid: Boolean(
              (bid as Record<string, unknown>).paid ??
              (bid as Record<string, unknown>).isPaid,
            ),
          }),
        );

        if (!cancelled) setRowData(bids);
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

  const handlePayment = async (bidId: string) => {
    try {
      const res = await razorpayService.createOrder(bidId);
      const order = (res as any)?.data?.data;
      if (!order?.razorpayOrderId) {
        throw new Error("Unable to create Razorpay order.");
      }

      toast.success("Payment order created. Complete checkout in Razorpay.");
    } catch (err) {
      toast.error(
        (err as any)?.response?.data?.message ||
          "Unable to begin payment. Please try again.",
      );
    }
  };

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
    const { status, paid } = props.data;

    if (status === "PENDING") {
      return (
        <div className="flex items-center h-full">
          <Button
            variant="ghost"
            size="sm"
            className="text-red-500 hover:text-red-600 hover:bg-red-50"
            onClick={async () => {
              try {
                await bidService.delete(props.data.id);
                toast.success("Bid withdrawn successfully.");
                window.location.reload();
              } catch (err) {
                toast.error(
                  (err as any)?.response?.data?.message ||
                    "Unable to withdraw bid. Please try again.",
                );
              }
            }}
          >
            <Trash2 className="w-4 h-4 mr-1" /> Withdraw
          </Button>
        </div>
      );
    }

    if (status === "ACCEPTED" && !paid) {
      return (
        <div className="flex items-center h-full py-1">
          <Button
            size="sm"
            className="w-full bg-[#16a34a] hover:bg-[#15803d]"
            onClick={() => handlePayment(props.data.id)}
          >
            <CreditCard className="w-4 h-4 mr-1" /> Pay Now
          </Button>
        </div>
      );
    }

    if (status === "ACCEPTED" && paid) {
      return (
        <div className="flex items-center h-full">
          <div className="flex items-center text-green-600 font-medium text-sm">
            <span className="w-2 h-2 rounded-full bg-green-500 mr-2"></span>
            Paid
          </div>
        </div>
      );
    }

    return null;
  };

  const colDefs: ColDef<BidRow>[] = [
    { field: "crop", headerName: "Crop", flex: 2, minWidth: 200 },
    { field: "farmer", headerName: "Farmer", flex: 1.5, minWidth: 150 },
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
      flex: 1.5,
      cellRenderer: ActionsCellRenderer,
      sortable: false,
      filter: false,
    },
  ];

  return (
    <div className="space-y-6 h-full flex flex-col">
      <div>
        <h1 className="text-2xl font-display font-bold text-[var(--text-primary)]">
          My Bids
        </h1>
        <p className="text-[var(--text-secondary)] mt-1">
          Track your bids and process payments for accepted offers.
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
