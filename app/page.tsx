import React from "react";
import Link from "next/link";
import {
  ArrowRight,
  Building2,
  Sparkles,
  ShieldCheck,
  KeyRound,
  FolderKanban,
  Activity,
  Globe,
  Sliders
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-background text-foreground overflow-hidden font-sans select-none">
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-muted/30 rounded-full blur-[120px] -z-10" />
      <div className="absolute top-[20%] right-[10%] w-[600px] h-[600px] bg-muted/40 rounded-full blur-[180px] -z-10" />
      <div className="absolute -bottom-20 left-[10%] w-[400px] h-[400px] bg-card/40 rounded-full blur-[100px] -z-10" />

      <div
        className="absolute inset-0 bg-[linear-gradient(to_right,var(--border)_1px,transparent_1px),linear-gradient(to_bottom,var(--border)_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-20 -z-10"
      />

      <header className="mx-auto max-w-7xl px-6 py-6 flex items-center justify-between border-b border-border/50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-card border border-border shadow-sm">
            <Building2 className="h-5 w-5 text-foreground" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-foreground">DISPATCH</span>
            <span className="text-[10px] ml-1.5 px-2 py-0.5 rounded-full bg-muted text-muted-foreground font-medium font-mono uppercase tracking-wider">v0.1</span>
          </div>
        </div>
        <nav className="flex items-center gap-6">
          <Link
            href="/login"
            className="text-sm font-medium text-muted-foreground hover:text-foreground transition-colors"
          >
            Access Portal
          </Link>
          <Link href="/register">
            <Button size="sm" variant="secondary">
              Deploy Instance
            </Button>
          </Link>
        </nav>
      </header>

      <main className="mx-auto max-w-7xl px-6 pt-24 pb-20 text-center lg:pt-32">
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-border bg-card/50 px-4 py-1.5 text-sm text-muted-foreground backdrop-blur-md shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-muted-foreground" />
            <span className="font-medium">Next-Generation Agency Client Gateway</span>
          </div>
        </div>

        <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight text-foreground sm:text-6xl md:text-7xl leading-tight">
          The Premium White-Label <br />
          <span className="bg-gradient-to-r from-foreground via-muted-foreground to-muted-foreground/60 bg-clip-text text-transparent">
            Client Portal Framework
          </span>
        </h1>

        <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-muted-foreground">
          Deliver flawless, custom-branded workspaces. Onboard clients instantly, dispatch secure invoices, track milestone metrics, and protect master keys—all under your own branding.
        </p>

        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <Link href="/register">
            <Button size="lg" className="group">
              Provision Workspace
              <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
            </Button>
          </Link>
          <Link href="/login">
            <Button size="lg" variant="outline">
              Client Portal Login
            </Button>
          </Link>
        </div>

        <div className="mx-auto mt-20 max-w-5xl rounded-2xl border border-border bg-card/20 p-4 backdrop-blur-md shadow-lg">
          <div className="rounded-xl border border-border/60 bg-card/60 p-6 text-left">
            <div className="flex items-center justify-between border-b border-border/50 pb-4 mb-6">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-muted" />
                <span className="w-3 h-3 rounded-full bg-muted" />
                <span className="w-3 h-3 rounded-full bg-muted" />
                <span className="text-xs text-muted-foreground font-mono ml-4">workspace.pixelcraft.studio/dashboard</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-md bg-muted px-2 py-0.5 border border-border text-[10px] text-muted-foreground font-mono">
                <Globe className="h-3 w-3 text-muted-foreground" /> custom-domain
              </div>
            </div>

            <div className="grid gap-6 md:grid-cols-3">
              <div className="md:col-span-2 space-y-6">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-foreground">Welcome back, Partner</h3>
                  <p className="text-xs text-muted-foreground">Reviewing deliverables and active sprint nodes inside Pixel Craft Studio</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <Card className="border-border/50 bg-card/50">
                    <CardContent className="p-4 space-y-2">
                      <div className="flex justify-between text-xs text-muted-foreground uppercase font-semibold">
                        <span>Milestone Progress</span>
                        <Activity className="h-3.5 w-3.5 text-muted-foreground" />
                      </div>
                      <div className="text-2xl font-bold text-foreground">80%</div>
                      <Progress value={80} className="h-1.5" />
                    </CardContent>
                  </Card>

                  <Card className="border-border/50 bg-card/50">
                    <CardContent className="p-4 space-y-2">
                      <div className="flex justify-between text-xs text-muted-foreground uppercase font-semibold">
                        <span>Vault Integrity</span>
                        <KeyRound className="h-3.5 w-3.5 text-muted-foreground" />
                      </div>
                      <div className="text-2xl font-bold text-foreground">Active</div>
                      <div className="text-[10px] text-success flex items-center gap-1 font-mono">
                        Step-Up Auth Enabled
                      </div>
                    </CardContent>
                  </Card>
                </div>

                <Card className="border-border/50 bg-card/50">
                  <CardContent className="p-4 space-y-4">
                    <div className="text-xs text-muted-foreground font-bold uppercase tracking-wider">Current Sprint Pipeline</div>
                    <div className="space-y-2 text-xs">
                      <div className="flex justify-between font-medium text-foreground">
                        <span>Composition & Asset Loading</span>
                        <span className="font-mono">95%</span>
                      </div>
                      <Progress value={95} className="h-1" />
                    </div>
                  </CardContent>
                </Card>
              </div>

              <Card className="border-border/50 bg-card/50">
                <CardContent className="p-4 space-y-6">
                  <div className="flex items-center gap-2 pb-3 border-b border-border/50">
                    <Sliders className="h-4 w-4 text-muted-foreground" />
                    <span className="text-xs font-bold text-muted-foreground uppercase tracking-wide">Brand Settings</span>
                  </div>
                  <div className="space-y-4">
                    <div className="space-y-1.5">
                      <span className="text-[10px] text-muted-foreground uppercase font-semibold">Primary Theme Brand Hex</span>
                      <div className="flex items-center justify-between rounded-lg bg-muted border border-border p-2 font-mono text-xs">
                        <span className="text-foreground">#3B82F6</span>
                        <span className="w-4 h-4 rounded-md bg-primary" />
                      </div>
                    </div>
                    <div className="space-y-1.5">
                      <span className="text-[10px] text-muted-foreground uppercase font-semibold">Border Radius Constant</span>
                      <div className="flex items-center justify-between rounded-lg bg-muted border border-border p-2 font-mono text-xs text-foreground">
                        <span>0.8 rem</span>
                      </div>
                    </div>
                    <Button className="w-full" variant="secondary">
                      Sync Brand Engine
                    </Button>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>

      <section className="mx-auto max-w-7xl px-6 py-24 border-t border-border/50">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          {[
            { icon: Sparkles, title: "Dynamic White-Label", desc: "Tailor colors, fonts, border-radius tokens, and logos instantly. Make clients feel right at home." },
            { icon: ShieldCheck, title: "Client Portal Gateway", desc: "Passwordless, highly secure Magic Link onboarding designed explicitly for low-friction client access." },
            { icon: KeyRound, title: "MFA Secret Vault", desc: "Securely share client API keys and step-up auth details protected by enterprise-grade multi-factor layers." },
            { icon: FolderKanban, title: "Milestone Monitor", desc: "Track project milestones and deliverables in a clean, transparent layout that builds client trust." },
          ].map(({ icon: Icon, title, desc }) => (
            <Card key={title} className="border-border/50 bg-card/40 hover:border-border/80 transition-all">
              <CardContent className="p-6 space-y-3">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-muted border border-border text-muted-foreground">
                  <Icon className="h-4 w-4" />
                </div>
                <h4 className="text-sm font-bold uppercase tracking-wider text-foreground">{title}</h4>
                <p className="text-xs leading-relaxed text-muted-foreground">{desc}</p>
              </CardContent>
            </Card>
          ))}
        </div>
      </section>

      <footer className="mx-auto max-w-7xl px-6 py-12 border-t border-border/50 flex flex-col sm:flex-row items-center justify-between text-xs text-muted-foreground gap-4">
        <div>
          &copy; {new Date().getFullYear()} Dispatch Architecture. All rights reserved.
        </div>
        <div className="flex gap-6">
          <Link href="/login" className="hover:text-foreground transition-colors">Access Dashboard</Link>
          <Link href="/register" className="hover:text-foreground transition-colors">Create Instance</Link>
        </div>
      </footer>
    </div>
  );
}
