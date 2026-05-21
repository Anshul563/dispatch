"use client";

import React, { useState } from "react";
import { authClient } from "@/lib/auth-client";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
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
    <div className="mx-auto max-w-4xl space-y-8 p-6">
      <div className="space-y-1">
        <h1 className="text-3xl font-bold tracking-tight">Profile & Security</h1>
        <p className="text-sm text-muted-foreground">Manage your personal account settings, active devices, and two-factor authentication.</p>
      </div>

      {isPending ? (
        <div className="flex h-64 items-center justify-center text-muted-foreground">Loading session data...</div>
      ) : (
        <Tabs defaultValue="profile" className="w-full space-y-6">
          <TabsList className="bg-muted p-1 w-full max-w-md grid grid-cols-3">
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
      const { error } = await authClient.updateUser({ name });
      if (error) throw new Error(error.message);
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
      if (error) throw new Error(error.message);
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
    ? user.name.split(" ").map((n: string) => n[0]).join("").toUpperCase().slice(0, 2)
    : "US";

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Personal Information</CardTitle>
          <CardDescription>Update your display name and avatar.</CardDescription>
        </CardHeader>
        <CardContent>
          {successMessage && (
            <Alert className="mb-6 border-success/30 bg-success/10 text-success">
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>{successMessage}</AlertDescription>
            </Alert>
          )}
          {errorMessage && (
            <Alert variant="destructive" className="mb-6">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}

          <div className="flex items-center gap-4 mb-6">
            <div className="relative group">
              <Avatar className="h-16 w-16">
                {image && <AvatarImage src={image} alt={user.name} />}
                <AvatarFallback className="text-lg">{initials}</AvatarFallback>
              </Avatar>
              <div className="absolute inset-0 flex items-center justify-center bg-background/80 opacity-0 group-hover:opacity-100 transition-opacity cursor-pointer">
                <Camera className="h-5 w-5" />
              </div>
            </div>
            <div>
              <p className="font-semibold">{user?.name}</p>
              <p className="text-sm text-muted-foreground">{user?.email}</p>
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
                button: "ut-ready:bg-muted ut-ready:hover:bg-muted/80 ut-ready:text-foreground text-xs font-medium px-3 py-2 border border-border",
                allowedContent: "hidden",
                container: "w-full",
              }}
            />
            {uploading && <p className="text-xs text-muted-foreground mt-2">Uploading...</p>}
          </div>

          <form onSubmit={handleUpdateProfile} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="display-name">Display Name</Label>
              <Input id="display-name" type="text" value={name} onChange={(e) => setName(e.target.value)} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="email-display">Email</Label>
              <Input id="email-display" type="email" value={email} disabled className="opacity-60 cursor-not-allowed" />
              <p className="text-xs text-muted-foreground">Email cannot be changed. Contact an administrator if needed.</p>
            </div>
            <Button type="submit" disabled={loading}>
              {loading ? "Saving..." : "Save Changes"}
            </Button>
          </form>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="text-xl">Change Password</CardTitle>
          <CardDescription>Update your password. This will revoke all other active sessions.</CardDescription>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleChangePassword} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="current-password">Current Password</Label>
              <div className="relative">
                <Input id="current-password" type={showPassword ? "text" : "password"} value={currentPassword} onChange={(e) => setCurrentPassword(e.target.value)} className="pr-10" required />
                <button type="button" onClick={() => setShowPassword(!showPassword)} className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground">
                  {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                </button>
              </div>
            </div>
            <div className="space-y-2">
              <Label htmlFor="new-password">New Password</Label>
              <Input id="new-password" type={showPassword ? "text" : "password"} value={newPassword} onChange={(e) => setNewPassword(e.target.value)} required minLength={8} />
            </div>
            <div className="space-y-2">
              <Label htmlFor="confirm-password">Confirm New Password</Label>
              <Input id="confirm-password" type={showPassword ? "text" : "password"} value={confirmPassword} onChange={(e) => setConfirmPassword(e.target.value)} required minLength={8} />
            </div>
            <Button type="submit" disabled={loading}>
              <KeyRound className="mr-2 h-4 w-4" /> {loading ? "Updating..." : "Change Password"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}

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
    if (!userAgent) return <Monitor className="h-5 w-5 text-muted-foreground" />;
    const ua = userAgent.toLowerCase();
    if (/mobile|android|iphone|ipad|ipod/i.test(ua)) return <Smartphone className="h-5 w-5 text-muted-foreground" />;
    return <Monitor className="h-5 w-5 text-muted-foreground" />;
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
      <Card>
        <CardContent className="flex h-48 items-center justify-center text-muted-foreground">Loading devices...</CardContent>
      </Card>
    );
  }

  return (
    <Card>
      <CardHeader className="flex flex-row items-start justify-between">
        <div>
          <CardTitle className="text-xl">Logged-in Devices</CardTitle>
          <CardDescription>Manage active sessions across your devices. Revoke any session you don&apos;t recognize.</CardDescription>
        </div>
        <Button variant="destructive" size="sm" onClick={handleRevokeAllOther} disabled={sessions.length <= 1} className="text-xs">
          <LogOut className="mr-2 h-3 w-3" /> Revoke Others
        </Button>
      </CardHeader>
      <CardContent>
        {successMessage && (
          <Alert className="mb-6 border-success/30 bg-success/10 text-success">
            <CheckCircle2 className="h-4 w-4" />
            <AlertDescription>{successMessage}</AlertDescription>
          </Alert>
        )}
        <div className="space-y-3">
          {sessions.length === 0 ? (
            <p className="text-center text-muted-foreground py-8">No active sessions found.</p>
          ) : (
            sessions.map((s) => (
              <div key={s.token} className="flex items-center justify-between rounded-lg border bg-muted p-4">
                <div className="flex items-center gap-3">
                  {getDeviceIcon(s.userAgent)}
                  <div>
                    <p className="font-medium flex items-center gap-2">
                      {getDeviceName(s.userAgent)} — {getOSName(s.userAgent)}
                      {s.isCurrent && (
                        <Badge className="bg-success/15 text-success hover:bg-success/20">Current</Badge>
                      )}
                    </p>
                    <p className="text-xs text-muted-foreground mt-0.5">
                      {s.ipAddress || "Unknown IP"} · Signed in {new Date(s.createdAt).toLocaleDateString()}
                    </p>
                  </div>
                </div>
                {!s.isCurrent && (
                  <Button variant="ghost" size="sm" onClick={() => handleRevokeSession(s.token)} disabled={revoking === s.token} className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 text-xs">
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
      const { data, error } = await authClient.twoFactor.enable({ password });
      if (error) throw new Error(error.message);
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
      const { error } = await authClient.twoFactor.verifyTotp({ code: verificationCode.trim(), trustDevice: true });
      if (error) throw new Error(error.message);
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
      const { error } = await authClient.twoFactor.disable({ password });
      if (error) throw new Error(error.message);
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
      <Card>
        <CardHeader>
          <CardTitle className="text-xl flex items-center gap-2">
            <Shield className="h-5 w-5" /> Two-Factor Authentication
          </CardTitle>
          <CardDescription>Add an extra layer of security by requiring a code from your authenticator app.</CardDescription>
        </CardHeader>
        <CardContent>
          {successMessage && (
            <Alert className="mb-6 border-success/30 bg-success/10 text-success">
              <CheckCircle2 className="h-4 w-4" />
              <AlertDescription>{successMessage}</AlertDescription>
            </Alert>
          )}
          {errorMessage && (
            <Alert variant="destructive" className="mb-6">
              <AlertTriangle className="h-4 w-4" />
              <AlertDescription>{errorMessage}</AlertDescription>
            </Alert>
          )}

          <Alert className={`mb-6 ${twoFactorEnabled ? "border-success/30 bg-success/10" : "border-warning/30 bg-warning/10"}`}>
            {twoFactorEnabled ? <CheckCircle2 className="h-5 w-5 text-success" /> : <AlertTriangle className="h-5 w-5 text-warning" />}
            <AlertDescription>
              <p className={`font-medium ${twoFactorEnabled ? "text-success" : "text-warning"}`}>
                {twoFactorEnabled ? "2FA is Enabled" : "2FA is Not Enabled"}
              </p>
              <p className="text-xs text-muted-foreground mt-0.5">
                {twoFactorEnabled ? "Your account is protected with an authenticator app." : "Enable 2FA to protect your account from unauthorized access."}
              </p>
            </AlertDescription>
          </Alert>

          {!twoFactorEnabled && !totpURI && (
            <form onSubmit={handleEnable2FA} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="2fa-password">Confirm Your Password</Label>
                <Input id="2fa-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} required placeholder="Enter your current password" />
              </div>
              <Button type="submit" disabled={loading}>
                <QrCode className="mr-2 h-4 w-4" /> {loading ? "Generating..." : "Enable 2FA"}
              </Button>
            </form>
          )}

          {totpURI && !twoFactorEnabled && (
            <div className="space-y-6">
              <div className="flex flex-col items-center gap-4 p-6 rounded-lg border bg-muted">
                <p className="text-sm font-medium">Scan this QR code with your authenticator app</p>
                <div className="bg-background p-3">
                  <QRCode value={totpURI} size={200} />
                </div>
                <p className="text-xs text-muted-foreground">Apps like Google Authenticator, Authy, or 1Password</p>
              </div>

              {backupCodes.length > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <Label>Backup Codes</Label>
                    <div className="flex gap-2">
                      <Button variant="ghost" size="sm" onClick={handleCopyBackupCodes} className="text-xs text-muted-foreground hover:text-foreground">
                        {copiedCode ? <CheckCircle2 className="mr-1 h-3 w-3" /> : <Copy className="mr-1 h-3 w-3" />}
                        {copiedCode ? "Copied" : "Copy"}
                      </Button>
                      <Button variant="ghost" size="sm" onClick={handleDownloadBackupCodes} className="text-xs text-muted-foreground hover:text-foreground">
                        <Download className="mr-1 h-3 w-3" /> Download
                      </Button>
                    </div>
                  </div>
                  {!showBackupCodes ? (
                    <Button variant="outline" size="sm" onClick={() => setShowBackupCodes(true)} className="text-xs">
                      <Eye className="mr-1 h-3 w-3" /> Show Backup Codes
                    </Button>
                  ) : (
                    <div className="grid grid-cols-2 gap-2 p-4 rounded-lg border bg-muted">
                      {backupCodes.map((code, i) => (
                        <code key={i} className="text-sm font-mono text-center py-1">{code}</code>
                      ))}
                    </div>
                  )}
                  <p className="text-xs text-warning">Store these safely. They can be used to access your account if you lose your authenticator device.</p>
                </div>
              )}

              {!showVerification ? (
                <Button onClick={() => setShowVerification(true)} className="w-full">
                  <CheckCircle2 className="mr-2 h-4 w-4" /> I&apos;ve Scanned the Code — Verify
                </Button>
              ) : (
                <form onSubmit={handleVerify2FA} className="space-y-4">
                  <div className="space-y-2">
                    <Label htmlFor="verify-code">Enter 6-Digit Code</Label>
                    <Input id="verify-code" type="text" maxLength={6} pattern="[0-9]*" inputMode="numeric" placeholder="000000" className="text-center tracking-[0.75em] text-xl font-mono h-12" value={verificationCode} onChange={(e) => setVerificationCode(e.target.value.replace(/\D/g, ""))} required autoFocus />
                  </div>
                  <Button type="submit" disabled={loading} className="w-full">
                    {loading ? "Verifying..." : "Complete 2FA Setup"}
                  </Button>
                </form>
              )}
            </div>
          )}

          {twoFactorEnabled && (
            <div className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="disable-password">Password to Disable 2FA</Label>
                <Input id="disable-password" type="password" value={password} onChange={(e) => setPassword(e.target.value)} placeholder="Enter your password" />
              </div>
              <Button onClick={handleDisable2FA} disabled={loading} variant="destructive">
                {loading ? "Disabling..." : "Disable 2FA"}
              </Button>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
