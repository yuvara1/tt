import * as React from "react";
import { Plus, Search, UploadCloud } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input, Label, Textarea } from "../../components/ui/Input";
import { Select } from "../../components/ui/Select";
import { Modal } from "../../components/ui/Modal";
import { CropCard } from "../../components/CropCard";
import { authService, cropService, uploadImage } from "../../services";
import {
  extractList,
  getCurrentUserId,
  pickNumberValue,
  pickStringValue,
} from "../../services/responseHelpers";

type CropCardData = Omit<
  React.ComponentProps<typeof CropCard>,
  "viewType" | "onAction"
>;

function normalizeCropStatus(value: string): "AVAILABLE" | "SOLD" | "CLOSED" {
  const upper = value.toUpperCase();
  if (upper === "SOLD" || upper === "CLOSED") return upper;
  return "AVAILABLE";
}

export function FarmerCrops() {
  const [isModalOpen, setIsModalOpen] = React.useState(false);
  const [searchQuery, setSearchQuery] = React.useState("");
  const [cropData, setCropData] = React.useState<CropCardData[]>([]);
  const [isLoading, setIsLoading] = React.useState(true);
  const [newCropName, setNewCropName] = React.useState("");
  const [newCropType, setNewCropType] = React.useState("Grain");
  const [newCropQty, setNewCropQty] = React.useState("");
  const [newCropUnit, setNewCropUnit] = React.useState("Quintal");
  const [newCropPrice, setNewCropPrice] = React.useState("");
  const [newCropLocation, setNewCropLocation] = React.useState("");
  const [newCropHarvestDate, setNewCropHarvestDate] = React.useState("");
  const [newCropExpiryDate, setNewCropExpiryDate] = React.useState("");
  const [newCropDescription, setNewCropDescription] = React.useState("");
  const [newCropOrganic, setNewCropOrganic] = React.useState(false);
  const [newCropImageFile, setNewCropImageFile] = React.useState<File | null>(
    null,
  );
  const [newCropImagePreview, setNewCropImagePreview] = React.useState("");
  const [isDragActive, setIsDragActive] = React.useState(false);
  const [farmerId, setFarmerId] = React.useState<string | number | null>(null);

  const cancelled = React.useRef(false);

  const loadCrops = React.useCallback(async () => {
    try {
      setIsLoading(true);
      const profileResponse = await authService.getProfile();
      const userId = getCurrentUserId(profileResponse);
      setFarmerId(userId);
      const response = userId ? await cropService.getByFarmer(userId) : [];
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

      if (!cancelled.current) setCropData(crops);
    } catch {
      if (!cancelled.current) setCropData([]);
    } finally {
      if (!cancelled.current) setIsLoading(false);
    }
  }, []);

  React.useEffect(() => {
    cancelled.current = false;
    loadCrops();

    return () => {
      cancelled.current = true;
    };
  }, [loadCrops]);

  React.useEffect(() => {
    return () => {
      if (newCropImagePreview) {
        URL.revokeObjectURL(newCropImagePreview);
      }
    };
  }, [newCropImagePreview]);

  const handleImageFile = (file: File) => {
    if (newCropImagePreview) {
      URL.revokeObjectURL(newCropImagePreview);
    }
    setNewCropImageFile(file);
    setNewCropImagePreview(URL.createObjectURL(file));
  };

  const handleDragOver = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
  };

  const handleDragEnter = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragActive(true);
  };

  const handleDragLeave = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragActive(false);
  };

  const handleDrop = (event: React.DragEvent<HTMLLabelElement>) => {
    event.preventDefault();
    setIsDragActive(false);
    const file = event.dataTransfer.files?.[0];
    if (file) {
      handleImageFile(file);
    }
  };

  const normalizeLocalDate = (value: string) =>
    /^\d{4}-\d{2}$/.test(value) ? `${value}-01` : value;

  const handleCreateCrop = async () => {
    try {
      let uploadedImageUrl: string | undefined;
      if (newCropImageFile) {
        uploadedImageUrl = await uploadImage(newCropImageFile);
      }

      await cropService.create({
        farmerId,
        cropName: newCropName,
        cropType: newCropType,
        quantity: Number(newCropQty),
        unit: newCropUnit,
        basePrice: Number(newCropPrice),
        location: newCropLocation,
        harvestDate: normalizeLocalDate(newCropHarvestDate),
        expiryDate: normalizeLocalDate(newCropExpiryDate),
        description: newCropDescription,
        isOrganic: newCropOrganic,
        imageUrl: uploadedImageUrl,
      });
      setIsModalOpen(false);
      setNewCropName("");
      setNewCropType("Grain");
      setNewCropQty("");
      setNewCropUnit("Quintal");
      setNewCropPrice("");
      setNewCropLocation("");
      setNewCropHarvestDate("");
      setNewCropExpiryDate("");
      setNewCropDescription("");
      setNewCropOrganic(false);
      setNewCropImageFile(null);
      setNewCropImagePreview("");
      loadCrops();
    } catch {
      setIsModalOpen(false);
    }
  };

  const filteredCrops = cropData.filter((crop) =>
    [crop.name, crop.type, crop.location, crop.farmerName]
      .join(" ")
      .toLowerCase()
      .includes(searchQuery.toLowerCase()),
  );

  return (
    <div className="space-y-6">
      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
        <div>
          <h1 className="text-2xl font-display font-bold text-[var(--text-primary)]">
            My Crops
          </h1>
          <p className="text-[var(--text-secondary)] mt-1">
            Manage your listings and track bids.
          </p>
        </div>
        <Button
          onClick={() => setIsModalOpen(true)}
          className="w-full sm:w-auto"
        >
          <Plus className="w-4 h-4 mr-2" />
          Add Crop
        </Button>
      </div>

      <div className="flex justify-between items-center bg-[var(--card-bg)] p-3 rounded-[14px] border border-[var(--card-border)] shadow-sm">
        <div className="w-full max-w-sm">
          <Input
            placeholder="Search crops..."
            icon={<Search className="w-4 h-4" />}
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
          />
        </div>
        <div className="text-sm text-[var(--text-secondary)] hidden sm:block px-4">
          {isLoading
            ? "Loading crops..."
            : `Showing ${filteredCrops.length} crops`}
        </div>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {filteredCrops.map((crop) => (
          <CropCard
            key={crop.id}
            {...crop}
            viewType="farmer"
            onAction={() => setIsModalOpen(true)}
          />
        ))}
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title="Add New Crop"
        size="lg"
        footer={
          <>
            <Button variant="ghost" onClick={() => setIsModalOpen(false)}>
              Cancel
            </Button>
            <Button onClick={handleCreateCrop}>Create Crop</Button>
          </>
        }
      >
        <div className="space-y-6">
          <div className="relative">
            <label
              htmlFor="crop-image-upload"
              onDragOver={handleDragOver}
              onDragEnter={handleDragEnter}
              onDragLeave={handleDragLeave}
              onDrop={handleDrop}
              className={`relative w-full h-48 border-2 border-dashed rounded-[14px] flex flex-col items-center justify-center bg-gray-50 dark:bg-gray-800/50 transition-colors cursor-pointer group ${isDragActive ? "border-green-500 bg-green-50/50" : "border-[var(--card-border)]"}`}
            >
              <input
                id="crop-image-upload"
                type="file"
                accept="image/*"
                className="absolute inset-0 w-full h-full opacity-0 cursor-pointer"
                onChange={(event) => {
                  const file = event.target.files?.[0];
                  if (file) {
                    handleImageFile(file);
                  }
                }}
              />
              {newCropImagePreview ? (
                <img
                  src={newCropImagePreview}
                  alt="Selected crop"
                  className="object-cover w-full h-full rounded-[14px]"
                />
              ) : (
                <>
                  <UploadCloud className="w-10 h-10 text-gray-400 group-hover:text-green-500 mb-2 transition-colors" />
                  <p className="text-sm font-medium text-[var(--text-primary)]">
                    Click to upload image
                  </p>
                  <p className="text-xs text-[var(--text-secondary)] mt-1">
                    PNG, JPG up to 5MB
                  </p>
                </>
              )}
            </label>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label>Crop Name *</Label>
              <Input
                placeholder="e.g. Premium Basmati Rice"
                value={newCropName}
                onChange={(e) => setNewCropName(e.target.value)}
              />
            </div>
            <div>
              <Label>Crop Type</Label>
              <Select
                value={newCropType}
                onChange={(e) => setNewCropType(e.target.value)}
              >
                <option>Grain</option>
                <option>Vegetable</option>
                <option>Fruit</option>
                <option>Spice</option>
              </Select>
            </div>
            <div>
              <Label>Quantity *</Label>
              <Input
                type="number"
                placeholder="100"
                value={newCropQty}
                onChange={(e) => setNewCropQty(e.target.value)}
              />
            </div>
            <div>
              <Label>Unit</Label>
              <Select
                value={newCropUnit}
                onChange={(e) => setNewCropUnit(e.target.value)}
              >
                <option>Quintal</option>
                <option>Kg</option>
                <option>Ton</option>
              </Select>
            </div>
            <div>
              <Label>Base Price (₹) *</Label>
              <Input
                type="number"
                placeholder="4500"
                value={newCropPrice}
                onChange={(e) => setNewCropPrice(e.target.value)}
              />
            </div>
            <div>
              <Label>Location</Label>
              <Input
                placeholder="Punjab, India"
                value={newCropLocation}
                onChange={(e) => setNewCropLocation(e.target.value)}
              />
            </div>
            <div>
              <Label>Harvest Date</Label>
              <Input
                type="month"
                value={newCropHarvestDate}
                onChange={(e) => setNewCropHarvestDate(e.target.value)}
              />
            </div>
            <div>
              <Label>Expiry Date</Label>
              <Input
                type="month"
                value={newCropExpiryDate}
                onChange={(e) => setNewCropExpiryDate(e.target.value)}
              />
            </div>
          </div>

          <div>
            <Label>Description</Label>
            <Textarea
              placeholder="Add any details about crop quality, farming methods..."
              rows={3}
              value={newCropDescription}
              onChange={(e) => setNewCropDescription(e.target.value)}
            />
          </div>

          <div className="flex items-center gap-2">
            <input
              type="checkbox"
              id="organic"
              className="w-4 h-4 text-green-600 rounded border-gray-300 focus:ring-green-500"
              checked={newCropOrganic}
              onChange={(e) => setNewCropOrganic(e.target.checked)}
            />
            <Label htmlFor="organic" className="mb-0 cursor-pointer">
              This crop is 100% Organic
            </Label>
          </div>
        </div>
      </Modal>
    </div>
  );
}
