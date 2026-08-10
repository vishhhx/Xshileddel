import {
  createBrowserRouter,
  createRoutesFromElements,
  Route,
} from "react-router-dom";
import App from "./App";
import Landingpage from "./pages/public/Landingpage";
import Login from "./pages/public/Authentication/Login";
import SignIn from "./pages/public/Authentication/SignIn";
import AuthenticationLayout from "./pages/public/Authentication/AuthenticationLayout";
import SecureLayout from "./pages/private/secure/SecureLayout";
import { GmailPage } from "./pages/private/secure/GmaiPage";
import ConnectionsPage from "./pages/private/secure/ConnectionsPage";
import EmailAnalysisPage from "./pages/private/secure/EmailAnalysisPage";
import LinkAnalyzer from "./pages/private/secure/LinkAnalyzer";
import GmailSettingsPage from "./pages/private/secure/GmailSettingsPage";
import { BannerUploadPage } from "./pages/private/secure/BannerUploadPage";
import AuthSuccess from "./pages/public/Authentication/AuthSuccess";

const router = createBrowserRouter(
  createRoutesFromElements(
    <>
      <Route path="/" element={<App />}>
        <Route path="/" element={<Landingpage />} />
        <Route element={<AuthenticationLayout />}>
          <Route path="/login" element={<Login />} />
          <Route path="/register" element={<SignIn />} />
          <Route path="/auth/success" element={<AuthSuccess />} />
        </Route>
        <Route path="/secure" element={<SecureLayout />}>
          <Route path="email-analyzer" element={<GmailPage />} />
          <Route path="connect" element={<ConnectionsPage />} />
          <Route
            path="email-analyzer/:id"
            element={<EmailAnalysisPage />}
          />{" "}
          <Route path="product-analyzer" element={<LinkAnalyzer />} />
          <Route path="settings" element={<GmailSettingsPage />} />
          <Route path="banner" element={<BannerUploadPage />} />
        </Route>
      </Route>
    </>
  )
);

export default router;
