import ConnectionCard from "@/components/Other/Connect";
import { Separator } from "@/components/ui/separator";

// Custom SVGs for Gmail and Contacts
const GmailIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="32"
    height="32"
    viewBox="0 0 48 48"
  >
    <path
      fill="#4caf50"
      d="M45,16.2l-5,2.75l-5,4.75L35,40h7c1.657,0,3-1.343,3-3V16.2z"
    />
    <path
      fill="#1e88e5"
      d="M3,16.2l3.614,1.71L13,23.7V40H6c-1.657,0-3-1.343-3-3V16.2z"
    />
    <polygon
      fill="#e53935"
      points="35,11.2 24,19.45 13,11.2 12,17 13,23.7 24,31.95 35,23.7 36,17"
    />
    <path
      fill="#c62828"
      d="M3,12.298V16.2l10,7.5V11.2L9.876,8.859C9.132,8.301,8.228,8,7.298,8h0C4.924,8,3,9.924,3,12.298z"
    />
    <path
      fill="#fbc02d"
      d="M45,12.298V16.2l-10,7.5V11.2l3.124-2.341C38.868,8.301,39.772,8,40.702,8h0C43.076,8,45,9.924,45,12.298z"
    />
  </svg>
);

const ContactsIcon = () => (
  <svg
    xmlns="http://www.w3.org/2000/svg"
    width="32"
    height="32"
    viewBox="0 0 48 48"
  >
    <circle cx="24" cy="24" r="20" fill="#2979ff"></circle>
    <circle cx="24" cy="19" r="4" fill="#2962ff"></circle>
    <path
      fill="#2962ff"
      d="M24,26c0,0-9,0-9,5.727C15,35,16.636,35,24,35s9,0,9-3.273C33,26,24,26,24,26z"
    />
    <circle cx="24" cy="18" r="4" fill="#fff"></circle>
    <path
      fill="#fff"
      d="M24,25c0,0-9,0-9,5.727C15,34,16.636,34,24,34s9,0,9-3.273C33,25,24,25,24,25z"
    />
  </svg>
);

export default function ConnectionsPage() {
  return (
    <div className="min-h-[calc(100vh-4rem)] flex flex-col items-center justify-center px-4 py-10 bg-background">
      <div className="max-w-5xl w-full flex flex-col gap-10">
        {/* Header */}
        <div className="text-center space-y-2">
          <h1 className="text-3xl font-semibold tracking-tight">
            Google Service Connections
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Connect your Google services securely with Shield to enable
            AI-based email scanning, link protection, and contact monitoring.
          </p>
        </div>

        <Separator className="my-2" />

        {/* Connection Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 gap-8 justify-items-center">
          <ConnectionCard
            icon={<GmailIcon />}
            serviceName="Gmail"
            description="Allow Shield to analyze your inbox for phishing or scam emails."
            permissions={[
              "Read and send emails",
              "Manage drafts and labels",
              "Scan incoming links for phishing",
            ]}
          />

          <ConnectionCard
            icon={<ContactsIcon />}
            serviceName="Google Contacts"
            description="Let Shield sync and verify your Google contacts for safer communication."
            permissions={[
              "View and edit contacts",
              "Sync trusted contacts",
              "Detect fake sender profiles",
            ]}
          />
        </div>
      </div>
    </div>
  );
}
