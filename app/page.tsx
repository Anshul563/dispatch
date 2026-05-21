import React from "react"
import Link from "next/link"
import {
  ArrowRight,
  Building2,
  ShieldCheck,
  KeyRound,
  FileCheck2,
  CreditCard,
  Activity,
  CheckCircle2,
  Lock,
  Mail,
  Users,
} from "lucide-react"
import { Button } from "@/components/ui/button"
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card"
import { Badge } from "@/components/ui/badge"
import { Separator } from "@/components/ui/separator"

export default function Home() {
  return (
    <div
      className="min-h-screen bg-background text-foreground"
      style={{
        backgroundImage: `radial-gradient(circle, rgba(255,255,255,0.12) 1px, transparent 1px)`,
        backgroundSize: "28px 28px",
      }}
    >
      <header className="sticky top-0 z-50 border-b border-border bg-background">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-4">
          <div className="flex items-center gap-3">
            <div className="flex h-9 w-9 items-center justify-center rounded-md bg-primary text-primary-foreground">
              <Building2 className="h-4 w-4" />
            </div>
            <span className="text-base font-semibold tracking-tight">Dispatch</span>
          </div>
          <nav className="flex items-center gap-4">
            <Link
              href="/login"
              className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
            >
              Sign in
            </Link>
            <Link href="/register">
              <Button size="sm">Get started</Button>
            </Link>
          </nav>
        </div>
      </header>

      <main>
        <section className="mx-auto max-w-7xl px-6 py-24 sm:py-32 lg:py-40">
          <div className="mx-auto max-w-3xl text-center">
            <Badge variant="secondary" className="mb-6">
              <ShieldCheck className="mr-1.5 h-3.5 w-3.5" />
              Secure client portal platform
            </Badge>
            <h1 className="text-4xl font-semibold tracking-tight sm:text-5xl lg:text-6xl">
              Give your clients a workspace they can trust
            </h1>
            <p className="mx-auto mt-6 max-w-2xl text-lg leading-8 text-muted-foreground">
              Approve deliverables, settle invoices, access shared credentials, and review every action in an immutable audit log — all from a single branded portal.
            </p>
            <div className="mt-10 flex flex-col items-center justify-center gap-4 sm:flex-row">
              <Link href="/register">
                <Button size="lg" className="group">
                  Start free
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
              <Link href="/login">
                <Button size="lg" variant="outline">
                  Client login
                </Button>
              </Link>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 pb-24">
          <div className="rounded-xl border border-border bg-card p-6 sm:p-8">
            <div className="mb-6 flex items-center justify-between">
              <div className="flex items-center gap-2">
                <div className="h-3 w-3 rounded-full bg-muted" />
                <div className="h-3 w-3 rounded-full bg-muted" />
                <div className="h-3 w-3 rounded-full bg-muted" />
                <span className="ml-3 font-mono text-xs text-muted-foreground">acme.dispatch.com/portal</span>
              </div>
              <Badge variant="outline" className="font-mono text-xs">
                <Lock className="mr-1 h-3 w-3" />
                Secure
              </Badge>
            </div>

            <div className="grid gap-6 md:grid-cols-[1fr_280px]">
              <div className="space-y-6">
                <div>
                  <h3 className="text-lg font-semibold">Welcome back, Alex</h3>
                  <p className="text-sm text-muted-foreground">Acme Corp workspace overview</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-3">
                  <PreviewStat icon={<FileCheck2 className="h-4 w-4" />} label="Milestones" value="4 / 6" />
                  <PreviewStat icon={<CreditCard className="h-4 w-4" />} label="Open balance" value="$2,400" />
                  <PreviewStat icon={<KeyRound className="h-4 w-4" />} label="Vault items" value="3" />
                </div>

                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Recent deliverables</p>
                  {[
                    { title: "Brand identity system", status: "Approved", progress: 100 },
                    { title: "Landing page development", status: "Awaiting sign-off", progress: 85 },
                    { title: "Analytics dashboard", status: "Awaiting sign-off", progress: 60 },
                  ].map((item) => (
                    <div key={item.title} className="flex items-center justify-between gap-4 rounded-lg border border-border bg-background p-3">
                      <div className="min-w-0">
                        <p className="truncate text-sm font-medium">{item.title}</p>
                        <p className="text-xs text-muted-foreground">{item.progress}% complete</p>
                      </div>
                      <Badge variant={item.status === "Approved" ? "default" : "secondary"} className="shrink-0">
                        {item.status}
                      </Badge>
                    </div>
                  ))}
                </div>
              </div>

              <div className="space-y-6">
                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Quick actions</p>
                  <div className="space-y-2">
                    <Button variant="outline" size="sm" className="w-full justify-start">
                      <FileCheck2 className="mr-2 h-4 w-4" />
                      Review deliverables
                    </Button>
                    <Button variant="outline" size="sm" className="w-full justify-start">
                      <CreditCard className="mr-2 h-4 w-4" />
                      Pay invoice
                    </Button>
                    <Button variant="outline" size="sm" className="w-full justify-start">
                      <KeyRound className="mr-2 h-4 w-4" />
                      Reveal credential
                    </Button>
                  </div>
                </div>

                <Separator />

                <div className="space-y-3">
                  <p className="text-xs font-semibold uppercase tracking-wider text-muted-foreground">Latest activity</p>
                  <div className="space-y-2 text-xs">
                    <ActivityRow text="Alex approved Brand identity system" time="2h ago" />
                    <ActivityRow text="Credential revealed: Stripe API key" time="1d ago" />
                    <ActivityRow text="Invoice #1042 paid — $1,200" time="3d ago" />
                  </div>
                </div>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-24">
          <div className="mx-auto max-w-2xl text-center">
            <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Everything your clients need in one place</h2>
            <p className="mt-4 text-lg text-muted-foreground">
              Four core modules cover the entire client engagement lifecycle.
            </p>
          </div>

          <div className="mt-16 grid gap-6 sm:grid-cols-2 lg:grid-cols-4">
            <FeatureCard
              icon={<FileCheck2 className="h-5 w-5" />}
              title="Deliverables"
              description="Review work, track progress, and approve milestones with a single click."
            />
            <FeatureCard
              icon={<CreditCard className="h-5 w-5" />}
              title="Invoices"
              description="View outstanding balances and settle payments directly from the portal."
            />
            <FeatureCard
              icon={<KeyRound className="h-5 w-5" />}
              title="Vault"
              description="Securely share API keys, credentials, and access tokens with step-up auth."
            />
            <FeatureCard
              icon={<Activity className="h-5 w-5" />}
              title="Audit Log"
              description="Immutable record of every approval, reveal, and payment with full context."
            />
          </div>
        </section>

        <section className="border-t border-border bg-muted">
          <div className="mx-auto max-w-7xl px-6 py-24">
            <div className="mx-auto max-w-2xl text-center">
              <h2 className="text-3xl font-semibold tracking-tight sm:text-4xl">Built for agencies that value trust</h2>
              <p className="mt-4 text-lg text-muted-foreground">
                From onboarding to handoff, every interaction is designed to strengthen the client relationship.
              </p>
            </div>

            <div className="mt-16 grid gap-8 sm:grid-cols-3">
              <TrustPoint
                icon={<Mail className="h-5 w-5" />}
                title="Passwordless sign-in"
                description="Clients receive a one-time magic link. No passwords to forget, no friction to abandon."
              />
              <TrustPoint
                icon={<Users className="h-5 w-5" />}
                title="Role-based access"
                description="Admin, member, and client roles with granular permissions across your organization."
              />
              <TrustPoint
                icon={<ShieldCheck className="h-5 w-5" />}
                title="Two-factor authentication"
                description="Optional 2FA for staff accounts. Vault reveals always require step-up verification."
              />
            </div>
          </div>
        </section>

        <section className="mx-auto max-w-7xl px-6 py-24">
          <Card className="mx-auto max-w-3xl border-border bg-card text-center">
            <CardHeader>
              <CardTitle className="text-2xl sm:text-3xl">Ready to onboard your first client?</CardTitle>
              <CardDescription className="text-base">
                Create your agency workspace in under a minute.
              </CardDescription>
            </CardHeader>
            <CardContent>
              <Link href="/register">
                <Button size="lg" className="group">
                  Create your workspace
                  <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
                </Button>
              </Link>
            </CardContent>
          </Card>
        </section>
      </main>

      <footer className="border-t border-border">
        <div className="mx-auto flex max-w-7xl items-center justify-between px-6 py-8 text-sm text-muted-foreground">
          <span>&copy; {new Date().getFullYear()} Dispatch</span>
          <div className="flex gap-6">
            <Link href="/login" className="hover:text-foreground transition-colors">Sign in</Link>
            <Link href="/register" className="hover:text-foreground transition-colors">Get started</Link>
          </div>
        </div>
      </footer>
    </div>
  )
}

