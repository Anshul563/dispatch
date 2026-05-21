"use client";

import React, { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import {
  User,
  Monitor,
  Shield,
  Smartphone,
  LogOut,
  QrCode,
  CheckCircle2,
  AlertTriangle,
  KeyRound,
  Eye,
  EyeOff,
  Copy,
  Download,
  Camera,
} from "lucide-react";
import QRCode from "react-qr-code";
import { UploadButton } from "@/lib/uploadthing";

type SessionData = {
  id: string;
  token: string;
  userId: string;
  userAgent?: string | null;
  ipAddress?: string | null;
  createdAt: Date;
  updatedAt: Date;
  expiresAt: Date;
  isCurrent?: boolean;
};

export default function ProfilePage() {
  const { data: session, isPending } = authClient.useSession();

  return (
    <div className="mx-auto max-w-4xl space-y-8 p-6 text-zinc-100">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Profile & Security</h1>
        <p className="text-sm text-zinc-400">Manage your personal account settings, active devices, and two-factor authentication.</p>
      </div>

      {isPending ? (
        <div className="flex h-64 items-center justify-center text-zinc-500">Loading session data...</div>
      ) : (
        <Tabs defaultValue="profile" className="w-full space-y-6">
          <TabsList className="bg-zinc-950/60 border border-border/50 p-1 w-full max-w-md grid grid-cols-3 rounded-lg">
            <TabsTrigger value="profile" className="flex items-center gap-2 text-sm">
              <User className="h-4 w-4" /> Profile
            </TabsTrigger>
            <TabsTrigger value="devices" className="flex items-center gap-2 text-sm">
              <Monitor className="h-4 w-4" /> Devices
            </TabsTrigger>
            <TabsTrigger value="security" className="flex items-center gap-2 text-sm">
              <Shield className="h-4 w-4" /> Security
            </TabsTrigger>
          </TabsList>

          <TabsContent value="profile">
            <ProfileTab session={session} />
          </TabsContent>

          <TabsContent value="devices">
            <DevicesTab />
          </TabsContent>

          <TabsContent value="security">
            <SecurityTab session={session} />
          </TabsContent>
        </Tabs>
      )}
    </div>
  );
}

// ==================== PROFILE TAB ====================

function ProfileTab({ session }: { session: object | null | undefined }) {
  const user = (session as any)?.user || {};
  const [name, setName] = useState(user?.name || "");
  const [email] = useState(user?.email || "");
  const [image, setImage] = useState(user?.image || "");
  const [currentPassword, setCurrentPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [uploading, setUploading] = useState(false);

  const handleUpdateProfile = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const { error } = await authClient.updateUser({
        name,
      });

      if (error) {
        throw new Error(error.message);
      }

      setSuccessMessage("Profile updated successfully!");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to update profile.");
    } finally {
      setLoading(false);
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMessage("");
    setErrorMessage("");

    if (newPassword !== confirmPassword) {
      setErrorMessage("New passwords do not match.");
      setLoading(false);
      return;
    }

    if (newPassword.length < 8) {
      setErrorMessage("Password must be at least 8 characters.");
      setLoading(false);
      return;
    }

    try {
      const { error } = await authClient.changePassword({
        currentPassword,
        newPassword,
        revokeOtherSessions: true,
      });

      if (error) {
        throw new Error(error.message);
      }

      setSuccessMessage("Password changed successfully! All other sessions have been revoked.");
      setCurrentPassword("");
      setNewPassword("");
      setConfirmPassword("");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to change password.");
    } finally {
      setLoading(false);
    }
  };

  const initials = user?.name
    ? user.name
        .split(" ")
        .map((n: string) => n[0])
        .join("")
        .toUpperCase()
        .slice(0, 2)
    : "US";

  return (
    <div className="space-y-6">
      <Card className="border-border/40 bg-card/25 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="text-xl">Personal Information</CardTitle>
          <CardDescription className="text-zinc-400">Update your display name and avatar.</CardDescription>
        </CardHeader>
        <CardContent>
          {successMessage && (
            <div className="mb-6 flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-400">
              <CheckCircle2 className="h-4 w-4" /> {successMessage}
            </div>
          )}
          {errorMessage && (
            <div className="mb-6 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              <AlertTriangle className="h-4 w-4" /> {errorMessage}
            </div>
          )}

          <div className="flex items-center gap-4 mb-6">
            <div className="relative group">
              <Avatar className="h-16 w-16 rounded-lg">
                {image && <AvatarImage src={image} alt={user.name} />}
                <AvatarFallback className="rounded-lg text-lg">{initials}</AvatarFallback>
              </Avatar>
              <div className="absolute inset-0 flex items-center justify-center bg-black/50 rounded-lg opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <Camera className="h-5 w-5 text-white" />
              </div>
            </div>
            <div>
              <p className="font-semibold text-zinc-100">{user?.name}</p>
              <p className="text-sm text-zinc-400">{user?.email}</p>
            </div>
          </div>

          <div className="mb-6 max-w-xs">
            <UploadButton
              endpoint="profileImage"
              onUploadBegin={() => setUploading(true)}
              onClientUploadComplete={(res) => {
                if (res?.[0]?.ufsUrl) {
                  setImage(res[0].ufsUrl);
                  authClient.updateUser({ image: res[0].ufsUrl });
                  setSuccessMessage("Profile picture updated!");
                }
                setUploading(false);
              }}
              onUploadError={(error: Error) => {
                setErrorMessage(error.message || "Failed to upload image.");
                setUploading(false);
              }}
              appearance={{
                button: "ut-ready:bg-zinc-800 ut-ready:hover:bg-zinc-700 ut-ready:text-zinc-200 text-xs font-medium px-3 py-2 rounded-lg border border-zinc-700",
                allowedContent: "hidden",
                container: "w-full",
              }}
            />
            {uploading && <p className="text-xs text-zinc-500 mt-2">Uploading...</p>}
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="display-name" className="text-zinc-300">Display Name</Label>
              <Input
                id="display-name"
                type="text"
                value={name}
                onChange={(e) => setName(e.target.value)}
                className="border-border bg-zinc-950/30"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="email-display" className="text-zinc-300">Email</Label>
              <Input
                id="email-display"
                type="email"
                value={email}
                disabled
                className="border-border bg-zinc-950/30 opacity-60 cursor-not-allowed"
              />
              <p className="text-xs text-zinc-500">Email cannot be changed. Contact an administrator if needed.</p>
            </div>

            <Button type="submit" disabled={loading} className="bg-primary text-primary-foreground hover:bg-primary/90">
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card className="border-border/40 bg-card/25 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="text-xl">Change Password</CardTitle>
          <CardDescription className="text-zinc-400">Update your password. This will revoke all other active sessions.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-password" className="text-zinc-300">Current Password</Label>
              <div className="relative">
                <Input
                  id="current-password"
                  type={showPassword ? "text" : "password"}
                  value={currentPassword}
                  onChange={(e) => setCurrentPassword(e.target.value)}
                  className="border-border bg-zinc-950/30 pr-10"
                  required
                />
                <button
                  type="button"
                  onClick={() => setShowPassword(!showPassword)}
                  className="absolute right-3 top-1/2 -translate-y-1/2 text-zinc-400 hover:text-zinc-200"
                >
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="new-password" className="text-zinc-300">New Password</Label>
              <Input
                id="new-password"
                type={showPassword ? "text" : "password"}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                className="border-border bg-zinc-950/30"
                required
                minLength={8}
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="confirm-password" className="text-zinc-300">Confirm New Password</Label>
              <Input
                id="confirm-password"
                type={showPassword ? "text" : "password"}
                value={confirmPassword}
                onChange={(e) => setConfirmPassword(e.target.value)}
                className="border-border bg-zinc-950/30"
                required
                minLength={8}
              />
            </div>

            <Button type="submit" disabled={loading} className="bg-primary text-primary-foreground hover:bg-primary/90">
              <KeyRound className="mr-2 h-4 w-4" /> {loading ? "Updating..." : "Change Password"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

// ==================== DEVICES TAB ====================

function DevicesTab() {
  const [sessions, setSessions] = useState<SessionData[]>([]);
  const [loading, setLoading] = useState(true);
  const [revoking, setRevoking] = useState<string | null>(null);
  const [successMessage, setSuccessMessage] = useState("");

  React.useEffect(() => {
    let cancelled = false;

    async function fetchSessions() {
      try {
        const { data, error } = await authClient.listSessions();
        if (error) throw new Error(error.message);
        if (!cancelled) setSessions(data || []);
      } catch (err) {
        console.error("Failed to fetch sessions:", err);
      } finally {
        if (!cancelled) setLoading(false);
      }
    }

    fetchSessions();
    return () => { cancelled = true; };
  }, []);

  const handleRevokeSession = async (token: string) => {
    setRevoking(token);
    setSuccessMessage("");

    try {
      const { error } = await authClient.revokeSession({ token });
      if (error) throw new Error(error.message);

      setSuccessMessage("Session revoked successfully.");
      setSessions((prev) => prev.filter((s) => s.token !== token));
    } catch (err) {
      console.error("Failed to revoke session:", err);
    } finally {
      setRevoking(null);
    }
  };

  const handleRevokeAllOther = async () => {
    setLoading(true);
    setSuccessMessage("");

    try {
      const { error } = await authClient.revokeOtherSessions();
      if (error) throw new Error(error.message);

      setSuccessMessage("All other sessions have been revoked.");
      const { data } = await authClient.listSessions();
      setSessions(data || []);
    } catch (err) {
      console.error("Failed to revoke other sessions:", err);
    } finally {
      setLoading(false);
    }
  };

  const getDeviceIcon = (userAgent?: string | null) => {
    if (!userAgent) return <Monitor className="h-5 w-5 text-zinc-400" />;
    const ua = userAgent.toLowerCase();
    if (/mobile|android|iphone|ipad|ipod/i.test(ua)) {
      return <Smartphone className="h-5 w-5 text-zinc-400" />;
    }
    return <Monitor className="h-5 w-5 text-zinc-400" />;
  };

  const getDeviceName = (userAgent?: string | null) => {
    if (!userAgent) return "Unknown Device";
    const ua = userAgent.toLowerCase();
    if (/firefox/i.test(ua)) return "Firefox";
    if (/edg/i.test(ua)) return "Edge";
    if (/chrome/i.test(ua)) return "Chrome";
    if (/safari/i.test(ua)) return "Safari";
    if (/mobile/i.test(ua)) return "Mobile Browser";
    return "Desktop Browser";
  };

  const getOSName = (userAgent?: string | null) => {
    if (!userAgent) return "Unknown OS";
    const ua = userAgent.toLowerCase();
    if (/windows/i.test(ua)) return "Windows";
    if (/macintosh|mac os x/i.test(ua)) return "macOS";
    if (/linux/i.test(ua)) return "Linux";
    if (/android/i.test(ua)) return "Android";
    if (/iphone|ipad|ipod/i.test(ua)) return "iOS";
    return "Unknown OS";
  };

  if (loading) {
    return (
      <Card className="border-border/40 bg-card/25 backdrop-blur-md">
        <CardContent className="flex h-48 items-center justify-center text-zinc-500">
          Loading devices...
        </CardContent>
      </Card>
    );
  }

  return (
    <Card className="border-border/40 bg-card/25 backdrop-blur-md">
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle className="text-xl">Logged-in Devices</CardTitle>
          <CardDescription className="text-zinc-400">
            Manage active sessions across your devices. Revoke any session you don&apos;t recognize.
          </CardDescription>
        </div>
        <Button
          variant="destructive"
          size="sm"
          onClick={handleRevokeAllOther}
          disabled={sessions.length <= 1}
          className="text-xs"
        >
          <LogOut className="mr-2 h-3 w-3" /> Revoke Others
        </Button>
      </CardHeader>
      <CardContent>
        {successMessage && (
          <div className="mb-6 flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-400">
            <CheckCircle2 className="h-4 w-4" /> {successMessage}
          </div>
        )}

        <div className="space-y-3">
          {sessions.length === 0 ? (
            <p className="text-center text-zinc-500 py-8">No active sessions found.</p>
          ) : (
            sessions.map((s) => (
              <div
                key={s.token}
                className="flex items-center justify-between rounded-lg border border-border/30 bg-zinc-950/30 p-4"
              >
                <div className="flex items-center gap-3">
                  {getDeviceIcon(s.userAgent)}
                  <div>
                    <p className="font-medium text-zinc-100 flex items-center gap-2">
                      {getDeviceName(s.userAgent)} — {getOSName(s.userAgent)}
                      {s.isCurrent && (
                        <span className="rounded-full bg-emerald-500/20 px-2 py-0.5 text-xs text-emerald-400">
                          Current
                        </span>
                      )}
                    </p>
                    <p className="text-xs text-zinc-500 mt-0.5">
                      {s.ipAddress || "Unknown IP"} · Signed in {new Date(s.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {!s.isCurrent && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={() => handleRevokeSession(s.token)}
                    disabled={revoking === s.token}
                    className="text-zinc-400 hover:text-red-400 hover:bg-red-500/10 text-xs"
                  >
                    {revoking === s.token ? "Revoking..." : "Revoke"}
                  </Button>
                )}
              </div>
            ))
          )}
        </div>
      </CardContent>
    </Card>
  );
}

// ==================== SECURITY TAB ====================

function SecurityTab({ session }: { session: object | null | undefined }) {
  const user = (session as any)?.user || {};
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");

  const [twoFactorEnabled, setTwoFactorEnabled] = useState(user?.twoFactorEnabled || false);
  const [totpURI, setTotpURI] = useState<string | null>(null);
  const [backupCodes, setBackupCodes] = useState<string[]>([]);
  const [showBackupCodes, setShowBackupCodes] = useState(false);
  const [copiedCode, setCopiedCode] = useState(false);

  const [verificationCode, setVerificationCode] = useState("");
  const [showVerification, setShowVerification] = useState(false);

  const handleEnable2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setSuccessMessage("");
    setErrorMessage("");
    setTotpURI(null);
    setBackupCodes([]);
    setShowVerification(false);

    try {
      const { data, error } = await authClient.twoFactor.enable({
        password,
      });

      if (error) {
        throw new Error(error.message);
      }

      if (data?.totpURI) {
        setTotpURI(data.totpURI);
        setBackupCodes(data.backupCodes || []);
        setSuccessMessage("2FA setup initiated. Scan the QR code and verify to complete.");
      }
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to enable 2FA.");
    } finally {
      setLoading(false);
    }
  };

  const handleVerify2FA = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);
    setErrorMessage("");

    try {
      const { error } = await authClient.twoFactor.verifyTotp({
        code: verificationCode.trim(),
        trustDevice: true,
      });

      if (error) {
        throw new Error(error.message);
      }

      setTwoFactorEnabled(true);
      setShowVerification(false);
      setTotpURI(null);
      setSuccessMessage("Two-factor authentication is now active on your account!");
      setVerificationCode("");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Invalid verification code.");
    } finally {
      setLoading(false);
    }
  };

  const handleDisable2FA = async () => {
    setLoading(true);
    setSuccessMessage("");
    setErrorMessage("");

    try {
      const { error } = await authClient.twoFactor.disable({
        password,
      });

      if (error) {
        throw new Error(error.message);
      }

      setTwoFactorEnabled(false);
      setTotpURI(null);
      setBackupCodes([]);
      setShowBackupCodes(false);
      setSuccessMessage("Two-factor authentication has been disabled.");
    } catch (err) {
      setErrorMessage(err instanceof Error ? err.message : "Failed to disable 2FA. Check your password.");
    } finally {
      setLoading(false);
    }
  };

  const handleCopyBackupCodes = () => {
    navigator.clipboard.writeText(backupCodes.join("\n"));
    setCopiedCode(true);
    setTimeout(() => setCopiedCode(false), 2000);
  };

  const handleDownloadBackupCodes = () => {
    const blob = new Blob([backupCodes.join("\n")], { type: "text/plain" });
    const url = URL.createObjectURL(blob);
    const a = document.createElement("a");
    a.href = url;
    a.download = "dispatch-backup-codes.txt";
    a.click();
    URL.revokeObjectURL(url);
  };

  return (
    <div className="space-y-6">
      <Card className="border-border/40 bg-card/25 backdrop-blur-md">
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Shield className="h-5 w-5" /> Two-Factor Authentication
          </CardTitle>
          <CardDescription className="text-zinc-400">
            Add an extra layer of security by requiring a code from your authenticator app.
          </CardDescription>
        </CardHeader>
        <CardContent>
          {successMessage && (
            <div className="mb-6 flex items-center gap-2 rounded-lg border border-emerald-500/20 bg-emerald-500/10 p-3 text-sm text-emerald-400">
              <CheckCircle2 className="h-4 w-4" /> {successMessage}
            </div>
          )}
          {errorMessage && (
            <div className="mb-6 flex items-center gap-2 rounded-lg border border-red-500/20 bg-red-500/10 p-3 text-sm text-red-400">
              <AlertTriangle className="h-4 w-4" /> {errorMessage}
            </div>
          )}

          {/* Status Banner */}
          <div className={`mb-6 rounded-lg border p-4 ${
            twoFactorEnabled
              ? "border-emerald-500/20 bg-emerald-500/10"
              : "border-yellow-500/20 bg-yellow-500/10"
          }`}>
            <div className="flex items-center gap-3">
              {twoFactorEnabled ? (
                <CheckCircle2 className="h-5 w-5 text-emerald-400" />
              ) : (
                <AlertTriangle className="h-5 w-5 text-yellow-400" />
              )}
              <div>
                <p className={`font-medium ${twoFactorEnabled ? "text-emerald-400" : "text-yellow-400"}`}>
                  {twoFactorEnabled ? "2FA is Enabled" : "2FA is Not Enabled"}
                </p>
                <p className="text-xs text-zinc-400 mt-0.5">
                  {twoFactorEnabled
                    ? "Your account is protected with an authenticator app."
                    : "Enable 2FA to protect your account from unauthorized access."}
                </p>
              </div>
            </div>
          </div>

          {/* Enable 2FA Form */}
          {!twoFactorEnabled && !totpURI && (
            <form onSubmit={handleEnable2FA} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="2fa-password" className="text-zinc-300">Confirm Your Password</Label>
                <Input
                  id="2fa-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="border-border bg-zinc-950/30"
                  required
                  placeholder="Enter your current password"
                />
              </div>

              <Button type="submit" disabled={loading} className="bg-primary text-primary-foreground hover:bg-primary/90">
                <QrCode className="mr-2 h-4 w-4" /> {loading ? "Generating..." : "Enable 2FA"}
              </Button>
            </form>
          )}

          {/* QR Code + Verification */}
          {totpURI && !twoFactorEnabled && (
            <div className="space-y-6">
              <div className="flex flex-col items-center gap-4 p-6 rounded-lg border border-border/30 bg-zinc-950/30">
                <p className="text-sm text-zinc-300 font-medium">Scan this QR code with your authenticator app</p>
                <div className="bg-white p-3 rounded-lg">
                  <QRCode value={totpURI} size={200} />
                </div>
                <p className="text-xs text-zinc-500">Apps like Google Authenticator, Authy, or 1Password</p>
              </div>

              {/* Backup Codes */}
              {backupCodes.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label className="text-zinc-300">Backup Codes</Label>
                    <div className="flex gap-2">
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleCopyBackupCodes}
                        className="text-xs text-zinc-400 hover:text-zinc-200"
                      >
                        {copiedCode ? <CheckCircle2 className="mr-1 h-3 w-3" /> : <Copy className="mr-1 h-3 w-3" />}
                        {copiedCode ? "Copied" : "Copy"}
                      </Button>
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={handleDownloadBackupCodes}
                        className="text-xs text-zinc-400 hover:text-zinc-200"
                      >
                        <Download className="mr-1 h-3 w-3" /> Download
                      </Button>
                    </div>
                  </div>
                  {!showBackupCodes ? (
                    <Button
                      variant="outline"
                      size="sm"
                      onClick={() => setShowBackupCodes(true)}
                      className="text-xs"
                    >
                      <Eye className="mr-1 h-3 w-3" /> Show Backup Codes
                    </Button>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 p-4 rounded-lg border border-border/30 bg-zinc-950/50">
                      {backupCodes.map((code, i) => (
                        <code key={i} className="text-sm font-mono text-zinc-300 text-center py-1">
                          {code}
                        </code>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-yellow-400/80">
                    Store these safely. They can be used to access your account if you lose your authenticator device.
                  </p>
                </div>
              )}

              {/* Verify TOTP */}
              {!showVerification ? (
                <Button
                  onClick={() => setShowVerification(true)}
                  className="w-full bg-emerald-600 hover:bg-emerald-700 text-white"
                >
                  <CheckCircle2 className="mr-2 h-4 w-4" /> I&apos;ve Scanned the Code — Verify
                </Button>
              ) : (
                <form onSubmit={handleVerify2FA} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="verify-code" className="text-zinc-300">Enter 6-Digit Code</Label>
                    <Input
                      id="verify-code"
                      type="text"
                      maxLength={6}
                      pattern="[0-9]*"
                      inputMode="numeric"
                      placeholder="000000"
                      className="text-center tracking-[0.75em] text-xl font-mono border-border bg-zinc-950/30 h-12"
                      value={verificationCode}
                      onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ""))}
                      required
                      autoFocus
                    />
                  </div>
                  <Button type="submit" disabled={loading} className="w-full bg-primary text-primary-foreground hover:bg-primary/90">
                    {loading ? "Verifying..." : "Complete 2FA Setup"}
                  </Button>
                </form>
              )}
            </div>
          )}

          {/* Disable 2FA */}
          {twoFactorEnabled && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="disable-password" className="text-zinc-300">Password to Disable 2FA</Label>
                <Input
                  id="disable-password"
                  type="password"
                  value={password}
                  onChange={(e) => setPassword(e.target.value)}
                  className="border-border bg-zinc-950/30"
                  placeholder="Enter your password"
                />
              </div>
              <Button
                onClick={handleDisable2FA}
                disabled={loading}
                variant="destructive"
                className="bg-red-600/20 text-red-400 hover:bg-red-600/30 border border-red-500/20"
              >
                {loading ? "Disabling..." : "Disable 2FA"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
