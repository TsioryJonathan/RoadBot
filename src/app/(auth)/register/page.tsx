import AuthForm from "@/components/auth/AuthForm";
export default function Page() {
  return (
    <AuthForm
      register
      githubEnabled={Boolean(
        process.env.GITHUB_CLIENT_ID && process.env.GITHUB_CLIENT_SECRET,
      )}
    />
  );
}
