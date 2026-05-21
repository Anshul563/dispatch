import { betterAuth } from "better-auth";
import { drizzleAdapter } from "better-auth/adapters/drizzle";
import { organization, magicLink, admin as adminPlugin, twoFactor } from "better-auth/plugins";
import { sendMail } from "@/lib/mail";
import * as schema from "@/db/schema";
import { db } from "@/db";
import { ac, admin, member, client } from "@/lib/permissions";


export const auth = betterAuth({
  appName: "Dispatch Portal",
  database: drizzleAdapter(db, {
    provider: "pg",
    schema: {
      user: schema.user,
      session: schema.session,
      account: schema.account,
      verification: schema.verification,
      organization: schema.organization,
      member: schema.member,
      invitation: schema.invitation,
      twoFactor: schema.twoFactor,
      team: schema.team,
      teamMember: schema.teamMember,
    }
  }),
  
  // Custom user schema extensions inside session tokens
  user: {
    additionalFields: {
      username: { type: "string", required: false },
      twoFactorEnabled: { type: "boolean", required: false },
    }
  },

  emailAndPassword: {
    enabled: true,
    sendResetPassword: async ({ user, url, token }) => {
      const baseURL = process.env.NEXT_PUBLIC_APP_URL || process.env.BETTER_AUTH_URL || "http://localhost:3000"
      const resetUrl = `${baseURL.replace(/\/$/, "")}/reset-password?token=${token}&email=${encodeURIComponent(user.email)}`
      await sendMail({
        to: user.email,
        subject: "Reset Your Dispatch Password",
        html: `
          <div style="font-family: system-ui, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; background: #0a0a0b; color: #e4e4e7; border-radius: 12px;">
            <h2 style="margin: 0 0 8px; font-size: 20px; color: #fafafa;">Password Reset</h2>
            <p style="margin: 0 0 24px; font-size: 14px; color: #a1a1aa;">Click the button below to reset your password. This link expires in 10 minutes.</p>
            <a href="${resetUrl}" style="display: inline-block; padding: 12px 28px; background: #fafafa; color: #0a0a0b; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px;">Reset Password</a>
            <p style="margin: 24px 0 0; font-size: 12px; color: #52525b;">If you did not request this, you can safely ignore this email.</p>
          </div>
        `,
        text: `Reset your password: ${resetUrl}`,
      })
    },
  },

  plugins: [
    magicLink({
      sendMagicLink: async ({ email, url }) => {
        await sendMail({
          to: email,
          subject: "Your Dispatch Portal Sign-In Link",
          html: `
            <div style="font-family: system-ui, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; background: #0a0a0b; color: #e4e4e7; border-radius: 12px;">
              <h2 style="margin: 0 0 8px; font-size: 20px; color: #fafafa;">Dispatch Portal</h2>
              <p style="margin: 0 0 24px; font-size: 14px; color: #a1a1aa;">Click the button below to sign in securely. This link expires in 10 minutes.</p>
              <a href="${url}" style="display: inline-block; padding: 12px 28px; background: #fafafa; color: #0a0a0b; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px;">Sign In to Portal</a>
              <p style="margin: 24px 0 0; font-size: 12px; color: #52525b;">If you did not request this link, you can safely ignore this email.</p>
            </div>
          `,
          text: `Sign in to Dispatch Portal: ${url}`,
        });
      },
    }),
    
    twoFactor(),

    organization({
      allowUserToCreateOrganization: true,
      creatorRole: "admin",
      requireEmailVerificationOnInvitation: false,
      teams: {
        enabled: true,
      },
      sendInvitationEmail: async ({ email, organization, inviter }) => {
        const baseURL =
          process.env.NEXT_PUBLIC_APP_URL ||
          process.env.BETTER_AUTH_URL ||
          "http://localhost:3000";
        const portalUrl = `${baseURL.replace(/\/$/, "")}/${organization.slug}`;

        await sendMail({
          to: email,
          subject: `You have been invited to ${organization.name}`,
          html: `
            <div style="font-family: system-ui, sans-serif; max-width: 520px; margin: 0 auto; padding: 32px 24px; background: #0a0a0b; color: #e4e4e7; border-radius: 12px;">
              <h2 style="margin: 0 0 8px; font-size: 20px; color: #fafafa;">${organization.name}</h2>
              <p style="margin: 0 0 16px; font-size: 14px; color: #a1a1aa;">${inviter.user.name} invited you to access the secure Dispatch client portal.</p>
              <p style="margin: 0 0 24px; font-size: 14px; color: #a1a1aa;">Open the portal, enter this email address, and request a one-time sign-in link.</p>
              <a href="${portalUrl}" style="display: inline-block; padding: 12px 28px; background: #fafafa; color: #0a0a0b; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px;">Open Client Portal</a>
              <p style="margin: 24px 0 0; font-size: 12px; color: #52525b;">Portal URL: ${portalUrl}</p>
            </div>
          `,
          text: `${inviter.user.name} invited you to ${organization.name}. Open ${portalUrl}, enter ${email}, and request a one-time sign-in link.`,
        });
      },
      ac,
      roles: {
        admin,
        member,
        client,
      },
    }),
    
    adminPlugin(), // Root access dashboard capabilities for user.role === 'admin'
  ],
});
