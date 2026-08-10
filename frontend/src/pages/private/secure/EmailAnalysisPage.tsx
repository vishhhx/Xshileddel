"use client";

import { useEffect, useState } from "react";
import { useParams } from "react-router-dom";
import {
  Card,
  CardHeader,
  CardTitle,
  CardContent,
  CardFooter,
  CardDescription,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import {
  Loader2,
  ArrowUpRight,
  ShieldCheck,
  ShieldAlert,
  AlertTriangle,
  Trash2,
  UserX,
  CheckCircle,
  Bot,
  CalendarClock,
  Link2,
  Sparkles,
} from "lucide-react";
import { cn } from "@/lib/utils";
import { axiosInstance } from "@/utils";

interface LinkAnalysis {
  url: string;
  verdict: "clean" | "suspicious" | "phishing";
  score: number;
  notes: string[];
}

interface EmailAnalysisData {
  gmailMessageId: string;
  classification: {
    overall: "LEGIT" | "SPAM" | "SCAM";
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
  linkAnalysis: LinkAnalysis[];
  suggestedActions: string[];
  meta: {
    aiModel: string;
    analyzedAt: string;
  };
  emailMeta: {
    from: string;
    to: string;
    subject: string;
    date: string;
    messageId: string;
  };
}

const getVerdictScheme = (
  verdict: "LEGIT" | "SPAM" | "SCAM" | "clean" | "suspicious" | "phishing"
) => {
  switch (verdict) {
    case "LEGIT":
    case "clean":
      return {
        icon: <ShieldCheck className="h-5 w-5 text-green-500" />,
        badge: "bg-green-100 text-green-700",
        text: "text-green-600",
        border: "border-green-500",
      };
    case "SPAM":
    case "suspicious":
      return {
        icon: <ShieldAlert className="h-5 w-5 text-yellow-500" />,
        badge: "bg-yellow-100 text-yellow-700",
        text: "text-yellow-600",
        border: "border-yellow-500",
      };
    case "SCAM":
    case "phishing":
      return {
        icon: <ShieldAlert className="h-5 w-5 text-red-500" />,
        badge: "bg-red-100 text-red-700",
        text: "text-red-600",
        border: "border-red-500",
      };
    default:
      return {
        icon: <ShieldAlert className="h-5 w-5 text-gray-500" />,
        badge: "bg-gray-100 text-gray-700",
        text: "text-gray-600",
        border: "border-gray-500",
      };
  }
};

const getActionIcon = (action: string) => {
  const lower = action.toLowerCase();
  if (lower.includes("delete"))
    return <Trash2 className="h-4 w-4 text-red-500" />;
  if (lower.includes("block"))
    return <UserX className="h-4 w-4 text-orange-500" />;
  if (lower.includes("cautious") || lower.includes("do not click"))
    return <AlertTriangle className="h-4 w-4 text-yellow-500" />;
  return <CheckCircle className="h-4 w-4 text-green-500" />;
};

export default function EmailAnalysisPage() {
  const { id } = useParams();
  const [emailData, setEmailData] = useState<EmailAnalysisData | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchEmailAnalysis = async () => {
      try {
        setLoading(true);
        const res = await axiosInstance.get(`/gmail/email-analysis/${id}`);
        setEmailData(res.data.data.emails);
      } catch (err: any) {
        setError(
          err?.response?.data?.message || "Failed to fetch email analysis"
        );
      } finally {
        setLoading(false);
      }
    };
    if (id) fetchEmailAnalysis();
  }, [id]);

  if (loading)
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center">
        <Loader2 className="animate-spin h-10 w-10 text-primary" />
      </div>
    );

  if (error)
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center text-red-600 font-medium p-4 text-center">
        {error}
      </div>
    );

  if (!emailData)
    return (
      <div className="flex h-[calc(100vh-4rem)] items-center justify-center text-muted-foreground">
        No email analysis found for the given ID.
      </div>
    );

  const {
    classification,
    explanation,
    linkAnalysis,
    suggestedActions,
    emailMeta,
    gmailMessageId,
    meta,
  } = emailData;

  const mainVerdict = getVerdictScheme(classification.overall);

  return (
    <div className="max-w-7xl mx-auto p-4 md:p-6 lg:p-8 space-y-8 bg-gradient-to-b h-10/12  min-h-screen overflow-auto ">
      {/* Header */}
      <div className="flex items-center justify-between flex-wrap gap-3">
        <div>
          <h1 className="text-3xl font-bold tracking-tight flex items-center gap-2">
            <Sparkles className="h-6 w-6 text-primary" />
            Email Security Analysis
          </h1>
          <p className="text-muted-foreground">
            Comprehensive AI-powered threat evaluation for incoming email.
          </p>
        </div>
        <Badge variant="secondary" className="flex items-center gap-2">
          <Bot className="h-4 w-4" /> {meta.aiModel}
        </Badge>
      </div>

      {/* Summary */}
      <Card className="shadow-sm border-primary/20 hover:shadow-md transition">
        <CardHeader>
          <div className="flex justify-between items-start">
            <div className="flex items-center gap-3">
              {mainVerdict.icon}
              <CardTitle className={cn("text-2xl font-bold", mainVerdict.text)}>
                {classification.overall}
              </CardTitle>
            </div>
            <Badge className={cn(mainVerdict.badge)}>Overall Verdict</Badge>
          </div>
          <Separator className="my-4" />
          <div className="grid grid-cols-1 md:grid-cols-2 gap-2 text-sm">
            <p>
              <span className="font-medium text-muted-foreground">From:</span>{" "}
              {emailMeta.from}
            </p>
            <p>
              <span className="font-medium text-muted-foreground">To:</span>{" "}
              {emailMeta.to}
            </p>
            <p className="col-span-full font-semibold text-base">
              {emailMeta.subject}
            </p>
          </div>
        </CardHeader>
        <CardFooter className="flex justify-between bg-muted/40 px-4 py-3">
          <div className="text-xs text-muted-foreground flex items-center gap-2">
            <CalendarClock className="h-4 w-4" />
            Analyzed on {new Date(meta.analyzedAt).toLocaleString()}
          </div>
          <Button
            size="sm"
            variant="outline"
            onClick={() =>
              window.open(
                `https://mail.google.com/mail/u/0/#inbox/${gmailMessageId}`,
                "_blank"
              )
            }
          >
            View in Gmail <ArrowUpRight className="ml-2 h-4 w-4" />
          </Button>
        </CardFooter>
      </Card>

      {/* Content */}
      <div className="grid grid-cols-1 lg:grid-cols-5 gap-8">
        {/* Left */}
        <div className="lg:col-span-3 space-y-6">
          {/* Explanation */}
          <Card>
            <CardHeader>
              <CardTitle>AI Explanation</CardTitle>
              <CardDescription>{explanation.short}</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <h3 className="font-semibold mb-2">Detailed Insights</h3>
                <p className="text-sm text-muted-foreground whitespace-pre-line leading-relaxed">
                  {explanation.detailed}
                </p>
              </div>
              <div>
                <h3 className="font-semibold mb-2">Key Reasons</h3>
                <ul className="space-y-2">
                  {explanation.reasons.map((reason, i) => (
                    <li key={i} className="flex items-start gap-2 text-sm">
                      <CheckCircle className="h-4 w-4 text-primary mt-0.5" />
                      <span>{reason}</span>
                    </li>
                  ))}
                </ul>
              </div>
            </CardContent>
          </Card>

          {/* Probability Bars */}
          <Card>
            <CardHeader>
              <CardTitle>Threat Confidence</CardTitle>
              <CardDescription>
                AI confidence levels for detection
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div>
                <div className="flex justify-between text-sm font-medium mb-1">
                  <span>Scam Probability</span>
                  <span>{Math.round(classification.scamProbability)}%</span>
                </div>
                <Progress value={classification.scamProbability} />
              </div>
              <div>
                <div className="flex justify-between text-sm font-medium mb-1">
                  <span>Spam Probability</span>
                  <span>{Math.round(classification.spamProbability)}%</span>
                </div>
                <Progress value={classification.spamProbability} />
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Right */}
        <div className="lg:col-span-2 space-y-6">
          {/* Links */}
          <Card>
            <CardHeader>
              <CardTitle>Link Analysis</CardTitle>
              <CardDescription>Detected URLs & risk evaluation</CardDescription>
            </CardHeader>
            <CardContent>
              {linkAnalysis.length ? (
                <div className="space-y-3">
                  {linkAnalysis.map((link, i) => {
                    const verdict = getVerdictScheme(link.verdict);
                    return (
                      <div
                        key={i}
                        className={cn(
                          "p-3 border-l-4 rounded-md bg-muted/40",
                          verdict.border
                        )}
                      >
                        <div className="flex items-center justify-between">
                          <p className="text-sm truncate flex-1">{link.url}</p>
                          <Badge className={cn("capitalize", verdict.badge)}>
                            {link.verdict}
                          </Badge>
                        </div>
                        <div className="text-xs mt-1 text-muted-foreground flex items-center gap-1">
                          <Link2 className="h-3 w-3" /> Score: {link.score}
                        </div>
                        {link.notes?.length > 0 && (
                          <ul className="mt-2 text-xs text-muted-foreground list-disc pl-4 space-y-1">
                            {link.notes.map((note, j) => (
                              <li key={j}>{note}</li>
                            ))}
                          </ul>
                        )}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <p className="text-sm text-muted-foreground">
                  No links detected in this email.
                </p>
              )}
            </CardContent>
          </Card>

          {/* Actions */}
          <Card>
            <CardHeader>
              <CardTitle>Recommended Actions</CardTitle>
            </CardHeader>
            <CardContent>
              <ul className="space-y-3">
                {suggestedActions.map((action, i) => (
                  <li
                    key={i}
                    className="flex items-center gap-3 text-sm font-medium"
                  >
                    {getActionIcon(action)}
                    {action}
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
