import * as React from "react";
import { Search, Filter } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input, Label } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Modal } from "../../components/ui/Modal";
import { CropCard } from "../../components/CropCard";
import { toast } from "sonner";
import { bidService, cropService } from "../../services";
import {
  extractList,
  pickNumberValue,
  pickStringValue,
} from "../../services/responseHelpers";

type MarketplaceCrop = Omit<
  React.ComponentProps<typeof CropCard>,
  "viewType" | "onAction"
>;

function normalizeCropStatus(value: string): "AVAILABLE" | "SOLD" | "CLOSED" {
  const upper = value.toUpperCase();
  if (upper === "SOLD" || upper === "CLOSED") return upper;
  return "AVAILABLE";
}

export function RetailerMarketplace() {
  const [selectedCrop, setSelectedCrop] =
    React.useState<MarketplaceCrop | null>(null);
  const [cropData, setCropData] = React.useState<MarketplaceCrop[]>([]);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [bidAmount, setBidAmount] = React.useState("");
  const [bidQty, setBidQty] = React.useState("");

  const loadCrops = async () => {
    try {
      const response = await cropService.getAll();
      const crops = extractList<Record<string, unknown>>(response).map(
        (crop, index) => ({
          id: pickStringValue(crop, ["id", "cropBatchId"]) || index,
          image: pickStringValue(crop, [
            "image",
            "imageUrl",
            "photo",
            "thumbnailUrl",
          ]),
          name: pickStringValue(crop, ["name", "cropName", "title"]),
          type: pickStringValue(crop, ["type", "category", "cropType"]),
          status: normalizeCropStatus(
            pickStringValue(crop, ["status", "cropStatus", "state"]),
          ),
          isOrganic: Boolean(
            (crop as Record<string, unknown>).isOrganic ??
            (crop as Record<string, unknown>).organic,
          ),
          farmerName: pickStringValue(crop, [
            "farmerName",
            "ownerName",
            "sellerName",
          ]),
          location: pickStringValue(crop, ["location", "place", "address"]),
          price: pickNumberValue(crop, ["price", "basePrice", "amount"]),
          quantity: pickNumberValue(crop, [
            "quantity",
            "availableQuantity",
            "qty",
          ]),
          unit: pickStringValue(crop, ["unit", "measurementUnit"]) || "Quintal",
          bidsCount: pickNumberValue(crop, ["bidsCount", "bidCount", "bids"]),
          harvestDate: pickStringValue(crop, [
            "harvestDate",
            "createdAt",
            "date",
          ]),
        }),
      );
      setCropData(crops);
    } catch {
      setCropData([]);
    }
  };

  React.useEffect(() => {
    loadCrops();
  }, []);

  const filteredCrops = cropData.filter((crop) =>
    [crop.name, crop.type, crop.location, crop.farmerName]
      .join(" ")
      .toLowerCase()
      .includes(searchQuery.toLowerCase()),
  );

  const handlePlaceBid = async () => {
    if (!selectedCrop) return;
    if (!bidAmount || !bidQty) {
      toast.error("Please enter bid amount and quantity.");
      return;
    }

    try {
      await bidService.create({
        cropBatchId: selectedCrop.id,
        amount: Number(bidAmount),
        quantity: Number(bidQty),
      });
      toast.success("Bid placed successfully!");
      setSelectedCrop(null);
      setBidAmount("");
      setBidQty("");
      await loadCrops();
    } catch (err) {
      toast.error(
        (err as any)?.response?.data?.message ||
          "Unable to place bid. Please try again.",
      );
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-[var(--text-primary)]">
          Marketplace
        </h1>
        <p className="text-[var(--text-secondary)] mt-1">
          Discover and bid on fresh produce from verified farmers.
        </p>
      </div>

      <div className="bg-[var(--card-bg)] p-4 rounded-[14px] border border-[var(--card-border)] shadow-sm flex flex-col md:flex-row gap-4">
        <div className="flex-1">
          <Input
            placeholder="Search for crops, farmers, locations..."
            icon={<Search className="w-4 h-4" />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="w-full md:w-48">
          <Select icon={<Filter className="w-4 h-4" />}>
            <option>All Types</option>
            <option>Grains</option>
            <option>Vegetables</option>
            <option>Fruits</option>
          </Select>
        </div>
        <div className="w-full md:w-48">
          <Select>
            <option>Sort: Newest</option>
            <option>Price: Low to High</option>
            <option>Price: High to Low</option>
          </Select>
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCrops.map((crop) => (
          <CropCard
            key={crop.id}
            {...crop}
            viewType="retailer"
            onAction={() => setSelectedCrop(crop)}
          />
        ))}
      </div>

      <Modal
        isOpen={!!selectedCrop}
        onClose={() => setSelectedCrop(null)}
        title="Place Bid"
        size="md"
        footer={
          <>
            <Button variant="ghost" onClick={() => setSelectedCrop(null)}>
              Cancel
            </Button>
            <Button onClick={handlePlaceBid} className="px-8 text-base">
              Confirm Bid
            </Button>
          </>
        }
      >
        {selectedCrop && (
          <div className="space-y-6">
            <div className="bg-gray-50 dark:bg-gray-800/50 p-4 rounded-xl border border-gray-100 dark:border-gray-700 grid grid-cols-2 gap-4">
              <div>
                <p className="text-xs text-gray-500 uppercase">Crop</p>
                <p className="font-semibold text-[var(--text-primary)]">
                  {selectedCrop.name}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Farmer</p>
                <p className="font-medium text-[var(--text-primary)]">
                  {selectedCrop.farmerName}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Base Price</p>
                <p className="font-mono font-bold text-green-600">
                  ₹{selectedCrop.price}
                </p>
              </div>
              <div>
                <p className="text-xs text-gray-500 uppercase">Available Qty</p>
                <p className="font-medium text-[var(--text-primary)]">
                  {selectedCrop.quantity} {selectedCrop.unit}
                </p>
              </div>
            </div>

            <div className="space-y-4">
              <div>
                <Label>Your Bid Amount (₹ per {selectedCrop.unit})</Label>
                <Input
                  type="number"
                  placeholder={`Min ₹${selectedCrop.price}`}
                  value={bidAmount}
                  onChange={(e) => setBidAmount(e.target.value)}
                  className="font-mono text-lg"
                />
              </div>
              <div>
                <Label>Quantity Required</Label>
                <Input
                  type="number"
                  placeholder={`Max ${selectedCrop.quantity}`}
                  value={bidQty}
                  onChange={(e) => setBidQty(e.target.value)}
                />
                <p className="text-xs text-gray-500 mt-1">
                  You can bid for partial quantities.
                </p>
              </div>
            </div>

            <div className="pt-4 border-t border-[var(--card-border)] flex justify-between items-center">
              <span className="text-sm font-medium text-[var(--text-secondary)]">
                Total Estimate
              </span>
              <span className="text-xl font-mono font-bold text-[var(--text-primary)]">
                ₹
                {(
                  (Number(bidAmount) || 0) * (Number(bidQty) || 0)
                ).toLocaleString("en-IN")}
              </span>
            </div>
          </div>
        )}
      </Modal>
    </div>
  );
}
