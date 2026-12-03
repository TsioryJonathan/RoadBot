import { betterAuth } from "better-auth";
import { prismaAdapter } from "better-auth/adapters/prisma";
import prisma from "@/lib/prisma";
import { nextCookies } from "better-auth/next-js";
import { username } from "better-auth/plugins";
import { actionEmail, emailEnabled, sendEmailSafely } from "@/lib/email";

export const githubEnabled = () =>
  Boolean(process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET);
export const googleEnabled = () =>
  Boolean(process.env.GOOGLE_CLIENT_ID && process.env.GOOGLE_CLIENT_SECRET);

export const auth = betterAuth({
  database: prismaAdapter(prisma, {
    provider: "postgresql",
  }),
  emailAndPassword: {
    enabled: true,
    // Only enforced when emails can actually be delivered; otherwise nobody could sign in.
    requireEmailVerification: emailEnabled(),
    revokeSessionsOnPasswordReset: true,
    resetPasswordTokenExpiresIn: 3600,
    sendResetPassword: async ({ user, url }) => {
      await sendEmailSafely({
        to: user.email,
        subject: "Réinitialise ton mot de passe RoadBot",
        ...actionEmail({
          title: "Nouveau mot de passe",
          intro: `Bonjour ${user.name}, tu as demandé à réinitialiser ton mot de passe. Ce lien est valable une heure.`,
          action: "Choisir un nouveau mot de passe",
          url,
          outro:
            "Si tu n’es pas à l’origine de cette demande, ignore ce message : ton mot de passe reste inchangé.",
        }),
      });
    },
  },
  emailVerification: {
    sendOnSignUp: true,
    sendOnSignIn: true,
    autoSignInAfterVerification: true,
    expiresIn: 86_400,
    sendVerificationEmail: async ({ user, url }) => {
      await sendEmailSafely({
        to: user.email,
        subject: "Confirme ton adresse e-mail RoadBot",
        ...actionEmail({
          title: "Bienvenue sur RoadBot",
          intro: `Bonjour ${user.name}, confirme ton adresse pour activer ton compte. Ce lien est valable 24 heures.`,
          action: "Confirmer mon adresse",
          url,
          outro:
            "Si tu n’as pas créé de compte RoadBot, ignore ce message.",
        }),
      });
    },
  },
  plugins: [username(), nextCookies()],
  socialProviders: {
    ...(githubEnabled()
      ? {
          github: {
            clientId: process.env.GITHUB_CLIENT_ID!,
            clientSecret: process.env.GITHUB_CLIENT_SECRET!,
          },
        }
      : {}),
    ...(googleEnabled()
      ? {
          google: {
            clientId: process.env.GOOGLE_CLIENT_ID!,
            clientSecret: process.env.GOOGLE_CLIENT_SECRET!,
          },
        }
      : {}),
  },
});
