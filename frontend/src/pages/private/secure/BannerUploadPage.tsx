"use client";

import { useState } from "react";
import { FileUpload } from "@/components/ui/file-upload";
import { Button } from "@/components/ui/button";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { Badge } from "@/components/ui/badge";
import {
  Loader2,
  AlertCircle,
  Upload,
  FileWarning,
  CheckCircle2,
  Lightbulb,
} from "lucide-react";

import axios from "axios";

export function BannerUploadPage() {
  const [files, setFiles] = useState<File[]>([]);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState<any>(null); // Set to a sample object for UI preview if needed
  const [error, setError] = useState<string | null>(null);

  const handleFileUpload = (uploadedFiles: File[]) => {
    setFiles(uploadedFiles);
    setError(null);
    setResult(null);
    console.log("Files selected:", uploadedFiles);
  };

  const handleAnalyze = async () => {
    if (files.length === 0) {
      setError("Please select an image first");
      return;
    }

    setLoading(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("image", files[0]);

      const response = await axios.post(
        "http://localhost:5000/api/v1/banner/analyse",
        formData,
        {
          withCredentials: true,
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );

      if (response.status === 200 && response.data.success) {
        setResult(response.data.data);
        setFiles([]);
      } else {
        throw new Error(response.data.message || "Analysis failed");
      }
    } catch (err) {
      console.log(err);
      if (err) {
        setError("Failed to analyze banner");
      } else {
        setError(
          err instanceof Error ? err.message : "Failed to analyze banner"
        );
      }
      console.error("Error:", err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen  p-4 md:p-8">
      <div className="max-w-6xl mx-auto">
        {/* Header */}
        <div className="text-center mb-12">
          <h1 className="text-4xl md:text-5xl font-bold mb-3 tracking-tight">
            Banner Verification
          </h1>
          <p className="text-lg text-muted-foreground">
            Upload and analyze advertisement banners for authenticity
          </p>
        </div>

        {/* Upload Card - Conditionally Rendered */}
        {!result && (
          <Card className="max-w-2xl mx-auto">
            <CardHeader className="text-center pb-4">
              <CardTitle>Upload Banner Image</CardTitle>
              <CardDescription>
                Drag and drop or click to select an image file
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-6">
              <div className="rounded-lg overflow-hidden border-2 border-dashed transition-colors p-2">
                <FileUpload onChange={handleFileUpload} />
              </div>

              {files.length > 0 && (
                <div className="space-y-4">
                  <div className="rounded-lg p-4 border bg-muted/50">
                    <p className="text-sm mb-2 font-semibold">Selected File:</p>
                    <p className="font-mono text-sm break-all">
                      {files[0].name}
                    </p>
                    <p className="text-xs text-muted-foreground mt-1">
                      {(files[0].size / 1024 / 1024).toFixed(2)} MB
                    </p>
                  </div>

                  <Button
                    onClick={handleAnalyze}
                    disabled={loading}
                    className="w-full font-semibold py-6 text-lg"
                  >
                    {loading ? (
                      <>
                        <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                        Analyzing...
                      </>
                    ) : (
                      <>
                        <Upload className="mr-2 h-5 w-5" />
                        Analyze Banner
                      </>
                    )}
                  </Button>
                </div>
              )}

              {error && (
                <Alert variant="destructive">
                  <AlertCircle className="h-4 w-4" />
                  <AlertDescription>{error}</AlertDescription>
                </Alert>
              )}
            </CardContent>
          </Card>
        )}

        {/* Results Section - Conditionally Rendered */}
        {result && (
          <div className="space-y-8">
            {/* Main Result Summary */}
            <Card className="text-center">
              <CardHeader>
                <CardTitle className="text-3xl">Verification Result</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
                  <div className="rounded-lg p-4 border bg-card">
                    <p className="text-sm text-muted-foreground mb-1">
                      Verification Score
                    </p>
                    <p className="text-5xl font-bold tracking-tighter">
                      {result.summary?.verificationScore}
                      <span className="text-2xl text-muted-foreground">%</span>
                    </p>
                  </div>
                  <div className="rounded-lg p-4 border bg-card">
                    <p className="text-sm text-muted-foreground mb-1">
                      Genuine
                    </p>
                    <p
                      className={`text-4xl font-bold flex items-center justify-center gap-2 ${
                        result.summary?.isGenuine
                          ? "text-green-600"
                          : "text-red-600"
                      }`}
                    >
                      {result.summary?.isGenuine ? (
                        <>
                          <CheckCircle2 /> Yes
                        </>
                      ) : (
                        <>
                          <AlertCircle /> No
                        </>
                      )}
                    </p>
                  </div>
                  <div className="rounded-lg p-4 border bg-card">
                    <p className="text-sm text-muted-foreground mb-1">
                      Risk Level
                    </p>
                    <Badge
                      variant="outline"
                      className="px-4 py-2 text-xl font-semibold mt-2"
                    >
                      {result.riskLevel?.level || "UNKNOWN"}
                    </Badge>
                  </div>
                </div>
                <div className="rounded-lg p-4 border bg-muted/50 text-center">
                  <p className="text-muted-foreground">
                    {result.riskLevel?.message}
                  </p>
                </div>
              </CardContent>
            </Card>

            {/* Two-Column Layout for Detailed Analysis */}
            <div className="grid grid-cols-1 lg:grid-cols-5 gap-8 items-start">
              {/* Left Column: AI Analysis */}
              <div className="lg:col-span-3 space-y-6">
                {result.aiAnalysis && (
                  <Card>
                    <CardHeader>
                      <CardTitle>AI Analysis</CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <div>
                        <p className="text-sm font-semibold mb-2">
                          AI Generated Summary
                        </p>
                        <p className="text-muted-foreground">
                          {result.aiAnalysis.summary}
                        </p>
                      </div>
                      <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                        <div className="rounded-lg p-4 border">
                          <p className="text-sm mb-2 text-muted-foreground">
                            Scam Probability
                          </p>
                          <p className="text-3xl font-bold">
                            {result.aiAnalysis.scamProbability}%
                          </p>
                        </div>
                        <div className="rounded-lg p-4 border">
                          <p className="text-sm mb-2 text-muted-foreground">
                            Urgency Score
                          </p>
                          <p className="text-3xl font-bold">
                            {result.aiAnalysis.urgencyScore}
                            <span className="text-lg text-muted-foreground">
                              /10
                            </span>
                          </p>
                        </div>
                      </div>
                      {result.aiAnalysis.detectedTactics?.length > 0 && (
                        <div>
                          <p className="text-sm font-semibold mb-2">
                            Detected Tactics
                          </p>
                          <div className="flex flex-wrap gap-2">
                            {result.aiAnalysis.detectedTactics.map(
                              (tactic: string, idx: number) => (
                                <Badge key={idx} variant="secondary">
                                  {tactic}
                                </Badge>
                              )
                            )}
                          </div>
                        </div>
                      )}
                    </CardContent>
                  </Card>
                )}
              </div>

              {/* Right Column: Flags & Recommendations */}
              <div className="lg:col-span-2 space-y-6">
                {result.verificationDetails?.redFlags?.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-red-600">
                        <FileWarning /> Red Flags
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="max-h-60 overflow-y-auto pr-3">
                        <ul className="space-y-3">
                          {result.verificationDetails.redFlags.map(
                            (flag: string, idx: number) => (
                              <li key={idx} className="flex items-start gap-3">
                                <span className="mt-1">🔴</span>
                                <span className="text-muted-foreground">
                                  {flag}
                                </span>
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {result.verificationDetails?.greenFlags?.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2 text-green-600">
                        <CheckCircle2 /> Green Flags
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="max-h-60  pr-3">
                        <ul className="space-y-3">
                          {result.verificationDetails.greenFlags.map(
                            (flag: string, idx: number) => (
                              <li key={idx} className="flex items-start gap-3">
                                <span className="mt-1">🟢</span>
                                <span className="text-muted-foreground">
                                  {flag}
                                </span>
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                )}

                {result.recommendations?.length > 0 && (
                  <Card>
                    <CardHeader>
                      <CardTitle className="flex items-center gap-2">
                        <Lightbulb /> Recommendations
                      </CardTitle>
                    </CardHeader>
                    <CardContent>
                      <div className="max-h-60  pr-3">
                        <ul className="space-y-3">
                          {result.recommendations.map(
                            (rec: string, idx: number) => (
                              <li key={idx} className="flex items-start gap-3">
                                <span className="text-primary mt-1">→</span>
                                <span className="text-muted-foreground">
                                  {rec}
                                </span>
                              </li>
                            )
                          )}
                        </ul>
                      </div>
                    </CardContent>
                  </Card>
                )}
              </div>
            </div>

            {/* Action Button */}
            <div className="pt-4">
              <Button
                onClick={() => {
                  setResult(null);
                  setFiles([]);
                }}
                variant="outline"
                className="w-full font-semibold py-6 text-lg"
              >
                Analyze Another Banner
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
