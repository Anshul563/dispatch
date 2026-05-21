import { createAuthClient } from "better-auth/react";
import { organizationClient, magicLinkClient, adminClient, twoFactorClient } from "better-auth/client/plugins";
import { ac, admin, member, client } from "./permissions";

export const authClient = createAuthClient({
  baseURL: process.env.NEXT_PUBLIC_APP_URL || "http://localhost:3000",
  plugins: [
    organizationClient({
      ac,
      roles: {
        admin,
        member,
        client,
      },
      teams: {
        enabled: true,
      },
    }),
    magicLinkClient(),
    adminClient(),
    twoFactorClient({
      onTwoFactorRedirect() {
        window.location.href = "/two-factor";
      }
    }),
  ],
});