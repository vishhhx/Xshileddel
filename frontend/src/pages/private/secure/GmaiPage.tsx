import { GrServices } from "react-icons/gr";
import { ArrowUpRightIcon } from "lucide-react";
import { Button } from "@/components/ui/button";
import {
  Empty,
  EmptyContent,
  EmptyDescription,
  EmptyHeader,
  EmptyMedia,
  EmptyTitle,
} from "@/components/ui/empty";
import { Link } from "react-router-dom";
import { useAppSelector } from "@/store/hooks";
import type { User } from "@/types";
import { useEffect, useState } from "react";

import { IoSettingsOutline } from "react-icons/io5";
import { axiosInstance } from "@/utils/axiosInstance";
import { EmailAnalysisCard } from "@/components/Other/gmail/EmailAnalysisCard";

interface EmailAnalysis {
  gmailMessageId: string;
  classification: {
    overall: string;
    scamProbability: number;
    spamProbability: number;
    isScam: boolean;
    isSpam: boolean;
  };
  explanation: {
    short: string;
    detailed: string;
    reasons: string[];
  };
  suggestedActions: string[];
  emailMeta: {
    from: string;
    to: string;
    subject: string;
    date: string;
    messageId: string;
  };
}

export function GmailPage() {
  const authData = useAppSelector((state) => state.auth.authData) as User;
  const [isConnected, setIsConnected] = useState(false);
  const [emails, setEmails] = useState<EmailAnalysis[]>([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    if (!authData?.services) return;
    const service = authData.services.find(
      (s) => s.name.toLowerCase() === "gmail"
    );
    setIsConnected(service?.isConnected ?? false);
  }, [authData]);

  useEffect(() => {
    if (!isConnected) return;

    const fetchEmails = async () => {
      setLoading(true);
      setError("");
      try {
        const { data } = await axiosInstance.get("/gmail/list-email-anaylisis");
        setEmails(data.data.emails || []);
      } catch (err: any) {
        setError(err.response?.data?.message || "Failed to fetch emails");
      } finally {
        setLoading(false);
      }
    };

    fetchEmails();
  }, [isConnected]);

  if (!isConnected) {
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Empty className="max-w-md text-center">
          <EmptyHeader>
            <EmptyMedia
              variant="icon"
              className="mx-auto text-primary text-5xl"
            >
              <GrServices />
            </EmptyMedia>
            <EmptyTitle>Connect Gmail Service</EmptyTitle>
            <EmptyDescription>
              Integrate your Gmail account to manage emails and automate your
              workflows. Click below to connect your Gmail securely.
            </EmptyDescription>
          </EmptyHeader>

          <EmptyContent>
            <div className="flex flex-col sm:flex-row gap-3 justify-center">
              <Button asChild>
                <Link to="/secure/connect">Connect Gmail</Link>
              </Button>
              <Button variant="outline" asChild>
                <Link to="/services">Explore Other Services</Link>
              </Button>
            </div>
          </EmptyContent>

          <Button
            variant="link"
            asChild
            className="mt-3 text-muted-foreground"
            size="sm"
          >
            <Link to="/terms" className="flex items-center gap-1">
              Learn More <ArrowUpRightIcon className="h-4 w-4" />
            </Link>
          </Button>
        </Empty>
      </div>
    );
  }

  return (
    <div className="flex h-[calc(100vh-4rem)] flex-col gap-6">
      <Button className="max-w-fit cursor-pointer" asChild>
        <Link to="/secure/settings">
          {" "}
          <IoSettingsOutline /> configure
        </Link>
      </Button>
      <div className="flex-1 overflow-y-auto space-y-4 ">
        {loading && <p>Loading emails...</p>}
        {error && <p className="text-red-500">{error}</p>}
        {!loading && emails.length === 0 && (
          <Empty className="text-center">
            <EmptyHeader>
              <EmptyTitle>No Emails Found</EmptyTitle>
              <EmptyDescription>
                You don't have any email analysis yet.
              </EmptyDescription>
            </EmptyHeader>
          </Empty>
        )}
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4">
          {emails.map((email) => (
            <EmailAnalysisCard
              key={email.gmailMessageId}
              isScam={email.classification.isScam}
              isSpam={email.classification.isSpam}
              overall={email.classification.overall}
              scamProbability={email.classification.scamProbability}
              short={email.explanation.short}
              spamProbability={email.classification.spamProbability}
              suggestedActions={email.suggestedActions}
              emailMeta={email.emailMeta}
              id={email.gmailMessageId}
            />
          ))}
        </div>
      </div>
    </div>
  );
}
