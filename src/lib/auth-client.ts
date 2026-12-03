import { createAuthClient } from "better-auth/react";
import { usernameClient } from "better-auth/client/plugins";
export const {
  signIn,
  signUp,
  signOut,
  useSession,
  requestPasswordReset,
  resetPassword,
  sendVerificationEmail,
} = createAuthClient({
  plugins: [usernameClient()],
});
export const signInWithProvider = (provider: "github" | "google") =>
  signIn.social({ provider, callbackURL: "/dashboard" });
