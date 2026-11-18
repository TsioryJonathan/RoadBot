import AuthForm from "@/components/auth/AuthForm";
export default function Page() {
  return (
    <AuthForm
      githubEnabled={Boolean(
        process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET,
      )}
    />
  );
}
