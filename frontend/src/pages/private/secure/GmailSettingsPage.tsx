"use client";

import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import { toast } from "sonner";

import {
  Card,
  CardHeader,
  CardTitle,
  CardDescription,
  CardContent,
  CardFooter,
} from "@/components/ui/card";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Separator } from "@/components/ui/separator";
import WhitelistDrawer from "@/components/Other/gmail/WhitelistDrawer";
import { axiosInstance } from "@/utils";

export type GmailSpamAction =
  | {
      type: "MOVE_TO_SPAM";
      description: "Automatically move detected spam emails to Gmail Spam folder.";
    }
  | {
      type: "DELETE";
      description: "Automatically delete detected spam emails.";
    }
  | {
      type: "NONE";
      description: "casual workflow";
    };

export interface GmailSettings {
  spamAction: GmailSpamAction;
  whitelist?: string[];
}

export default function GmailSettingsPage() {
  const [settings, setSettings] = useState<GmailSettings>({
    spamAction: { type: "NONE", description: "casual workflow" },
  });
  const [loading, setLoading] = useState(false);

  useEffect(() => {
    (async () => {
      try {
        setLoading(true);
        const { data } = await axiosInstance.get("/auth/me");
        const extracted = data.data; // your user object
        console.log(extracted, "..................................");

        if (extracted.gmail) {
          setSettings({
            spamAction: {
              type: extracted.gmail.type as GmailSpamAction["type"],
              description: extracted.gmail.description,
            },
            whitelist: extracted.WhitelistItem?.map((w: any) => w.value) || [],
          });
        }
      } catch (err) {
        console.error("Failed to load user Gmail settings:", err);
        toast.error("Failed to load Gmail settings.");
      } finally {
        setLoading(false);
        console.log(settings, "settings");
      }
    })();
  }, []);

  // Update spam action
  const handleChangeSpamAction = async (
    actionType: GmailSpamAction["type"]
  ) => {
    let updatedAction: GmailSpamAction;

    switch (actionType) {
      case "MOVE_TO_SPAM":
        updatedAction = {
          type: "MOVE_TO_SPAM",
          description:
            "Automatically move detected spam emails to Gmail Spam folder.",
        };
        break;
      case "DELETE":
        updatedAction = {
          type: "DELETE",
          description: "Automatically delete detected spam emails.",
        };
        break;
      default:
        updatedAction = { type: "NONE", description: "casual workflow" };
    }

    const updatedSettings: GmailSettings = {
      ...settings,
      spamAction: updatedAction,
    };

    try {
      setLoading(true);
      await axiosInstance.post("/settings/gmail/update", updatedSettings);
      setSettings(updatedSettings);
      toast.success(`Spam action set to "${actionType}".`);
    } catch (err) {
      toast.error("Failed to update Gmail spam settings.");
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-gray-50 via-white to-gray-100 flex items-center justify-center p-6">
      <motion.div
        initial={{ opacity: 0, y: 25 }}
        animate={{ opacity: 1, y: 0 }}
        className="w-full max-w-3xl"
      >
        <Card className="shadow-xl rounded-3xl border border-gray-200">
          <CardHeader>
            <CardTitle className="text-2xl font-bold">
              Gmail Spam Control
            </CardTitle>
            <CardDescription>
              Manage your automatic spam handling and whitelist trusted senders.
            </CardDescription>
          </CardHeader>

          <CardContent className="space-y-8">
            {/* Spam Action Selector */}
            <div className="flex items-center justify-between gap-4">
              <div>
                <p className="font-medium text-base">Spam Action</p>
                <p className="text-sm text-muted-foreground">
                  Choose how detected spam should be handled.
                </p>
              </div>

              <Select
                value={settings.spamAction.type}
                onValueChange={(val) =>
                  handleChangeSpamAction(val as GmailSpamAction["type"])
                }
                disabled={loading}
              >
                <SelectTrigger className="w-64">
                  <SelectValue placeholder="Select action" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="NONE">None (casual workflow)</SelectItem>
                  <SelectItem value="MOVE_TO_SPAM">Move to Spam</SelectItem>
                  <SelectItem value="DELETE">Delete Spam</SelectItem>
                </SelectContent>
              </Select>
            </div>

            <Separator />

            {/* Whitelist Drawer */}
            <WhitelistDrawer />
          </CardContent>

          <CardFooter className="justify-end text-sm text-muted-foreground">
            Shield AI © {new Date().getFullYear()} — Smart Email Security
          </CardFooter>
        </Card>
      </motion.div>
    </div>
  );
}
