"use client";

import React from "react";
import { twMerge } from "tailwind-merge";
import { TracingBeam } from "@/components/ui/tracing-beam";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import {
  Shield,
  Mail,
  Globe,
  Eye,
  Brain,
  Search,
  AlertTriangle,
  Database,
} from "lucide-react";

// ---------------- COMPONENT ---------------- //

export function TracingBeamFeatures() {
  return (
    <TracingBeam className="px-6">
      <div className="max-w-3xl mx-auto antialiased pt-10 relative">
        {/* ----------- SECTION HEADING ----------- */}
        <div className="text-center mb-12">
          <h2 className="text-3xl md:text-4xl font-bold tracking-tight text-neutral-900 dark:text-white">
            Why Choose <span className="text-primary">XShield</span>?
          </h2>
          <p className="mt-3 text-base text-muted-foreground max-w-xl mx-auto">
            XShield is your AI-powered protection companion — designed to detect
            and explain phishing emails, fake websites, and misleading ad
            banners in real time.
          </p>
        </div>

        {/* ----------- FEATURES LIST ----------- */}
        {features.map((item, index) => (
          <Card
            key={`feature-${index}`}
            className={twMerge(
              "mb-10 border border-neutral-200 dark:border-neutral-800/50",
              "bg-white dark:bg-neutral-900",
              "text-neutral-900 dark:text-white shadow-lg hover:shadow-xl transition-all duration-300"
            )}
          >
            <CardHeader className="flex items-center justify-between">
              <Badge
                variant="outline"
                className="border-primary/30 text-primary/80 font-semibold px-3 py-1 rounded-full"
              >
                {item.badge}
              </Badge>
              <item.icon className="h-5 w-5 text-primary" />
            </CardHeader>

            <CardContent>
              <CardTitle className="text-2xl font-semibold mb-3">
                {item.title}
              </CardTitle>

              <CardDescription className="text-sm leading-relaxed text-muted-foreground mb-4">
                {item.description}
              </CardDescription>

              <ul className="space-y-3 text-sm text-muted-foreground">
                {item.points.map((point, idx) => (
                  <li key={idx} className="flex items-start gap-2">
                    <point.icon className="h-4 w-4 text-primary mt-0.5 shrink-0" />
                    <span>{point.text}</span>
                  </li>
                ))}
              </ul>
            </CardContent>
          </Card>
        ))}
      </div>
    </TracingBeam>
  );
}

// ---------------- TYPES ---------------- //

interface FeaturePoint {
  text: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
}

interface Feature {
  title: string;
  description: string;
  badge: string;
  icon: React.ComponentType<React.SVGProps<SVGSVGElement>>;
  points: FeaturePoint[];
}

// ---------------- DATA ---------------- //

const features: Feature[] = [
  {
    title: "AI-Powered Email Scam & Spam Detection",
    description:
      "Detects phishing, scam, and fraudulent emails before you click. Shield’s adaptive AI identifies hidden intent and provides plain-language explanations.",
    badge: "Email Security",
    icon: Mail,
    points: [
      { text: "Real-time phishing and fraud detection", icon: Brain },
      { text: "Readable explanations for every alert", icon: AlertTriangle },
      { text: "Seamless Gmail & Outlook integration", icon: Globe },
      { text: "Adaptive learning from user feedback", icon: Database },
    ],
  },
  {
    title: "Smart Website & Link Scanning",
    description:
      "Automatically scans websites and links for malicious or deceptive behavior — using AI plus verified threat databases before you open them.",
    badge: "Link Protection",
    icon: Globe,
    points: [
      { text: "Domain and SSL reputation checks", icon: Search },
      { text: "PhishTank & Safe Browsing integration", icon: Shield },
      { text: "Content and redirection validation", icon: Eye },
      { text: "AI-powered trust score for each site", icon: Brain },
    ],
  },
  {
    title: "Ad Image & Banner Safety Detection",
    description:
      "Analyzes online ads, images, and banners to flag misleading or scam-promoting visuals — keeping your browsing experience safe and clean.",
    badge: "Ad Protection",
    icon: Eye,
    points: [
      { text: "Scans visual ads for scam intent", icon: AlertTriangle },
      { text: "Detects deceptive banners and images", icon: Eye },
      { text: "AI-based classification for harmful visuals", icon: Brain },
      { text: "Enhances trust across browsing and email", icon: Shield },
    ],
  },
];