function PreviewStat({ icon, label, value }: { icon: React.ReactNode; label: string; value: string }) {
  return (
    <div className="rounded-lg border border-border bg-background p-4">
      <div className="mb-2 flex items-center justify-between text-muted-foreground">
        <span className="text-xs uppercase tracking-wider">{label}</span>
        {icon}
      </div>
      <p className="text-xl font-semibold">{value}</p>
    </div>
  )
}

function ActivityRow({ text, time }: { text: string; time: string }) {
  return (
    <div className="flex items-start justify-between gap-3">
      <div className="flex items-start gap-2">
        <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-muted-foreground" />
        <span className="text-muted-foreground">{text}</span>
      </div>
      <span className="shrink-0 font-mono text-muted-foreground">{time}</span>
    </div>
  )
}

function FeatureCard({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <Card className="border-border bg-card">
      <CardContent className="p-6 space-y-3">
        <div className="flex h-10 w-10 items-center justify-center rounded-md bg-primary text-primary-foreground">
          {icon}
        </div>
        <h3 className="text-base font-semibold">{title}</h3>
        <p className="text-sm leading-6 text-muted-foreground">{description}</p>
      </CardContent>
    </Card>
  )
}

function TrustPoint({ icon, title, description }: { icon: React.ReactNode; title: string; description: string }) {
  return (
    <div className="space-y-3">
      <div className="flex h-10 w-10 items-center justify-center rounded-md bg-background border border-border text-foreground">
        {icon}
      </div>
      <h3 className="text-base font-semibold">{title}</h3>
      <p className="text-sm leading-6 text-muted-foreground">{description}</p>
    </div>
  )
}
