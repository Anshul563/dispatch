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
  ChevronRight,
  Globe,
  Sliders
} from "lucide-react";

export default function Home() {
  return (
    <div className="relative min-h-screen bg-[#09090b] text-[#fafafa] overflow-hidden font-sans select-none">
      {/* Background glowing gradients */}
      <div className="absolute top-0 left-1/4 w-[500px] h-[500px] bg-zinc-800/10 rounded-full blur-[120px] -z-10" />
      <div className="absolute top-[20%] right-[10%] w-[600px] h-[600px] bg-zinc-800/15 rounded-full blur-[180px] -z-10" />
      <div className="absolute -bottom-20 left-[10%] w-[400px] h-[400px] bg-zinc-900/40 rounded-full blur-[100px] -z-10" />

      {/* Grid Pattern Overlay */}
      <div 
        className="absolute inset-0 bg-[linear-gradient(to_right,#1f1f23_1px,transparent_1px),linear-gradient(to_bottom,#1f1f23_1px,transparent_1px)] bg-[size:4rem_4rem] [mask-image:radial-gradient(ellipse_60%_50%_at_50%_0%,#000_70%,transparent_100%)] opacity-30 -z-10" 
      />

      {/* Header / Navbar */}
      <header className="mx-auto max-w-7xl px-6 py-6 flex items-center justify-between border-b border-zinc-850/50 backdrop-blur-md">
        <div className="flex items-center gap-3">
          <div className="flex items-center justify-center h-10 w-10 rounded-xl bg-zinc-900 border border-zinc-800 shadow-[0_0_15px_rgba(255,255,255,0.03)]">
            <Building2 className="h-5 w-5 text-zinc-100" />
          </div>
          <div>
            <span className="text-lg font-bold tracking-tight text-white">DISPATCH</span>
            <span className="text-[10px] ml-1.5 px-2 py-0.5 rounded-full bg-zinc-800 text-zinc-400 font-medium font-mono uppercase tracking-wider">v0.1</span>
          </div>
        </div>
        <nav className="flex items-center gap-6">
          <Link 
            href="/login" 
            className="text-sm font-medium text-zinc-400 hover:text-zinc-200 transition-colors"
          >
            Access Portal
          </Link>
          <Link 
            href="/register" 
            className="inline-flex h-9 items-center justify-center rounded-lg bg-zinc-100 px-4 text-xs font-semibold uppercase tracking-widest text-zinc-950 hover:bg-zinc-200 transition-all shadow-sm active:translate-y-px"
          >
            Deploy Instance
          </Link>
        </nav>
      </header>

      {/* Hero Section */}
      <main className="mx-auto max-w-7xl px-6 pt-24 pb-20 text-center lg:pt-32">
        <div className="flex justify-center mb-6">
          <div className="inline-flex items-center gap-2 rounded-full border border-zinc-800 bg-zinc-900/50 px-4 py-1.5 text-xs text-zinc-300 backdrop-blur-md shadow-sm">
            <Sparkles className="h-3.5 w-3.5 text-zinc-400" />
            <span className="font-medium">Next-Generation Agency Client Gateway</span>
          </div>
        </div>

        <h1 className="mx-auto max-w-4xl text-4xl font-extrabold tracking-tight text-white sm:text-6xl md:text-7xl leading-tight">
          The Premium White-Label <br />
          <span className="bg-gradient-to-r from-zinc-100 via-zinc-400 to-zinc-500 bg-clip-text text-transparent">
            Client Portal Framework
          </span>
        </h1>

        <p className="mx-auto mt-8 max-w-2xl text-lg leading-relaxed text-zinc-400">
          Deliver flawless, custom-branded workspaces. Onboard clients instantly, dispatch secure invoices, track milestone metrics, and protect master keys—all under your own branding.
        </p>

        <div className="mt-10 flex flex-col justify-center gap-4 sm:flex-row">
          <Link 
            href="/register" 
            className="group inline-flex h-12 items-center justify-center rounded-xl bg-zinc-100 px-6 text-sm font-bold uppercase tracking-widest text-zinc-950 transition-all hover:bg-zinc-200 active:translate-y-px shadow-lg"
          >
            Provision Workspace
            <ArrowRight className="ml-2 h-4 w-4 transition-transform group-hover:translate-x-0.5" />
          </Link>
          <Link 
            href="/login" 
            className="inline-flex h-12 items-center justify-center rounded-xl border border-zinc-800 bg-zinc-900/30 px-6 text-sm font-bold uppercase tracking-widest text-zinc-300 transition-colors hover:border-zinc-700 hover:bg-zinc-900/70"
          >
            Client Portal Login
          </Link>
        </div>

        {/* Dynamic App Mockup Preview */}
        <div className="mx-auto mt-20 max-w-5xl rounded-2xl border border-zinc-800 bg-zinc-900/20 p-4 backdrop-blur-md shadow-[0_0_50px_rgba(0,0,0,0.5)]">
          <div className="rounded-xl border border-zinc-850 bg-zinc-950/70 p-6 text-left">
            {/* Top Mockup Control Bar */}
            <div className="flex items-center justify-between border-b border-zinc-900 pb-4 mb-6">
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-zinc-800" />
                <span className="w-3 h-3 rounded-full bg-zinc-800" />
                <span className="w-3 h-3 rounded-full bg-zinc-800" />
                <span className="text-xs text-zinc-500 font-mono ml-4">workspace.pixelcraft.studio/dashboard</span>
              </div>
              <div className="flex items-center gap-1.5 rounded-md bg-zinc-900 px-2 py-0.5 border border-zinc-800 text-[10px] text-zinc-400 font-mono">
                <Globe className="h-3 w-3 text-zinc-500" /> custom-domain
              </div>
            </div>

            {/* Mockup Dashboard Body Grid */}
            <div className="grid gap-6 md:grid-cols-3">
              <div className="md:col-span-2 space-y-6">
                <div className="space-y-1">
                  <h3 className="text-xl font-bold text-zinc-100">Welcome back, Partner</h3>
                  <p className="text-xs text-zinc-500">Reviewing deliverables and active sprint nodes inside Pixel Craft Studio</p>
                </div>

                <div className="grid gap-4 sm:grid-cols-2">
                  <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-4 space-y-2">
                    <div className="flex justify-between text-xs text-zinc-500 uppercase font-semibold">
                      <span>Milestone Progress</span>
                      <Activity className="h-3.5 w-3.5 text-zinc-600" />
                    </div>
                    <div className="text-2xl font-bold text-white">80%</div>
                    <div className="h-1.5 w-full bg-zinc-900 rounded-full overflow-hidden">
                      <div className="h-full bg-zinc-400 rounded-full" style={{ width: "80%" }} />
                    </div>
                  </div>

                  <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-4 space-y-2">
                    <div className="flex justify-between text-xs text-zinc-500 uppercase font-semibold">
                      <span>Vault Integrity</span>
                      <KeyRound className="h-3.5 w-3.5 text-zinc-650" />
                    </div>
                    <div className="text-2xl font-bold text-white">Active</div>
                    <div className="text-[10px] text-emerald-400 flex items-center gap-1 font-mono">
                      ● Step-Up Auth Enabled
                    </div>
                  </div>
                </div>

                {/* Progress Detail */}
                <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-4 space-y-4">
                  <div className="text-xs text-zinc-400 font-bold uppercase tracking-wider">Current Sprint Pipeline</div>
                  <div className="space-y-2 text-xs">
                    <div className="flex justify-between font-medium text-zinc-300">
                      <span>Composition & Asset Loading</span>
                      <span className="font-mono">95%</span>
                    </div>
                    <div className="h-1 bg-zinc-900 rounded-full overflow-hidden">
                      <div className="h-full bg-zinc-300 rounded-full" style={{ width: "95%" }} />
                    </div>
                  </div>
                </div>
              </div>

              {/* Sidebar Settings Panel Mockup */}
              <div className="rounded-xl border border-zinc-900 bg-zinc-950 p-4 space-y-6">
                <div className="flex items-center gap-2 pb-3 border-b border-zinc-900">
                  <Sliders className="h-4 w-4 text-zinc-400" />
                  <span className="text-xs font-bold text-zinc-300 uppercase tracking-wide">Brand Settings</span>
                </div>
                <div className="space-y-4">
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-zinc-500 uppercase font-semibold">Primary Theme Brand Hex</span>
                    <div className="flex items-center justify-between rounded-lg bg-zinc-900 border border-zinc-850 p-2 font-mono text-xs">
                      <span className="text-zinc-300">#3B82F6</span>
                      <span className="w-4 h-4 rounded-md bg-[#3b82f6]" />
                    </div>
                  </div>
                  <div className="space-y-1.5">
                    <span className="text-[10px] text-zinc-500 uppercase font-semibold">Border Radius Constant</span>
                    <div className="flex items-center justify-between rounded-lg bg-zinc-900 border border-zinc-850 p-2 font-mono text-xs text-zinc-300">
                      <span>0.8 rem</span>
                    </div>
                  </div>
                  <button className="w-full py-2.5 rounded-lg bg-zinc-100 hover:bg-zinc-200 text-zinc-950 text-xs font-bold uppercase tracking-widest transition-all">
                    Sync Brand Engine
                  </button>
                </div>
              </div>
            </div>
          </div>
        </div>
      </main>

      {/* Feature Grid */}
      <section className="mx-auto max-w-7xl px-6 py-24 border-t border-zinc-900/50">
        <div className="grid gap-8 sm:grid-cols-2 lg:grid-cols-4">
          <div className="rounded-xl border border-zinc-900 bg-zinc-950/40 p-6 space-y-3 hover:border-zinc-800 transition-all">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300">
              <Sparkles className="h-4 w-4" />
            </div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Dynamic White-Label</h4>
            <p className="text-xs leading-relaxed text-zinc-400">
              Tailor colors, fonts, border-radius tokens, and logos instantly. Make clients feel right at home.
            </p>
          </div>

          <div className="rounded-xl border border-zinc-900 bg-zinc-950/40 p-6 space-y-3 hover:border-zinc-800 transition-all">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300">
              <ShieldCheck className="h-4 w-4" />
            </div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Client Portal Gateway</h4>
            <p className="text-xs leading-relaxed text-zinc-400">
              Passwordless, highly secure Magic Link onboarding designed explicitly for low-friction client access.
            </p>
          </div>

          <div className="rounded-xl border border-zinc-900 bg-zinc-950/40 p-6 space-y-3 hover:border-zinc-800 transition-all">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300">
              <KeyRound className="h-4 w-4" />
            </div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">MFA Secret Vault</h4>
            <p className="text-xs leading-relaxed text-zinc-400">
              Securely share client API keys and step-up auth details protected by enterprise-grade multi-factor layers.
            </p>
          </div>

          <div className="rounded-xl border border-zinc-900 bg-zinc-950/40 p-6 space-y-3 hover:border-zinc-800 transition-all">
            <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg bg-zinc-900 border border-zinc-800 text-zinc-300">
              <FolderKanban className="h-4 w-4" />
            </div>
            <h4 className="text-sm font-bold uppercase tracking-wider text-white">Milestone Monitor</h4>
            <p className="text-xs leading-relaxed text-zinc-400">
              Track project milestones and deliverables in a clean, transparent layout that builds client trust.
            </p>
          </div>
        </div>
      </section>

      {/* Footer */}
      <footer className="mx-auto max-w-7xl px-6 py-12 border-t border-zinc-900/50 flex flex-col sm:flex-row items-center justify-between text-xs text-zinc-500 gap-4">
        <div>
          © {new Date().getFullYear()} Dispatch Architecture. All rights reserved.
        </div>
        <div className="flex gap-6">
          <Link href="/login" className="hover:text-zinc-300 transition-colors">Access Dashboard</Link>
          <Link href="/register" className="hover:text-zinc-300 transition-colors">Create Instance</Link>
        </div>
      </footer>
    </div>
  );
}
