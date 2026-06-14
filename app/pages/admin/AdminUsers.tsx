import * as React from "react";
import { AgGridReact } from "ag-grid-react";
import type { ColDef } from "ag-grid-community";
import "ag-grid-community/styles/ag-grid.css";
import { Badge } from "../../components/ui/Badge";
import { Edit2, Trash2 } from "lucide-react";
import { Button } from "../../components/ui/Button";
import api from "../../services/api";
import { extractList, pickStringValue } from "../../services/responseHelpers";

type UserRow = {
  id: string | number;
  name: string;
  username: string;
  email: string;
  phone: string;
  role: string;
  joined: string;
};

export function AdminUsers() {
  const [rowData, setRowData] = React.useState<UserRow[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);

  React.useEffect(() => {
    let cancelled = false;

    const loadUsers = async () => {
      try {
        setIsLoading(true);
        const response = await api.get<unknown>("/admin/users");
        const users = extractList<Record<string, unknown>>(response).map(
          (user, index) => ({
            id: pickStringValue(user, ["id", "userId"]) || index,
            name: pickStringValue(user, [
              "name",
              "fullName",
              "displayName",
              "username",
            ]),
            username: pickStringValue(user, ["username", "handle", "userName"]),
            email: pickStringValue(user, ["email", "mail"]),
            phone: pickStringValue(user, ["phone", "mobile", "phoneNumber"]),
            role: pickStringValue(user, ["role", "userRole", "type"]),
            joined: pickStringValue(user, [
              "joined",
              "createdAt",
              "created_on",
              "signupDate",
            ]),
          }),
        );

        if (!cancelled) setRowData(users);
      } catch {
        if (!cancelled) setRowData([]);
      } finally {
        if (!cancelled) setIsLoading(false);
      }
    };

    loadUsers();

    return () => {
      cancelled = true;
    };
  }, []);

  const UserCellRenderer = (props: any) => {
    return (
      <div className="flex items-center h-full gap-3 py-1">
        <div className="w-8 h-8 rounded-full bg-gray-200 dark:bg-gray-700 flex items-center justify-center font-medium text-xs">
          {props.data.name.substring(0, 2).toUpperCase()}
        </div>
        <div className="flex flex-col justify-center leading-tight">
          <span className="font-semibold">{props.data.name}</span>
          <span className="text-[10px] text-gray-500">
            {props.data.username}
          </span>
        </div>
      </div>
    );
  };

  const RoleCellRenderer = (props: any) => {
    return (
      <div className="flex items-center h-full">
        <Badge variant={props.value.toLowerCase() as any}>{props.value}</Badge>
      </div>
    );
  };

  const ActionsCellRenderer = (props: any) => {
    return (
      <div className="flex items-center h-full gap-2">
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-blue-600">
          <Edit2 className="w-4 h-4" />
        </Button>
        <Button variant="ghost" size="sm" className="h-8 w-8 p-0 text-red-600">
          <Trash2 className="w-4 h-4" />
        </Button>
      </div>
    );
  };

  const colDefs: ColDef<UserRow>[] = [
    {
      field: "name",
      headerName: "User",
      flex: 2,
      cellRenderer: UserCellRenderer,
    },
    { field: "email", headerName: "Email", flex: 1.5 },
    { field: "phone", headerName: "Phone", flex: 1 },
    {
      field: "role",
      headerName: "Role",
      flex: 1,
      cellRenderer: RoleCellRenderer,
    },
    { field: "joined", headerName: "Joined Date", flex: 1 },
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
          User Management
        </h1>
        <p className="text-[var(--text-secondary)] mt-1">
          Manage farmers, retailers, and other admins.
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
                ? "<span>Loading users...</span>"
                : "<span>No users found.</span>"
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
