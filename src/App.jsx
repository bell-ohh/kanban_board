import { SignedIn, SignedOut } from "@clerk/clerk-react";
import AuthPage from "./components/AuthPage";
import AuthenticatedApp from "./components/AuthenticatedApp";

export default function App() {
  return (
    <>
      <SignedIn>
        <AuthenticatedApp />
      </SignedIn>

      <SignedOut>
        <AuthPage />
      </SignedOut>
    </>
  );
}
