import * as React from "react";
import { Link, useNavigate } from "react-router";
import { Mail, ShieldCheck, KeyRound, ArrowLeft } from "lucide-react";
import { Button } from "../../components/ui/Button";
import { Input, Label } from "../../components/ui/Input";
import { profileService } from "../../services";
import { toast } from "sonner";

export function ForgotPassword() {
  const [step, setStep] = React.useState<1 | 2 | 3>(1);
  const [email, setEmail] = React.useState("");
  const [method, setMethod] = React.useState<"email" | "sms">("email");
  const [otp, setOtp] = React.useState("");
  const [newPassword, setNewPassword] = React.useState("");
  const [confirmPassword, setConfirmPassword] = React.useState("");
  const [loading, setLoading] = React.useState(false);
  const navigate = useNavigate();

  const handleSendOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await profileService.forgotPassword(
        email,
        method === "sms" ? "sms" : "email",
      );
      toast.success("OTP sent to your registered contact.");
      setStep(2);
    } catch (err) {
      toast.error(
        (err as any)?.response?.data?.message ||
          "Unable to send OTP. Please check your details and try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleVerifyOtp = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    try {
      await profileService.verifyOtp(email, otp);
      toast.success("OTP verified.");
      setStep(3);
    } catch (err) {
      toast.error(
        (err as any)?.response?.data?.message || "Invalid or expired OTP.",
      );
    } finally {
      setLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirmPassword) {
      toast.error("Passwords do not match.");
      return;
    }
    setLoading(true);
    try {
      await profileService.resetPassword(email, otp, newPassword);
      toast.success("Password reset successfully. Please sign in.");
      navigate("/auth/login");
    } catch (err) {
      toast.error(
        (err as any)?.response?.data?.message ||
          "Unable to reset password. Please try again.",
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="w-full bg-[var(--card-bg)] p-8 flex items-center justify-center min-h-[600px]">
      <div className="w-full max-w-[480px]">
        {/* Progress bar */}
        <div className="flex justify-between items-center mb-12 relative">
          <div className="absolute left-0 top-1/2 -translate-y-1/2 w-full h-1 bg-gray-100 dark:bg-gray-800 -z-10 rounded-full"></div>
          <div
            className="absolute left-0 top-1/2 -translate-y-1/2 h-1 bg-green-500 -z-10 rounded-full transition-all duration-500"
            style={{ width: step === 1 ? "0%" : step === 2 ? "50%" : "100%" }}
          ></div>

          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
              step >= 1
                ? "bg-green-500 text-white"
                : "bg-gray-200 text-gray-400"
            }`}
          >
            <Mail className="w-5 h-5" />
          </div>
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
              step >= 2
                ? "bg-green-500 text-white"
                : "bg-gray-200 dark:bg-gray-700 text-gray-400"
            }`}
          >
            <ShieldCheck className="w-5 h-5" />
          </div>
          <div
            className={`w-10 h-10 rounded-full flex items-center justify-center transition-colors ${
              step >= 3
                ? "bg-green-500 text-white"
                : "bg-gray-200 dark:bg-gray-700 text-gray-400"
            }`}
          >
            <KeyRound className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[var(--card-bg)]">
          {step === 1 && (
            <div className="animate-in fade-in slide-in-from-right-4">
              <h2 className="text-3xl font-display font-bold text-[var(--text-primary)] mb-2">
                Reset Password
              </h2>
              <p className="text-[var(--text-secondary)] mb-8">
                Enter your registered email address and choose how you want to
                receive the OTP.
              </p>

              <form onSubmit={handleSendOtp} className="space-y-6">
                <div>
                  <Label>Email Address</Label>
                  <Input
                    type="email"
                    placeholder="you@example.com"
                    icon={<Mail className="w-4 h-4" />}
                    required
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <button
                    type="button"
                    onClick={() => setMethod("email")}
                    className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                      method === "email"
                        ? "border-green-600 bg-green-50 text-green-700"
                        : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    Email
                  </button>
                  <button
                    type="button"
                    onClick={() => setMethod("sms")}
                    className={`rounded-2xl border px-4 py-3 text-sm font-medium transition ${
                      method === "sms"
                        ? "border-green-600 bg-green-50 text-green-700"
                        : "border-gray-200 bg-white text-gray-600 hover:border-gray-300"
                    }`}
                  >
                    SMS
                  </button>
                </div>
                <Button
                  type="submit"
                  className="w-full h-12 text-base"
                  isLoading={loading}
                >
                  Send OTP
                </Button>
              </form>
            </div>
          )}

          {step === 2 && (
            <div className="animate-in fade-in slide-in-from-right-4">
              <h2 className="text-3xl font-display font-bold text-[var(--text-primary)] mb-2">
                Verify OTP
              </h2>
              <p className="text-[var(--text-secondary)] mb-8">
                Enter the code sent to your registered{" "}
                {method === "sms" ? "phone" : "email"}.
              </p>

              <form onSubmit={handleVerifyOtp} className="space-y-8">
                <div className="flex justify-between gap-2">
                  {[1, 2, 3, 4, 5, 6].map((i) => (
                    <input
                      key={i}
                      type="text"
                      maxLength={1}
                      value={otp[i - 1] ?? ""}
                      onChange={(e) => {
                        const value = e.target.value.replace(/\D/g, "");
                        const next = otp.split("");
                        next[i - 1] = value;
                        setOtp(next.join(""));
                      }}
                      className="w-12 h-14 text-center text-2xl font-mono border-2 border-[var(--card-border)] rounded-xl focus:border-green-500 focus:ring-1 focus:ring-green-500 bg-[var(--input-bg)] text-[var(--text-primary)] outline-none"
                      placeholder="-"
                    />
                  ))}
                </div>

                <div className="flex items-center justify-between text-sm text-[var(--text-secondary)]">
                  <span>Didn't receive the code?</span>
                  <button
                    type="button"
                    onClick={() => setStep(1)}
                    className="text-green-600 font-semibold hover:text-green-700"
                  >
                    Resend
                  </button>
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 text-base"
                  isLoading={loading}
                >
                  Verify OTP
                </Button>
              </form>
            </div>
          )}

          {step === 3 && (
            <div className="animate-in fade-in slide-in-from-right-4">
              <h2 className="text-3xl font-display font-bold text-[var(--text-primary)] mb-2">
                New Password
              </h2>
              <p className="text-[var(--text-secondary)] mb-8">
                Create a new secure password.
              </p>

              <form onSubmit={handleResetPassword} className="space-y-5">
                <div>
                  <Label>New Password</Label>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    required
                    value={newPassword}
                    onChange={(e) => setNewPassword(e.target.value)}
                  />
                </div>
                <div>
                  <Label>Confirm Password</Label>
                  <Input
                    type="password"
                    placeholder="••••••••"
                    required
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                  />
                </div>
                <Button
                  type="submit"
                  className="w-full h-12 text-base"
                  isLoading={loading}
                >
                  Reset Password
                </Button>
              </form>
            </div>
          )}
        </div>

        <div className="mt-8 text-center">
          <Link
            to="/auth/login"
            className="inline-flex items-center text-sm font-medium text-gray-500 hover:text-[var(--text-primary)] transition-colors"
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back to Login
          </Link>
        </div>
      </div>
    </div>
  );
}
