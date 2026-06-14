import * as React from "react";
import { Link, useNavigate } from "react-router";
import { Wheat, Tractor, Store, ArrowLeft } from "lucide-react";
import { toast } from "sonner";
import { Button } from "../../components/ui/Button";
import { Input, Label, Textarea } from "../../components/ui/Input";
import { useAuth } from "../../context/useAuth";

export function Register() {
  const navigate = useNavigate();
  const { register } = useAuth();
  const [step, setStep] = React.useState<1 | 2>(1);
  const [role, setRole] = React.useState<"farmer" | "retailer" | null>(null);
  const [firstName, setFirstName] = React.useState("");
  const [lastName, setLastName] = React.useState("");
  const [username, setUsername] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [phone, setPhone] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [address, setAddress] = React.useState("");
  const [isLoading, setIsLoading] = React.useState(false);

  const handleRoleSelect = (selected: "farmer" | "retailer") => {
    setRole(selected);
    setStep(2);
  };

  return (
    <>
      <div className="hidden md:flex md:w-[55%] bg-gradient-to-br from-[#052e16] to-[#14532d] p-10 flex-col justify-between relative overflow-hidden">
        <div className="relative z-10">
          <div className="flex items-center gap-2 mb-16">
            <div className="w-10 h-10 bg-white/10 backdrop-blur-md rounded-xl flex items-center justify-center">
              <Wheat className="w-6 h-6 text-green-400" />
            </div>
            <span className="font-display font-bold text-2xl text-white tracking-tight">
              KrishiSetu
            </span>
          </div>

          <h1 className="text-4xl font-display font-bold text-white mb-10 leading-tight">
            Join KrishiSetu today.
          </h1>

          <div className="space-y-6">
            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-[20px] border border-white/10">
              <div className="flex items-center gap-4 mb-3">
                <div className="p-3 bg-green-500/20 rounded-xl text-green-400">
                  <Tractor className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white">For Farmers</h3>
              </div>
              <p className="text-green-50/80">
                List your harvest directly to thousands of verified retailers
                and get the best price for your hard work.
              </p>
            </div>

            <div className="bg-white/10 backdrop-blur-sm p-6 rounded-[20px] border border-white/10">
              <div className="flex items-center gap-4 mb-3">
                <div className="p-3 bg-blue-500/20 rounded-xl text-blue-400">
                  <Store className="w-6 h-6" />
                </div>
                <h3 className="text-xl font-bold text-white">For Retailers</h3>
              </div>
              <p className="text-green-50/80">
                Source fresh produce directly from farms with transparent
                pricing and secure payments.
              </p>
            </div>
          </div>
        </div>
      </div>

      <div className="w-full md:w-[45%] bg-[var(--card-bg)] p-8 md:p-12 flex items-center justify-center overflow-y-auto">
        <div className="w-full max-w-[420px] py-8">
          {step === 1 ? (
            <div className="animate-in fade-in slide-in-from-bottom-4 duration-500">
              <div className="mb-8">
                <h2 className="text-3xl font-display font-bold text-[var(--text-primary)] mb-2">
                  Create Account
                </h2>
                <p className="text-[var(--text-secondary)]">
                  How do you want to use KrishiSetu?
                </p>
              </div>

              <div className="space-y-4">
                <button
                  onClick={() => handleRoleSelect("farmer")}
                  className="w-full flex items-center gap-4 p-5 rounded-[20px] border-2 border-[var(--card-border)] hover:border-green-500 hover:bg-green-50 dark:hover:bg-green-900/10 transition-all group text-left"
                >
                  <div className="w-14 h-14 bg-green-100 dark:bg-green-900/40 text-green-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Tractor className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-[var(--text-primary)] mb-1">
                      I am a Farmer
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                      I want to sell my crops
                    </p>
                  </div>
                </button>

                <button
                  onClick={() => handleRoleSelect("retailer")}
                  className="w-full flex items-center gap-4 p-5 rounded-[20px] border-2 border-[var(--card-border)] hover:border-blue-500 hover:bg-blue-50 dark:hover:bg-blue-900/10 transition-all group text-left"
                >
                  <div className="w-14 h-14 bg-blue-100 dark:bg-blue-900/40 text-blue-600 rounded-full flex items-center justify-center group-hover:scale-110 transition-transform">
                    <Store className="w-7 h-7" />
                  </div>
                  <div>
                    <h3 className="font-bold text-lg text-[var(--text-primary)] mb-1">
                      I am a Retailer
                    </h3>
                    <p className="text-sm text-[var(--text-secondary)]">
                      I want to buy crops
                    </p>
                  </div>
                </button>
              </div>

              <p className="mt-8 text-center text-sm text-[var(--text-secondary)]">
                Already have an account?{" "}
                <Link
                  to="/auth/login"
                  className="font-semibold text-green-600 hover:text-green-700"
                >
                  Sign in
                </Link>
              </p>
            </div>
          ) : (
            <div className="animate-in fade-in slide-in-from-right-8 duration-500">
              <button
                onClick={() => setStep(1)}
                className="flex items-center text-sm font-medium text-gray-500 hover:text-[var(--text-primary)] mb-6 transition-colors"
              >
                <ArrowLeft className="w-4 h-4 mr-1" />
                Change role
              </button>

              <div className="mb-6">
                <h2 className="text-3xl font-display font-bold text-[var(--text-primary)] mb-2">
                  Complete Profile
                </h2>
                <p className="text-[var(--text-secondary)] flex items-center">
                  Registering as a{" "}
                  <span className="font-bold ml-1 text-[var(--text-primary)] capitalize">
                    {role}
                  </span>
                </p>
              </div>

              <form
                className="space-y-4"
                onSubmit={async (e) => {
                  e.preventDefault();
                  if (!role) return;

                  setIsLoading(true);

                  try {
                    await register({
                      fullName: `${firstName.trim()} ${lastName.trim()}`.trim(),
                      username:
                        username.trim() ||
                        `${firstName.trim()}${lastName.trim()}`.toLowerCase(),
                      email,
                      password,
                      phoneNumber: phone,
                      address,
                      role: role.toUpperCase() as
                        | "FARMER"
                        | "RETAILER"
                        | "ADMIN",
                    });

                    toast.success(
                      "Account created successfully. Please sign in.",
                    );
                    navigate("/auth/login");
                  } catch (error) {
                    toast.error(
                      (error as Error).message ||
                        "Unable to register. Please try again.",
                    );
                  } finally {
                    setIsLoading(false);
                  }
                }}
              >
                <div className="grid grid-cols-2 gap-4">
                  <div>
                    <Label>First Name</Label>
                    <Input
                      value={firstName}
                      onChange={(e) => setFirstName(e.target.value)}
                      placeholder="Ravi"
                      required
                    />
                  </div>
                  <div>
                    <Label>Last Name</Label>
                    <Input
                      value={lastName}
                      onChange={(e) => setLastName(e.target.value)}
                      placeholder="Kumar"
                      required
                    />
                  </div>
                </div>

                <div>
                  <Label>Username</Label>
                  <Input
                    value={username}
                    onChange={(e) => setUsername(e.target.value)}
                    placeholder="ravi.kumar"
                    required
                  />
                </div>

                <div>
                  <Label>Email Address</Label>
                  <Input
                    value={email}
                    onChange={(e) => setEmail(e.target.value)}
                    type="email"
                    placeholder="you@example.com"
                    required
                  />
                </div>

                <div>
                  <Label>Phone Number</Label>
                  <Input
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    type="tel"
                    placeholder="+91"
                    required
                  />
                </div>

                <div>
                  <Label>Password</Label>
                  <Input
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    type="password"
                    placeholder="Create a strong password"
                    required
                  />
                  <div className="mt-2 flex gap-1 h-1.5">
                    <div className="flex-1 bg-green-500 rounded-full"></div>
                    <div className="flex-1 bg-green-500 rounded-full"></div>
                    <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                    <div className="flex-1 bg-gray-200 dark:bg-gray-700 rounded-full"></div>
                  </div>
                  <p className="text-[10px] text-gray-500 mt-1">
                    Medium strength
                  </p>
                </div>

                <div>
                  <Label>Full Address</Label>
                  <Textarea
                    value={address}
                    onChange={(e) => setAddress(e.target.value)}
                    placeholder="Enter your full address"
                    rows={2}
                    required
                  />
                </div>

                <Button
                  type="submit"
                  className="w-full h-12 text-base mt-4"
                  isLoading={isLoading}
                >
                  Create Account
                </Button>
              </form>
            </div>
          )}
        </div>
      </div>
    </>
  );
}
