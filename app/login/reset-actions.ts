"use server"

import { db } from "@/db"
import { user, twoFactor } from "@/db/schema"
import { eq } from "drizzle-orm"
import { sendMail } from "@/lib/mail"
import { generateRandomString, symmetricDecrypt } from "better-auth/crypto"
import { decodeBase32 } from "@oslojs/encoding"
import { verifyTOTP } from "@oslojs/otp"

export async function resetPasswordVia2FA(email: string, totpCode: string) {
  try {
    const foundUser = await db.query.user.findFirst({
      where: eq(user.email, email.toLowerCase()),
    })

    if (!foundUser) {
      return { error: "No account found with this email." }
    }

    const twoFactorRecords = await db.select().from(twoFactor).where(eq(twoFactor.userId, foundUser.id)).limit(1)
    const twoFactorRecord = twoFactorRecords[0]

    if (!twoFactorRecord || !twoFactorRecord.secret) {
      return { error: "Two-factor authentication is not enabled on this account." }
    }

    const secret = process.env.BETTER_AUTH_SECRET
    if (!secret) {
      return { error: "Server configuration error." }
    }

    let decryptedSecret: string
    try {
      decryptedSecret = await symmetricDecrypt({
        key: secret,
        data: twoFactorRecord.secret,
      })
    } catch {
      return { error: "Invalid 2FA configuration." }
    }

    let secretBytes: Uint8Array
    try {
      secretBytes = decodeBase32(decryptedSecret)
    } catch {
      return { error: "Invalid 2FA configuration." }
    }

    const isValid = verifyTOTP(secretBytes, 30, 6, totpCode)

    if (!isValid) {
      return { error: "Invalid verification code." }
    }

    const token = generateRandomString(32, "a-z") + generateRandomString(8, "0-9")
    const baseURL = process.env.NEXT_PUBLIC_APP_URL || process.env.BETTER_AUTH_URL || "http://localhost:3000"
    const resetUrl = `${baseURL}/reset-password?token=${token}&email=${encodeURIComponent(email)}`

    await sendMail({
      to: email,
      subject: "Reset Your Dispatch Password",
      html: `
        <div style="font-family: system-ui, sans-serif; max-width: 480px; margin: 0 auto; padding: 32px 24px; background: #0a0a0b; color: #e4e4e7; border-radius: 12px;">
          <h2 style="margin: 0 0 8px; font-size: 20px; color: #fafafa;">Password Reset</h2>
          <p style="margin: 0 0 24px; font-size: 14px; color: #a1a1aa;">Your identity was verified via two-factor authentication. Click below to set a new password.</p>
          <a href="${resetUrl}" style="display: inline-block; padding: 12px 28px; background: #fafafa; color: #0a0a0b; text-decoration: none; border-radius: 8px; font-weight: 600; font-size: 14px;">Reset Password</a>
          <p style="margin: 24px 0 0; font-size: 12px; color: #52525b;">This link expires in 10 minutes.</p>
        </div>
      `,
      text: `Reset your password: ${resetUrl}`,
    })

    return { success: true }
  } catch (err) {
    console.error("2FA password reset error:", err)
    return { error: "Failed to process password reset." }
  }
}
