import { createAuthClient } from "better-auth/react";
import { usernameClient } from "better-auth/client/plugins";
export const { signIn, signUp, signOut, useSession } = createAuthClient({
  plugins: [usernameClient()],
});
export const signInWithGithub = () =>
  signIn.social({ provider: "github", callbackURL: "/dashboard" });
