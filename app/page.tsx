"use client";

import React from "react"

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { GraduationCap, Lock, User, ChevronRight, ShieldCheck, RefreshCw } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { ThemeToggle } from "@/components/theme-toggle";

const API_BASE_URL = process.env.NEXT_PUBLIC_API_BASE_URL ?? "http://localhost:8000";

export default function LoginPage() {
  const router = useRouter();
  const { login, register, user, isLoading: authLoading } = useAuth();
  const [isLoading, setIsLoading] = useState(false);
  const [role, setRole] = useState<string>("admin");
  const [email, setEmail] = useState("");
  const [name, setName] = useState("");
  const [department, setDepartment] = useState("");
  const [sectionName, setSectionName] = useState("");
  const [preferredSubjectsInput, setPreferredSubjectsInput] = useState("");
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [mode, setMode] = useState<"login" | "register">("login");

  const resolveUiError = (err: unknown, fallback: string): string => {
    const detail = err instanceof Error ? err.message : fallback;
    if (detail === "Failed to fetch") {
      return `Cannot reach backend API at ${API_BASE_URL}. Start backend server and retry.`;
    }
    return detail;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    setError(null);
    setMessage(null);

    try {
      if (mode === "register") {
        if (!name.trim()) {
          throw new Error("Name is required");
        }
        if (role === "student" && !sectionName.trim()) {
          throw new Error("Section is required for student registration");
        }
        if (password !== confirmPassword) {
          throw new Error("Passwords do not match");
        }
        await register({
          role: role as any,
          email,
          password,
          name: name.trim(),
          department: department.trim() || undefined,
          section_name: role === "student" ? (sectionName.trim() || undefined) : undefined,
          preferred_subject_codes:
            role === "faculty"
              ? preferredSubjectsInput
                  .split(",")
                  .map((item) => item.trim())
                  .filter(Boolean)
              : undefined,
        });
        setMessage("Registration successful. Sign in with your credentials.");
        setPassword("");
        setConfirmPassword("");
        setSectionName("");
        setPreferredSubjectsInput("");
        setMode("login");
      } else {
        if (!email.trim() || !password.trim()) {
          throw new Error("Email and password are required");
        }
        await login({ role: role as any, email, password });
      }
    } catch (err) {
      setError(resolveUiError(err, "Unable to sign in"));
    } finally {
      setIsLoading(false);
    }
  };

  React.useEffect(() => {
    if (authLoading) {
      return;
    }
    if (user) {
      if (user.role === "student") {
        router.replace("/student-dashboard");
      } else if (user.role === "faculty") {
        router.replace("/faculty-dashboard");
      } else {
        router.replace("/dashboard");
      }
    }
  }, [authLoading, router, user]);

  return (
    <div className="relative min-h-screen flex">
      <div className="absolute right-4 top-4 z-20">
        <ThemeToggle />
      </div>
      {/* Left Panel - Branding */}
      <div className="hidden lg:flex lg:w-[55%] xl:w-[56%] bg-gradient-to-b from-primary via-primary to-[#8f006a] flex-col justify-between p-12 xl:p-16">
        <div className="flex items-center gap-3">
          <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary-foreground/10">
            <GraduationCap className="h-7 w-7 text-primary-foreground" />
          </div>
          <span className="text-2xl font-semibold text-primary-foreground">ShedForge</span>
        </div>

        <div className="space-y-8 max-w-2xl">
          <h1 className="text-4xl xl:text-6xl font-semibold text-primary-foreground leading-tight text-balance">
            Timetable Scheduling System
          </h1>
          <p className="text-lg xl:text-2xl text-primary-foreground/85 max-w-2xl leading-relaxed">
            ShedForge is an optimization-first academic scheduling platform built for high-volume institutional operations.
            It combines automation, governance, and live visibility to generate reliable timetables faster with fewer manual corrections.
          </p>

          <div className="rounded-2xl border border-primary-foreground/20 bg-primary-foreground/8 p-5 xl:p-6 space-y-4">
            <p className="text-sm xl:text-base uppercase tracking-[0.12em] text-primary-foreground/80">Why ShedForge Stands Out</p>
            <div className="grid grid-cols-1 gap-3 xl:gap-4 text-primary-foreground/85">
              <p className="text-base xl:text-lg">Conflict-first generation with multi-objective optimization at scale.</p>
              <p className="text-base xl:text-lg">Live algorithm visibility with convergence logs and transparent resolution flow.</p>
              <p className="text-base xl:text-lg">Program-scoped data architecture for clean separation and reliable governance.</p>
            </div>
          </div>

          <div className="space-y-4">
            <p className="text-sm xl:text-base uppercase tracking-[0.12em] text-primary-foreground/75">Methodology</p>
            <div className="flex flex-col gap-3 text-primary-foreground/80">
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-foreground/12">
                  <span className="text-sm font-medium text-primary-foreground">1</span>
                </div>
                <span>Genetic hyperparameter tuning for scenario-specific search control.</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-foreground/12">
                  <span className="text-sm font-medium text-primary-foreground">2</span>
                </div>
                <span>MOEA exploration to discover high-quality feasible timetable regions.</span>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex h-8 w-8 items-center justify-center rounded-full bg-primary-foreground/12">
                  <span className="text-sm font-medium text-primary-foreground">3</span>
                </div>
                <span>Simulated Annealing exploitation and automated conflict repair for final refinement.</span>
              </div>
            </div>
          </div>
        </div>

        <p className="text-sm text-primary-foreground/55">
          ShedForge Campus Scheduling
        </p>
      </div>

      {/* Right Panel - Login Form */}
      <div className="flex-1 flex items-center justify-center px-6 py-10 lg:px-10 xl:px-14 bg-background">
        <div className="w-full max-w-2xl xl:max-w-3xl space-y-8">
          {/* Mobile Logo */}
          <div className="lg:hidden flex items-center justify-center gap-3 mb-8">
            <div className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary">
              <GraduationCap className="h-7 w-7 text-primary-foreground" />
            </div>
            <span className="text-2xl font-semibold text-foreground">ShedForge</span>
          </div>

          <Card className="border-border shadow-md min-h-[500px]">
            <CardHeader className="space-y-2 pb-6 px-6 pt-6 md:px-10 md:pt-10">
              <CardTitle className="text-3xl font-semibold">
                {mode === "register" ? "Create account" : "Sign in"}
              </CardTitle>
              <CardDescription>
                {mode === "register"
                  ? "Create your account with institutional details."
                  : "Sign in with your role, email, and password."}
              </CardDescription>
            </CardHeader>
            <CardContent className="px-6 pb-6 md:px-10 md:pb-10">
              <form onSubmit={handleSubmit} className="space-y-6" noValidate>
                {mode === "register" ? (
                  <>
                    <div className="space-y-2">
                      <Label htmlFor="name">Full name</Label>
                      <Input
                        id="name"
                        type="text"
                        value={name}
                        onChange={(e) => setName(e.target.value)}
                      />
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="department">Department (optional)</Label>
                      <Input
                        id="department"
                        type="text"
                        value={department}
                        onChange={(e) => setDepartment(e.target.value)}
                      />
                    </div>
                    {role === "student" ? (
                      <div className="space-y-2">
                        <Label htmlFor="section-name">Section</Label>
                        <Input
                          id="section-name"
                          type="text"
                          value={sectionName}
                          onChange={(e) => setSectionName(e.target.value)}
                        />
                      </div>
                    ) : null}
                    {role === "faculty" ? (
                      <div className="space-y-2">
                        <Label htmlFor="preferred-subjects">Preferred Subjects (optional)</Label>
                        <Input
                          id="preferred-subjects"
                          type="text"
                          value={preferredSubjectsInput}
                          onChange={(e) => setPreferredSubjectsInput(e.target.value)}
                        />
                      </div>
                    ) : null}
                  </>
                ) : null}
                <div className="space-y-2">
                  <Label htmlFor="role">I am a...</Label>
                  <Select value={role} onValueChange={setRole}>
                    <SelectTrigger id="role">
                      <SelectValue/>
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="admin">Administrator / Scheduler</SelectItem>
                      <SelectItem value="faculty">Faculty Member</SelectItem>
                      <SelectItem value="student">Student</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="email">Email</Label>
                  <div className="relative">
                    <User className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="email"
                      type="email"
                      className="pl-10"
                      value={email}
                      onChange={(e) => setEmail(e.target.value)}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="password">Password</Label>
                  <div className="relative">
                    <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                    <Input
                      id="password"
                      type="password"
                      className="pl-10"
                      value={password}
                      onChange={(e) => setPassword(e.target.value)}
                      disabled={isLoading}
                    />
                  </div>
                </div>

                {mode === "register" ? (
                  <div className="space-y-2">
                    <Label htmlFor="confirm-password">Confirm password</Label>
                    <div className="relative">
                      <Lock className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                      <Input
                        id="confirm-password"
                        type="password"
                        className="pl-10"
                        value={confirmPassword}
                        onChange={(e) => setConfirmPassword(e.target.value)}
                      />
                    </div>
                  </div>
                ) : null}

                {message ? <p className="text-sm text-success">{message}</p> : null}
                {error ? <p className="text-sm text-destructive">{error}</p> : null}

                <Button type="submit" className="w-full" disabled={isLoading}>
                  {isLoading ? (
                    <span className="flex items-center gap-2">
                      <span className="h-4 w-4 animate-spin rounded-full border-2 border-current border-t-transparent" />
                      {mode === "register" ? "Creating account..." : "Signing in..."}
                    </span>
                  ) : (
                    <span className="flex items-center gap-2">
                      {mode === "register" ? "Create account" : `Sign In as ${role.charAt(0).toUpperCase() + role.slice(1)}`}
                      <ChevronRight className="h-4 w-4" />
                    </span>
                  )}
                </Button>
              </form>
            </CardContent>
          </Card>

          <div className="text-center text-sm text-muted-foreground space-y-2">
            {mode === "register" ? (
              <button
                type="button"
                className="block mx-auto text-primary hover:underline"
                onClick={() => {
                  setMode("login");
                  setError(null);
                  setMessage(null);
                }}
              >
                Already have an account? Sign in
              </button>
            ) : (
              <button
                type="button"
                className="text-primary hover:underline"
                onClick={() => {
                  setMode("register");
                  setError(null);
                  setMessage(null);
                }}
              >
                Need an account? Register
              </button>
            )}
            <p>Contact your department administrator if you need account access.</p>
          </div>
        </div>
      </div>
    </div>
  );
}
