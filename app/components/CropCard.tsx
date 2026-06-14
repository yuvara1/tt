import * as React from "react";
import { Badge } from "./ui/Badge";
import { Button } from "./ui/Button";
import { MapPin, Clock } from "lucide-react";
import { ImageWithFallback } from "./figma/ImageWithFallback";

export interface CropCardProps {
  image: string;
  name: string;
  type: string;
  status: "AVAILABLE" | "SOLD" | "CLOSED";
  isOrganic?: boolean;
  farmerName: string;
  location: string;
  price: number;
  quantity: number;
  unit: string;
  bidsCount: number;
  harvestDate: string;
  viewType: "farmer" | "retailer";
  onAction?: () => void;
}

export function CropCard({
  image, name, type, status, isOrganic, farmerName, location, price, quantity, unit, bidsCount, harvestDate, viewType, onAction
}: CropCardProps) {
  return (
    <div className="bg-[var(--card-bg)] rounded-[14px] border border-[var(--card-border)] overflow-hidden shadow-[var(--shadow-card-rest)] hover:shadow-[var(--shadow-card-hover)] transition-shadow flex flex-col group">
      <div className="relative aspect-[4/3] w-full overflow-hidden">
        <ImageWithFallback 
          src={image} 
          alt={name} 
          className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
        />
        {isOrganic && (
          <div className="absolute top-3 left-3 bg-white/90 backdrop-blur text-green-700 text-xs font-semibold px-2 py-1 rounded-md flex items-center shadow-sm">
            🌿 Organic
          </div>
        )}
        <div className="absolute top-3 right-3">
          <Badge variant={status === "AVAILABLE" ? "available" : status === "SOLD" ? "sold" : "closed"}>
            {status}
          </Badge>
        </div>
        {status !== "AVAILABLE" && viewType === "retailer" && (
          <div className="absolute inset-0 bg-black/5 flex items-center justify-center">
            {/* Overlay for sold/closed items on marketplace */}
          </div>
        )}
      </div>
      
      <div className="p-5 flex-1 flex flex-col">
        <div className="flex justify-between items-start mb-2">
          <div>
            <h3 className="text-lg font-display font-semibold text-[var(--text-primary)]">{name}</h3>
            <p className="text-sm text-[var(--text-secondary)]">{type}</p>
          </div>
        </div>

        <div className="flex items-center text-sm text-[var(--text-secondary)] mb-4">
          <MapPin className="w-4 h-4 mr-1 text-amber-600" />
          <span className="truncate">{farmerName} • {location}</span>
        </div>

        <div className="flex justify-between items-end mb-4 border-t border-[var(--card-border)] pt-4 mt-auto">
          <div>
            <p className="text-xs text-[var(--text-secondary)] mb-1 uppercase tracking-wide">Base Price</p>
            <div className="text-xl font-mono font-bold text-green-600">₹{price.toLocaleString('en-IN')}</div>
          </div>
          <div className="text-right">
            <p className="text-xs text-[var(--text-secondary)] mb-1 uppercase tracking-wide">Available</p>
            <div className="text-sm font-medium text-[var(--text-primary)]">{quantity} {unit}</div>
          </div>
        </div>

        <div className="flex justify-between items-center text-xs text-[var(--text-secondary)] mb-5">
          <div className="bg-green-50 dark:bg-green-900/20 text-green-700 dark:text-green-300 px-2.5 py-1 rounded-md flex items-center font-medium">
            <span className="font-bold mr-1">{bidsCount}</span> Bids
          </div>
          <div className="flex items-center text-gray-600 dark:text-gray-300">
            <Clock className="w-3.5 h-3.5 mr-1" />
            Harvest: {harvestDate}
          </div>
        </div>

        <Button 
          variant={viewType === "farmer" ? "ghost" : "primary"} 
          className="w-full"
          disabled={viewType === "retailer" && status !== "AVAILABLE"}
          onClick={onAction}
        >
          {viewType === "farmer" ? "Edit Crop" : "Place Bid"}
        </Button>
      </div>
    </div>
  );
}
