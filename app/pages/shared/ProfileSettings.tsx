import * as React from "react";
import { User, Save } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input, Label, Textarea } from "../../components/ui/Input";
import { Badge } from "../../components/ui/Badge";
import { toast } from "sonner";
import api from "../../services/api";
import { profileService } from "../../services";
import {
  getCurrentUserId,
  pickStringValue,
  extractValue,
} from "../../services/responseHelpers";

export function ProfileSettings() {
  const [isLoading, setIsLoading] = React.useState(false);
  const [displayName, setDisplayName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [address, setAddress] = React.useState("");
  const [role, setRole] = React.useState("FARMER");
  const [currentPassword, setCurrentPassword] = React.useState("");
  const [newPasswordValue, setNewPasswordValue] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [isPasswordLoading, setIsPasswordLoading] = React.useState(false);

  React.useEffect(() => {
    let cancelled = false;

    const loadProfile = async () => {
      try {
        const response = await api.get<unknown>("/auth/me");
        const profile =
          extractValue<Record<string, unknown> | null>(response) ||
          ({} as Record<string, unknown>);
        getCurrentUserId(profile);

        if (!cancelled) {
          setDisplayName(
            pickStringValue(profile, [
              "name",
              "fullName",
              "displayName",
              "username",
            ]),
          );
          setEmail(pickStringValue(profile, ["email", "mail"]));
          setPhone(
            pickStringValue(profile, ["phone", "mobile", "phoneNumber"]),
          );
          setAddress(
            pickStringValue(profile, ["address", "location", "fullAddress"]),
          );
          setRole(
            pickStringValue(profile, [
              "role",
              "userRole",
              "type",
            ]).toUpperCase() || "FARMER",
          );
        }
      } catch {
        if (!cancelled) {
          setDisplayName("");
          setEmail("");
          setPhone("");
          setAddress("");
          setRole("FARMER");
        }
      }
    };

    loadProfile();

    return () => {
      cancelled = true;
    };
  }, []);

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      await profileService.updateProfile({
        fullName: displayName,
        phoneNumber: phone,
        address,
      });
      toast.success("Profile settings updated!");
    } catch (err) {
      toast.error(
        (err as any)?.response?.data?.message ||
          "Unable to update profile. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="max-w-[640px] mx-auto space-y-6">
      <div>
        <h1 className="text-2xl font-display font-bold text-[var(--text-primary)]">
          Profile Settings
        </h1>
        <p className="text-[var(--text-secondary)] mt-1">
          Manage your account information and preferences.
        </p>
      </div>

      <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-[14px] p-6 shadow-sm">
        <div className="flex items-center gap-4 mb-8">
          <div className="w-16 h-16 rounded-full bg-[#16a34a] flex items-center justify-center text-white text-2xl font-bold">
            {displayName
              ? displayName
                  .split(" ")
                  .filter(Boolean)
                  .slice(0, 2)
                  .map((part) => part[0])
                  .join("")
                  .toUpperCase()
              : "--"}
          </div>
          <div>
            <h2 className="text-xl font-bold text-[var(--text-primary)]">
              {displayName || "Profile"}
            </h2>
            <p className="text-[var(--text-secondary)] mb-1">{email || ""}</p>
            <Badge variant={role.toLowerCase() as any} size="sm">
              {role}
            </Badge>
          </div>
        </div>

        <div className="h-px bg-[var(--card-border)] -mx-6 mb-6"></div>

        <form onSubmit={handleSave} className="space-y-6">
          <div className="flex items-center gap-2 mb-4">
            <User className="w-5 h-5 text-gray-500" />
            <h3 className="font-semibold text-lg text-[var(--text-primary)]">
              Personal Information
            </h3>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <Label>Full Name</Label>
              <Input
                value={displayName}
                onChange={(e) => setDisplayName(e.target.value)}
              />
            </div>
            <div>
              <Label>Phone Number</Label>
              <Input value={phone} onChange={(e) => setPhone(e.target.value)} />
            </div>
          </div>

          <div>
            <Label>Address</Label>
            <Textarea
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              rows={3}
            />
          </div>

          <div className="flex justify-end">
            <Button type="submit" isLoading={isLoading} className="gap-2">
              <Save className="w-4 h-4" />
              Save Changes
            </Button>
          </div>
        </form>
      </div>

      <div className="bg-[var(--card-bg)] border border-[var(--card-border)] rounded-[14px] p-6 shadow-sm">
        <h3 className="font-semibold text-lg text-[var(--text-primary)] mb-6">
          Change Password
        </h3>

        <form
          className="space-y-5"
          onSubmit={async (e) => {
            e.preventDefault();

            if (newPasswordValue !== confirmPassword) {
              toast.error("New password and confirmation do not match.");
              return;
            }

            setIsPasswordLoading(true);
            try {
              await profileService.changePassword({
                currentPassword,
                newPassword: newPasswordValue,
              });
              toast.success("Password changed successfully!");
              setCurrentPassword("");
              setNewPasswordValue("");
              setConfirmPassword("");
            } catch (err) {
              toast.error(
                (err as any)?.response?.data?.message ||
                  "Unable to change password. Please try again.",
              );
            } finally {
              setIsPasswordLoading(false);
            }
          }}
        >
          <div>
            <Label>Current Password</Label>
            <Input
              type="password"
              value={currentPassword}
              onChange={(e) => setCurrentPassword(e.target.value)}
              placeholder="••••••••"
              required
            />
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-5">
            <div>
              <Label>New Password</Label>
              <Input
                type="password"
                value={newPasswordValue}
                onChange={(e) => setNewPasswordValue(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
            <div>
              <Label>Confirm Password</Label>
              <Input
                type="password"
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                placeholder="••••••••"
                required
              />
            </div>
          </div>

          <div className="flex justify-end pt-2">
            <Button
              type="submit"
              variant="secondary"
              isLoading={isPasswordLoading}
            >
              Update Password
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
