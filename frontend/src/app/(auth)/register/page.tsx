"use client";

import { useState, type SyntheticEvent } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { useMutation } from "@tanstack/react-query";
import { User, Briefcase, Eye, EyeOff, Mail, ShieldCheck, UserPlus } from "lucide-react";
import { toast } from "sonner";

import {
  registerSchema,
  advocateRegisterSchema,
  type RegisterFormData,
  type AdvocateRegisterFormData,
} from "@/schemas/auth.schema";
import {
  sendOtp,
  verifyOtp,
  registerUser,
  registerAdvocate,
} from "@/services/auth.service";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";

type ApiError = { response?: { data?: { message?: string } } };

export default function RegisterPage() {
  const router = useRouter();
  const [step, setStep] = useState<"EMAIL" | "OTP" | "DETAILS">("EMAIL");
  const [role, setRole] = useState<"USER" | "LAWYER">("USER");
  const [email, setEmail] = useState("");
  const [otp, setOtp] = useState("");
  const [showPassword, setShowPassword] = useState(false);

  const userForm = useForm<RegisterFormData>({
    resolver: zodResolver(registerSchema),
  });

  const advocateForm = useForm<AdvocateRegisterFormData>({
    resolver: zodResolver(advocateRegisterSchema),
  });

  const sendOtpMutation = useMutation({
    mutationFn: sendOtp,
    onSuccess: (res) => {
      toast.success(res.message || "OTP sent to your email");
      setStep("OTP");
    },
    onError: (err: ApiError) => {
      toast.error(err.response?.data?.message || "Failed to send OTP");
    },
  });

  const verifyOtpMutation = useMutation({
    mutationFn: verifyOtp,
    onSuccess: (res) => {
      toast.success(res.message || "Email verified");
      userForm.setValue("email", email);
      advocateForm.setValue("email", email);
      setStep("DETAILS");
    },
    onError: (err: ApiError) => {
      toast.error(err.response?.data?.message || "Invalid OTP");
    },
  });

  const registerUserMutation = useMutation({
    mutationFn: registerUser,
    onSuccess: (res) => {
      toast.success(res.message || "Account created! Please sign in.");
      router.push("/login");
    },
    onError: (err: ApiError) => {
      toast.error(err.response?.data?.message || "Registration failed");
    },
  });

  const registerAdvocateMutation = useMutation({
    mutationFn: registerAdvocate,
    onSuccess: (res) => {
      toast.success(res.message || "Advocate account created! Please sign in.");
      router.push("/login");
    },
    onError: (err: ApiError) => {
      toast.error(err.response?.data?.message || "Registration failed");
    },
  });

  const handleSendOtp = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (!email.trim()) return toast.error("Please enter your email");
    sendOtpMutation.mutate(email.trim());
  };

  const handleVerifyOtp = (e: SyntheticEvent<HTMLFormElement>) => {
    e.preventDefault();
    if (otp.trim().length < 4) return toast.error("Please enter valid OTP");
    verifyOtpMutation.mutate({ email: email.trim(), otp: otp.trim() });
  };

  const isSubmitting =
    registerUserMutation.isPending || registerAdvocateMutation.isPending;

  return (
    <Card className="w-full max-w-md shadow-lg">
      <CardHeader className="text-center">
        <CardTitle className="text-2xl font-bold">Create Account</CardTitle>
        <CardDescription>
          {step === "EMAIL" && "Join India's premier legal platform"}
          {step === "OTP" && `Enter the OTP sent to ${email}`}
          {step === "DETAILS" && "Complete your profile details"}
        </CardDescription>
      </CardHeader>

      <CardContent>
        {step === "EMAIL" && (
          <form onSubmit={handleSendOtp} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="reg-email">Email Address</Label>
              <Input
                id="reg-email"
                type="email"
                placeholder="you@example.com"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={sendOtpMutation.isPending}
            >
              <Mail className="mr-2 h-4 w-4" />
              {sendOtpMutation.isPending ? "Sending OTP..." : "Send OTP"}
            </Button>
          </form>
        )}

        {step === "OTP" && (
          <form onSubmit={handleVerifyOtp} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="otp">OTP Code</Label>
              <Input
                id="otp"
                type="text"
                placeholder="Enter 6-digit OTP"
                value={otp}
                onChange={(e) => setOtp(e.target.value)}
              />
            </div>
            <Button
              type="submit"
              className="w-full"
              disabled={verifyOtpMutation.isPending}
            >
              <ShieldCheck className="mr-2 h-4 w-4" />
              {verifyOtpMutation.isPending ? "Verifying..." : "Verify OTP"}
            </Button>
            <Button
              type="button"
              variant="ghost"
              className="w-full text-xs"
              onClick={() => setStep("EMAIL")}
            >
              Change email address
            </Button>
          </form>
        )}

        {step === "DETAILS" && (
          <div className="space-y-5">
            <div className="space-y-2">
              <Label>I am a</Label>
              <div className="grid grid-cols-2 gap-3">
                <button
                  type="button"
                  onClick={() => setRole("USER")}
                  className={`flex flex-col items-center justify-center rounded-xl border p-4 text-center transition-all ${
                    role === "USER"
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background hover:bg-muted"
                  }`}
                >
                  <User className="mb-1.5 h-5 w-5" />
                  <span className="text-sm font-semibold">Legal Seeker</span>
                  <span className="text-[11px] opacity-80">
                    Looking for legal help
                  </span>
                </button>
                <button
                  type="button"
                  onClick={() => setRole("LAWYER")}
                  className={`flex flex-col items-center justify-center rounded-xl border p-4 text-center transition-all ${
                    role === "LAWYER"
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-background hover:bg-muted"
                  }`}
                >
                  <Briefcase className="mb-1.5 h-5 w-5" />
                  <span className="text-sm font-semibold">Advocate</span>
                  <span className="text-[11px] opacity-80">I practice law</span>
                </button>
              </div>
            </div>

            {role === "USER" ? (
              <form
                onSubmit={userForm.handleSubmit((data) =>
                  registerUserMutation.mutate(data),
                )}
                className="space-y-3"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>First Name</Label>
                    <Input placeholder="John" {...userForm.register("firstName")} />
                    {userForm.formState.errors.firstName && (
                      <p className="text-xs text-destructive">
                        {userForm.formState.errors.firstName.message}
                      </p>
                    )}
                  </div>
                  <div className="space-y-1">
                    <Label>Last Name</Label>
                    <Input placeholder="Doe" {...userForm.register("lastName")} />
                    {userForm.formState.errors.lastName && (
                      <p className="text-xs text-destructive">
                        {userForm.formState.errors.lastName.message}
                      </p>
                    )}
                  </div>
                </div>

                <div className="space-y-1">
                  <Label>Phone Number (Optional)</Label>
                  <Input
                    placeholder="9876543210"
                    {...userForm.register("phoneNumber", {
                      setValueAs: (v: string) => (v === "" ? undefined : v),
                    })}
                  />
                  {userForm.formState.errors.phoneNumber && (
                    <p className="text-xs text-destructive">
                      {userForm.formState.errors.phoneNumber.message}
                    </p>
                  )}
                </div>

                <div className="space-y-1">
                  <Label>Password</Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Min. 8 characters"
                      {...userForm.register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                  {userForm.formState.errors.password && (
                    <p className="text-xs text-destructive">
                      {userForm.formState.errors.password.message}
                    </p>
                  )}
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  <UserPlus className="mr-2 h-4 w-4" />
                  {isSubmitting ? "Creating..." : "Create Account"}
                </Button>
              </form>
            ) : (
              <form
                onSubmit={advocateForm.handleSubmit((data) =>
                  registerAdvocateMutation.mutate(data),
                )}
                className="space-y-3"
              >
                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>First Name</Label>
                    <Input
                      placeholder="Rahul"
                      {...advocateForm.register("firstName")}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Last Name</Label>
                    <Input
                      placeholder="Sharma"
                      {...advocateForm.register("lastName")}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Phone Number</Label>
                    <Input
                      placeholder="9876543210"
                      {...advocateForm.register("phoneNumber")}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Bar Council No.</Label>
                    <Input
                      placeholder="MH/1234/2020"
                      {...advocateForm.register("barCouncilNumber")}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>City</Label>
                    <Input placeholder="Mumbai" {...advocateForm.register("city")} />
                  </div>
                  <div className="space-y-1">
                    <Label>State</Label>
                    <Input
                      placeholder="Maharashtra"
                      {...advocateForm.register("state")}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-3">
                  <div className="space-y-1">
                    <Label>Country</Label>
                    <Input
                      placeholder="India"
                      {...advocateForm.register("country")}
                    />
                  </div>
                  <div className="space-y-1">
                    <Label>Pincode</Label>
                    <Input
                      placeholder="400001"
                      {...advocateForm.register("pincode")}
                    />
                  </div>
                </div>

                <div className="space-y-1">
                  <Label>Password</Label>
                  <div className="relative">
                    <Input
                      type={showPassword ? "text" : "password"}
                      placeholder="Min. 8 characters"
                      {...advocateForm.register("password")}
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword((p) => !p)}
                      className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground"
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </button>
                  </div>
                </div>

                <Button type="submit" className="w-full" disabled={isSubmitting}>
                  <UserPlus className="mr-2 h-4 w-4" />
                  {isSubmitting ? "Creating..." : "Create Advocate Account"}
                </Button>
              </form>
            )}
          </div>
        )}
      </CardContent>

      <CardFooter className="justify-center border-t pt-4">
        <p className="text-sm text-muted-foreground">
          Already have an account?{" "}
          <Link
            href="/login"
            className="font-medium text-foreground hover:underline"
          >
            Sign In →
          </Link>
        </p>
      </CardFooter>
    </Card>
  );
}