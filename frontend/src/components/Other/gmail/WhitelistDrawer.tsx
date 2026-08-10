"use client";

import { useState, useEffect } from "react";
import {
  Drawer,
  DrawerContent,
  DrawerHeader,
  DrawerTitle,
  DrawerDescription,
  DrawerClose,
  DrawerTrigger,
} from "@/components/ui/drawer";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { X, Trash2, Loader2 } from "lucide-react";

import { toast } from "sonner";

import { axiosInstance } from "@/utils";

interface WhitelistItem {
  _id?: string; // DB id
  type: "email" | "domain";
  value: string;
}

export default function WhitelistDrawer() {
  const [open, setOpen] = useState(false);
  const [whitelist, setWhitelist] = useState<WhitelistItem[]>([]);
  const [newEmail, setNewEmail] = useState("");
  const [newDomain, setNewDomain] = useState("");
  const [loadingAdd, setLoadingAdd] = useState(false);
  const [loadingRemove, setLoadingRemove] = useState<string | null>(null);
  const [loadingInitial, setLoadingInitial] = useState(false);

  // Fetch initial whitelist
  const fetchWhitelist = async () => {
    try {
      setLoadingInitial(true);
      const res = await axiosInstance.get("/gmail/whitelist");
      setWhitelist(res.data.data || []);
    } catch (err) {
      console.error("Failed to fetch whitelist:", err);
      toast.error("   Failed to load whitelist");
    } finally {
      setLoadingInitial(false);
    }
  };

  useEffect(() => {
    if (open) fetchWhitelist();
  }, [open]);

  const handleAdd = async (type: "email" | "domain", value: string) => {
    if (!value) return;

    try {
      setLoadingAdd(true);
      const res = await axiosInstance.post("/gmail/whitelist/add", {
        type,
        value,
      });
      setWhitelist(res.data.data || []);
      toast.success("Added successfully");
      if (type === "email") setNewEmail("");
      if (type === "domain") setNewDomain("");
    } catch (err) {
      console.error("Failed to add item:", err);
      toast.error("Failed to add item");
    } finally {
      setLoadingAdd(false);
    }
  };

  const handleRemove = async (value: string) => {
    try {
      setLoadingRemove(value);
      const res = await axiosInstance.post("/gmail/whitelist/remove", {
        value,
      });
      setWhitelist(res.data.data || []);
      toast("Item removed successfully");
    } catch (err) {
      console.error("Failed to remove item:", err);
      toast("Something went wrong");
    } finally {
      setLoadingRemove(null);
    }
  };

  return (
    <Drawer open={open} onOpenChange={setOpen} direction="right">
      <DrawerTrigger asChild className="w-fit">
        <Button variant="default">Manage Whitelist</Button>
      </DrawerTrigger>

      <DrawerContent className="w-96 flex flex-col">
        <DrawerHeader className="relative pb-4">
          <DrawerTitle>Email Whitelist</DrawerTitle>
          <DrawerDescription>
            Add emails or domains that Shield will ignore.
          </DrawerDescription>
          <DrawerClose asChild>
            <Button
              variant="ghost"
              className="absolute top-3 right-3 p-1"
              aria-label="Close"
            >
              <X size={20} />
            </Button>
          </DrawerClose>
        </DrawerHeader>

        {/* Add Email / Domain */}
        <div className="space-y-4 px-4">
          <div className="flex flex-col space-y-2">
            <Label>Add Email</Label>
            <div className="flex gap-2">
              <Input
                placeholder="example@gmail.com"
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
              />
              <Button
                onClick={() => handleAdd("email", newEmail)}
                disabled={loadingAdd}
              >
                {loadingAdd ? (
                  <Loader2 className="animate-spin h-4 w-4" />
                ) : (
                  "Add"
                )}
              </Button>
            </div>
          </div>

          <div className="flex flex-col space-y-2">
            <Label>Add Domain</Label>
            <div className="flex gap-2">
              <Input
                placeholder="@company.com"
                value={newDomain}
                onChange={(e) => setNewDomain(e.target.value)}
              />
              <Button
                onClick={() => handleAdd("domain", newDomain)}
                disabled={loadingAdd}
              >
                {loadingAdd ? (
                  <Loader2 className="animate-spin h-4 w-4" />
                ) : (
                  "Add"
                )}
              </Button>
            </div>
          </div>
        </div>

        {/* Whitelist List */}
        <div className="mt-6 px-4 flex-1 overflow-y-auto">
          <h3 className="text-lg font-medium mb-2">Whitelisted Items</h3>

          {loadingInitial ? (
            <div className="flex items-center justify-center py-10">
              <Loader2 className="animate-spin h-6 w-6" />
            </div>
          ) : whitelist.length === 0 ? (
            <p className="text-sm text-muted-foreground">
              No items whitelisted yet.
            </p>
          ) : (
            <div className="flex flex-wrap gap-2">
              {whitelist.map((item) => (
                <div
                  key={item.value}
                  className="flex items-center bg-gray-100 dark:bg-gray-800 px-3 py-1 rounded-full space-x-2 text-sm"
                >
                  <span className="capitalize font-semibold">{item.type}:</span>
                  <span>{item.value}</span>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="p-0.5"
                    onClick={() => handleRemove(item.value)}
                    disabled={loadingRemove === item.value}
                    aria-label="Remove"
                  >
                    {loadingRemove === item.value ? (
                      <Loader2 className="animate-spin h-4 w-4" />
                    ) : (
                      <Trash2 size={16} />
                    )}
                  </Button>
                </div>
              ))}
            </div>
          )}
        </div>
      </DrawerContent>
    </Drawer>
  );
}
