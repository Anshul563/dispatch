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
    enabled: true, // For Agency Staff logins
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
      allowUserToCreateOrganization: true, // Agencies can open self-service workspaces
      creatorRole: "admin",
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