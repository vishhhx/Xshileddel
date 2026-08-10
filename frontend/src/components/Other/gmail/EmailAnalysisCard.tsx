"use client";

import React from "react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Separator } from "@/components/ui/separator";
import { cn } from "@/lib/utils";
import { ShieldCheck, ShieldAlert, ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";

interface EmailAnalysisCardProps {
  overall: string;
  scamProbability: number;
  spamProbability: number;
  isScam: boolean;
  isSpam: boolean;
  short: string;
  suggestedActions: string[];
  emailMeta?: {
    from?: string;
    subject?: string;
    date?: string;
  };
  id:string
}

export const EmailAnalysisCard: React.FC<EmailAnalysisCardProps> = ({
  overall,
  scamProbability,
  spamProbability,
  isScam,
  isSpam,
  short,
  suggestedActions,
  emailMeta,
  id
}) => {
  const overallColor =
    overall === "LEGIT" ? "green" : overall === "SPAM" ? "yellow" : "red";

  return (
    <Card className="w-full max-w-lg overflow-hidden rounded-lg border shadow-sm">
      <CardHeader className="p-6">
        <div className="flex justify-between items-start">
          <div className="flex items-center gap-3">
            {overall === "LEGIT" ? (
              <ShieldCheck className="text-green-500" size={22} />
            ) : (
              <ShieldAlert
                className={cn(
                  "size-5",
                  overallColor === "red" ? "text-red-500" : "text-yellow-500"
                )}
                size={22}
              />
            )}
            <CardTitle className="text-xl font-bold">{overall}</CardTitle>
          </div>
          <Badge
            className={cn(
              "text-xs px-2 py-1 rounded-md capitalize font-medium",
              overallColor === "green"
                ? "bg-green-100 text-green-700"
                : overallColor === "yellow"
                ? "bg-yellow-100 text-yellow-700"
                : "bg-red-100 text-red-700"
            )}
          >
            {overall}
          </Badge>
        </div>

        {emailMeta && (
          <>
            <Separator className="my-4" />
            <CardDescription className="space-y-1.5 text-xs text-muted-foreground">
              <p className="font-semibold text-sm text-foreground truncate">
                {emailMeta.subject}
              </p>
              <p className="truncate">
                <span className="font-medium">From:</span> {emailMeta.from}
              </p>
            </CardDescription>
          </>
        )}
      </CardHeader>

      <CardContent className="p-6 pt-0 space-y-5">
        <div>
          <h3 className="text-sm font-semibold mb-2 text-foreground">
            Summary
          </h3>
          <p className="text-sm text-muted-foreground leading-normal">
            {short}
          </p>
        </div>

        <div className="grid grid-cols-2 gap-4">
          {/* Is Scam */}
          <div className="rounded-lg border bg-background p-3">
            <p className="text-sm font-medium text-muted-foreground mb-1">
              Is Scam?
            </p>
            <span
              className={cn(
                "font-bold text-lg",
                isScam ? "text-red-600" : "text-green-600"
              )}
            >
              {isScam ? "Yes" : "No"}
            </span>
          </div>

          <div className="rounded-lg border bg-background p-3">
            <p className="text-sm font-medium text-muted-foreground mb-1">
              Is Spam?
            </p>
            <span
              className={cn(
                "font-bold text-lg",
                isSpam ? "text-yellow-600" : "text-green-600"
              )}
            >
              {isSpam ? "Yes" : "No"}
            </span>
          </div>

          <div className="rounded-lg border bg-background p-3">
            <p className="text-sm font-medium text-muted-foreground mb-1">
              Scam Probability
            </p>
            <span className="text-lg font-bold text-red-600">
              {scamProbability}%
            </span>
          </div>

          <div className="rounded-lg border bg-background p-3">
            <p className="text-sm font-medium text-muted-foreground mb-1">
              Spam Probability
            </p>
            <span className="text-lg font-bold text-yellow-600">
              {spamProbability}%
            </span>
          </div>
        </div>

        <div>
          <h3 className="text-sm font-semibold mb-2 text-foreground">
            Suggested Actions
          </h3>
          <div className="flex flex-wrap gap-2">
            {suggestedActions.map((action, idx) => (
              <Badge key={idx} variant="secondary" className="font-normal">
                {action}
              </Badge>
            ))}
          </div>
        </div>
      </CardContent>

      <CardFooter className=" p-4 flex justify-end">
        <Link to={`${id}`}>
        
                <Button variant="outline" size="sm" >
          View Original Email
          <ArrowRight className="ml-2 h-4 w-4" />
        </Button>

        
        </Link>
      </CardFooter>
    </Card>
  );
};
