import * as React from "react";
import { Link, useNavigate } from "react-router";
import { Wheat, Mail, Lock } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../../components/ui/Button";
import { Input, Label } from "../../components/ui/Input";
import { useAuth } from "../../context/useAuth";

export function Login() {
  const navigate = useNavigate();
  const { login } = useAuth();
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [showPassword, setShowPassword] = React.useState(false);
  const [isLoading, setIsLoading] = React.useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      const user = await login({ email, password });
      const role = String(user?.role || "FARMER").toLowerCase();
      if (role === "admin") {
        navigate("/admin");
      } else if (role === "retailer") {
        navigate("/retailer");
      } else {
        navigate("/farmer");
      }
    } catch (error) {
      toast.error(
        (error as Error).message || "Unable to sign in. Please try again.",
      );
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <>
      <div className="w-full md:w-[55%] bg-gradient-to-br from-[#052e16] to-[#14532d] p-10 flex flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-16">
            <div className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center">
              <Wheat className="w-6 h-6 text-green-400" />
            </div>
            <span className="font-display font-bold text-2xl text-white tracking-tight">
              KrishiSetu
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl font-display font-bold text-white mb-6 leading-tight">
            From farm to marketplace in just a few simple steps.
          </h1>

          <div className="space-y-6 mt-12">
            {[
              "List your crops with high quality images",
              "Get competitive bids from verified retailers",
              "Accept offers and process payments securely",
              "Grow your agricultural business",
            ].map((feature, i) => (
              <div key={i} className="flex items-center gap-4">
                <div className="w-8 h-8 rounded-full bg-green-500/20 text-green-300 flex items-center justify-center font-bold font-mono text-sm border border-green-400/30">
                  {i + 1}
                </div>
                <p className="text-green-50 text-lg font-medium">{feature}</p>
              </div>
            ))}
          </div>
        </div>

        {/* Abstract shapes */}
        <div className="absolute -bottom-24 -right-24 w-96 h-96 bg-green-500/20 rounded-full blur-3xl"></div>
        <div className="absolute top-1/4 -left-24 w-64 h-64 bg-amber-500/10 rounded-full blur-3xl"></div>
      </div>

      <div className="w-full md:w-[45%] bg-[var(--card-bg)] p-8 md:p-12 flex items-center justify-center">
        <div className="w-full max-w-[420px]">
          <div className="mb-8">
            <h2 className="text-3xl font-display font-bold text-[var(--text-primary)] mb-2">
              Welcome back
            </h2>
            <p className="text-[var(--text-secondary)]">
              Sign in to your account to continue
            </p>
          </div>

          <form onSubmit={handleSubmit} className="space-y-5">
            <div>
              <Label htmlFor="email">Email Address</Label>
              <Input
                id="email"
                type="email"
                placeholder="you@example.com"
                icon={<Mail className="w-4 h-4" />}
                required
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <div>
              <div className="flex justify-between items-center mb-[6px]">
                <Label htmlFor="password" className="mb-0">
                  Password
                </Label>
                <Link
                  to="/auth/forgot-password"
                  className="text-sm font-medium text-green-600 hover:text-green-700"
                >
                  Forgot password?
                </Link>
              </div>
              <div className="relative">
                <Input
                  id="password"
                  type={showPassword ? "text" : "password"}
                  placeholder="••••••••"
                  icon={<Lock className="w-4 h-4" />}
                  required
                  onChange={(e) => setPassword(e.target.value)}
                />
                <button
                  type="button"
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-gray-500 hover:text-gray-700"
                  onClick={() => setShowPassword(!showPassword)}
                >
                  {showPassword ? "Hide" : "Show"}
                </button>
              </div>
            </div>

            <Button
              type="submit"
              className="w-full h-12 text-base mt-2"
              isLoading={isLoading}
              onClick={handleSubmit}
            >
              Sign in
            </Button>
          </form>

          <p className="mt-8 text-center text-sm text-[var(--text-secondary)]">
            Don't have an account?{" "}
            <Link
              to="/auth/register"
              className="font-semibold text-green-600 hover:text-green-700 transition-colors"
            >
              Create account
            </Link>
          </p>
        </div>
      </div>
    </>
  );
}
