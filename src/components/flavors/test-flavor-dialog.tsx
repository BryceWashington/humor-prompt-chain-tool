"use client";

import { useState } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Play, Upload, Loader2, Sparkles } from "lucide-react";
import { testHumorFlavor } from "@/lib/api";
import { createClient } from "@/utils/supabase/client";
import { toast } from "sonner";

export function TestFlavorDialog({ flavorId }: { flavorId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [captions, setCaptions] = useState<any[]>([]);
  const supabase = createClient();

  const handleTest = async () => {
    if (!file) {
      toast.error("Please select an image first.");
      return;
    }

    setIsLoading(true);
    setCaptions([]);

    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error("You must be logged in to test.");
        return;
      }

      const results = await testHumorFlavor(file, flavorId, session.access_token);
      
      let finalCaptions: string[] = [];
      
      const extractCaption = (item: any): string => {
        if (typeof item === 'string') return item;
        if (item && typeof item === 'object') {
          return item.caption || item.text || item.content || JSON.stringify(item);
        }
        return String(item);
      };

      if (Array.isArray(results)) {
        finalCaptions = results.map(extractCaption);
      } else if (results && typeof results === 'object') {
        const potentialArray = results.captions || results.results || results.data;
        if (Array.isArray(potentialArray)) {
          finalCaptions = potentialArray.map(extractCaption);
        } else if (results.caption || results.text || results.content) {
          finalCaptions = [extractCaption(results)];
        }
      }

      setCaptions(finalCaptions);
      toast.success("Captions generated successfully!");
    } catch (error: any) {
      console.error(error);
      toast.error(`Testing failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger
        render={
          <Button variant="outline" className="gap-2">
            <Play className="h-4 w-4" />
            Test Flavor
          </Button>
        }
      />
      <DialogContent className="sm:max-w-[600px] h-[80vh] flex flex-col p-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Test Humor Flavor
          </DialogTitle>
        </DialogHeader>

        <div className="p-6 pt-2 space-y-6 overflow-hidden flex flex-col flex-1">
          <div className="space-y-4">
            <Label htmlFor="image-upload" className="text-sm font-medium">
              Upload Image
            </Label>
            <div className="flex items-center gap-3">
              <Input
                id="image-upload"
                type="file"
                accept="image/*"
                onChange={(e) => setFile(e.target.files?.[0] || null)}
                disabled={isLoading}
                className="cursor-pointer"
              />
              <Button onClick={handleTest} disabled={!file || isLoading}>
                {isLoading ? (
                  <>
                    <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                    Generating...
                  </>
                ) : (
                  "Generate"
                )}
              </Button>
            </div>
          </div>

          <div className="flex-1 min-h-0 flex flex-col border rounded-lg bg-secondary/30">
            <div className="p-4 border-b bg-card rounded-t-lg">
              <h3 className="text-sm font-semibold">Results</h3>
            </div>
            <ScrollArea className="flex-1 p-4">
              {captions.length === 0 ? (
                <div className="h-full flex flex-col items-center justify-center text-muted-foreground py-10">
                  <Upload className="h-10 w-10 mb-4 opacity-20" />
                  <p className="text-sm">Upload an image and click Generate to see captions.</p>
                </div>
              ) : (
                <div className="space-y-3">
                  {captions.map((cap, i) => (
                    <div
                      key={i}
                      className="p-4 bg-card border rounded-lg shadow-sm animate-in slide-in-from-bottom-2 fade-in duration-300"
                    >
                      <p className="text-sm leading-relaxed">{cap}</p>
                    </div>
                  ))}
                </div>
              )}
            </ScrollArea>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
