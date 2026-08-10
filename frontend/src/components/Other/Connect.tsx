"use client";

import React, { useState, useEffect } from "react";
import { CiCircleCheck } from "react-icons/ci";
import { Loader2 } from "lucide-react";
import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { useAppSelector } from "@/store/hooks";
import type { User } from "@/types";
import { AuthServices } from "@/services";
import { axiosInstance } from "@/utils";


interface ConnectionCardProps {
  icon: React.ReactNode;
  serviceName: string;
  permissions: string[];
  description: string;
}

export default function ConnectionCard({
  icon,
  serviceName,
  permissions,
  description,
}: ConnectionCardProps) {
  const authData = useAppSelector((state) => state.auth.authData) as User;
  const [isConnected, setIsConnected] = useState(false);
  const [loading, setLoading] = useState(false);


  useEffect(() => {
    if (!authData?.services) return;
    const service = authData.services.find(
      (s) => s.name.toLowerCase() === serviceName.toLowerCase()
    );
    setIsConnected(service?.isConnected ?? false);
  }, [authData, serviceName]);


  const handleConnect = async () => {
    if (serviceName.toLowerCase() === "gmail") {
      try {
        setLoading(true);
        const { authUrl } = await AuthServices.gmailConnect();
        location.href = authUrl; // redirect to Google OAuth
      } catch (error) {
        console.error("Error connecting Gmail:", error);
      } finally {
        setLoading(false);
      }
    }
  };

 
  const handleDisconnect = async () => {
    if (serviceName.toLowerCase() !== "gmail") return;

    try {
      setLoading(true);
      await axiosInstance.delete("/connect/google/disconnect-google");
      setIsConnected(false);


      setTimeout(() => window.location.reload(), 600);
    } catch (error) {
      console.error("Error disconnecting Gmail:", error);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className="w-full max-w-md rounded-2xl border border-border/50 bg-card shadow-sm hover:shadow-md transition-all duration-200">
      <CardHeader className="flex items-center gap-4">
        <div className="flex h-14 w-14 items-center justify-center rounded-xl bg-muted/20">
          {icon}
        </div>
        <div>
          <CardTitle className="text-lg font-semibold">{serviceName}</CardTitle>
          <CardDescription className="text-sm text-muted-foreground">
            {description}
          </CardDescription>
        </div>
      </CardHeader>

      <CardContent>
        {isConnected ? (
          <div className="flex items-center gap-2 p-3 rounded-md bg-green-50 border border-green-200">
            <CiCircleCheck className="text-green-600 text-lg" />
            <p className="text-sm font-medium text-green-700">
              Successfully connected to {serviceName}.
            </p>
          </div>
        ) : (
          <div className="text-sm text-muted-foreground space-y-2">
            <p className="font-medium">
              This will grant the following permissions:
            </p>
            <ul className="list-disc list-inside pl-2 space-y-1">
              {permissions.map((perm, idx) => (
                <li key={idx}>{perm}</li>
              ))}
            </ul>
          </div>
        )}
      </CardContent>

      <CardFooter className="flex justify-end gap-3 pt-0">
        {isConnected ? (
          <Button
            variant="destructive"
            onClick={handleDisconnect}
            disabled={loading}
          >
            {loading ? (
              <>
                <Loader2 className="animate-spin mr-2 h-4 w-4" />
                Disconnecting...
              </>
            ) : (
              "Disconnect"
            )}
          </Button>
        ) : (
          <Button onClick={handleConnect} disabled={loading}>
            {loading ? (
              <>
                <Loader2 className="animate-spin mr-2 h-4 w-4" />
                Connecting...
              </>
            ) : (
              "Connect"
            )}
          </Button>
        )}
      </CardFooter>
    </Card>
  );
}
