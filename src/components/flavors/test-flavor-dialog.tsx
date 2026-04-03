"use client";

import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Play, Upload, Loader2, Sparkles, History, LayoutGrid, Image as ImageIcon } from "lucide-react";
import { testHumorFlavor, generateCaptionsForImage } from "@/lib/api";
import { createClient } from "@/utils/supabase/client";
import { toast } from "sonner";
import { Card, CardContent } from "@/components/ui/card";

type Tab = "single" | "study" | "history";

export function TestFlavorDialog({ flavorId }: { flavorId: string }) {
  const [isOpen, setIsOpen] = useState(false);
  const [activeTab, setActiveTab] = useState<Tab>("single");
  const [file, setFile] = useState<File | null>(null);
  const [isLoading, setIsLoading] = useState(false);
  const [captions, setCaptions] = useState<any[]>([]);
  const [studySets, setStudySets] = useState<any[]>([]);
  const [selectedStudySet, setSelectedStudySet] = useState<string>("");
  const [studySetImages, setStudySetImages] = useState<any[]>([]);
  const [historyCaptions, setHistoryCaptions] = useState<any[]>([]);
  const supabase = createClient();

  useEffect(() => {
    if (isOpen) {
      fetchStudySets();
      fetchHistory();
    }
  }, [isOpen, flavorId]);

  const fetchStudySets = async () => {
    try {
      const { data, error } = await supabase
        .from("study_image_sets")
        .select("*")
        .order("description");
      
      if (error) {
        console.error("Error fetching study sets:", error);
        return;
      }
      
      if (data) setStudySets(data);
    } catch (err) {
      console.error("Failed to fetch study sets:", err);
    }
  };

  const fetchHistory = async () => {
    try {
      const { data, error } = await supabase
        .from("captions")
        .select(`
          id,
          content,
          created_datetime_utc,
          images (
            url,
            image_description
          )
        `)
        .eq("humor_flavor_id", flavorId)
        .order("created_datetime_utc", { ascending: false })
        .limit(50);
      
      if (error) {
        console.error("Error fetching history:", error);
        return;
      }
      
      if (data) {
        console.log("History fetched:", data.length, "items");
        setHistoryCaptions(data);
      }
    } catch (err) {
      console.error("Failed to fetch history:", err);
    }
  };

  const handleStudySetChange = async (setId: string) => {
    setSelectedStudySet(setId);
    if (!setId) {
      setStudySetImages([]);
      return;
    }

    const { data, error } = await supabase
      .from("study_image_set_image_mappings")
      .select(`
        image_id,
        images (
          id,
          url,
          image_description
        )
      `)
      .eq("study_image_set_id", setId);

    if (!error && data) {
      setStudySetImages(data.map((m: any) => m.images));
    }
  };

  const extractCaptionsFromResults = (results: any): string[] => {
    const extractCaption = (item: any): string => {
      if (typeof item === 'string') return item;
      if (item && typeof item === 'object') {
        return item.caption || item.text || item.content || JSON.stringify(item);
      }
      return String(item);
    };

    if (Array.isArray(results)) {
      return results.map(extractCaption);
    } else if (results && typeof results === 'object') {
      const potentialArray = results.captions || results.results || results.data;
      if (Array.isArray(potentialArray)) {
        return potentialArray.map(extractCaption);
      } else if (results.caption || results.text || results.content) {
        return [extractCaption(results)];
      }
    }
    return [];
  };

  const handleTestSingle = async () => {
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
      setCaptions(extractCaptionsFromResults(results));
      toast.success("Captions generated successfully!");
      fetchHistory(); // Refresh history after generation
    } catch (error: any) {
      console.error(error);
      toast.error(`Testing failed: ${error.message}`);
    } finally {
      setIsLoading(false);
    }
  };

  const handleTestStudyImage = async (imageId: string) => {
    setIsLoading(true);
    try {
      const { data: { session } } = await supabase.auth.getSession();
      if (!session) {
        toast.error("You must be logged in to test.");
        return;
      }

      const results = await generateCaptionsForImage(imageId, flavorId, session.access_token);
      setCaptions(extractCaptionsFromResults(results));
      toast.success("Captions generated successfully!");
      fetchHistory(); // Refresh history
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
      <DialogContent className="sm:max-w-[800px] h-[85vh] flex flex-col p-0">
        <DialogHeader className="p-6 pb-2">
          <DialogTitle className="flex items-center gap-2">
            <Sparkles className="h-5 w-5 text-primary" />
            Test Humor Flavor
          </DialogTitle>
          <div className="flex gap-1 mt-4 p-1 bg-secondary/30 rounded-lg w-fit">
            <Button
              variant={activeTab === "single" ? "secondary" : "ghost"}
              size="sm"
              className="gap-2"
              onClick={() => setActiveTab("single")}
            >
              <ImageIcon className="h-4 w-4" />
              Single Image
            </Button>
            <Button
              variant={activeTab === "study" ? "secondary" : "ghost"}
              size="sm"
              className="gap-2"
              onClick={() => setActiveTab("study")}
            >
              <LayoutGrid className="h-4 w-4" />
              Study Sets
            </Button>
            <Button
              variant={activeTab === "history" ? "secondary" : "ghost"}
              size="sm"
              className="gap-2"
              onClick={() => setActiveTab("history")}
            >
              <History className="h-4 w-4" />
              History
            </Button>
          </div>
        </DialogHeader>

        <div className="flex-1 overflow-hidden flex flex-col min-h-0">
          <div className="flex-1 grid grid-cols-1 md:grid-cols-2 gap-0 overflow-hidden">
            {/* Input Side */}
            <div className="p-6 border-r overflow-y-auto">
              {activeTab === "single" && (
                <div className="space-y-4">
                  <Label htmlFor="image-upload" className="text-sm font-medium">
                    Upload Image
                  </Label>
                  <div className="flex flex-col gap-3">
                    <Input
                      id="image-upload"
                      type="file"
                      accept="image/*"
                      onChange={(e) => setFile(e.target.files?.[0] || null)}
                      disabled={isLoading}
                      className="cursor-pointer"
                    />
                    <Button onClick={handleTestSingle} disabled={!file || isLoading} className="w-full">
                      {isLoading ? <Loader2 className="mr-2 h-4 w-4 animate-spin" /> : "Generate Captions"}
                    </Button>
                  </div>
                </div>
              )}

              {activeTab === "study" && (
                <div className="space-y-4">
                  <Label className="text-sm font-medium">Select Study Set</Label>
                  <select
                    className="w-full p-2 rounded-md border bg-background"
                    value={selectedStudySet}
                    onChange={(e) => handleStudySetChange(e.target.value)}
                    disabled={isLoading}
                  >
                    <option value="">Select a set...</option>
                    {studySets.map((set) => (
                      <option key={set.id} value={set.id}>
                        {set.description || `Set ${set.id}`}
                      </option>
                    ))}
                  </select>

                  <div className="grid grid-cols-2 gap-3 mt-4">
                    {studySetImages.map((img) => (
                      <Card key={img.id} className="overflow-hidden cursor-pointer hover:ring-2 hover:ring-primary transition-all" onClick={() => handleTestStudyImage(img.id)}>
                        <div className="aspect-square relative bg-secondary/50">
                          {img.url ? (
                            <img src={img.url} alt={img.image_description || ""} className="object-cover w-full h-full" />
                          ) : (
                            <div className="flex items-center justify-center h-full text-muted-foreground">
                              <ImageIcon className="h-6 w-6 opacity-20" />
                            </div>
                          )}
                        </div>
                        <div className="p-2">
                          <p className="text-[10px] text-muted-foreground truncate">{img.image_description || "No description"}</p>
                        </div>
                      </Card>
                    ))}
                  </div>
                  {selectedStudySet && studySetImages.length === 0 && (
                    <p className="text-center py-10 text-muted-foreground text-sm">No images in this set.</p>
                  )}
                </div>
              )}

              {activeTab === "history" && (
                <div className="space-y-3">
                  {historyCaptions.length === 0 ? (
                    <p className="text-center py-10 text-muted-foreground text-sm">No history yet.</p>
                  ) : (
                    historyCaptions.map((item) => (
                      <Card key={item.id} className="bg-secondary/20 border-none">
                        <CardContent className="p-3 space-y-2">
                          <div className="flex gap-3">
                            {item.images?.url && (
                              <img src={item.images.url} className="w-12 h-12 rounded object-cover" alt="" />
                            )}
                            <div className="flex-1">
                              <p className="text-sm font-medium line-clamp-2">{item.content || "No content"}</p>
                              <p className="text-[10px] text-muted-foreground mt-1">
                                {new Date(item.created_datetime_utc).toLocaleString()}
                              </p>
                            </div>
                          </div>
                        </CardContent>
                      </Card>
                    ))
                  )}
                </div>
              )}
            </div>

            {/* Results Side */}
            <div className="flex flex-col bg-secondary/10 overflow-hidden">
              <div className="p-4 border-b bg-card flex items-center justify-between">
                <h3 className="text-sm font-semibold">Latest Results</h3>
                {isLoading && <Loader2 className="h-4 w-4 animate-spin text-primary" />}
              </div>
              <ScrollArea className="flex-1 p-6">
                {captions.length === 0 ? (
                  <div className="h-full flex flex-col items-center justify-center text-muted-foreground py-10">
                    <Sparkles className="h-10 w-10 mb-4 opacity-20" />
                    <p className="text-sm text-center">
                      {activeTab === "single" 
                        ? "Upload an image and click Generate" 
                        : activeTab === "study" 
                          ? "Select a study image to generate"
                          : "Results will appear here"}
                    </p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    {captions.map((cap, i) => (
                      <div
                        key={i}
                        className="p-4 bg-card border rounded-lg shadow-sm animate-in slide-in-from-right-2 fade-in duration-300"
                      >
                        <p className="text-sm leading-relaxed">{cap}</p>
                      </div>
                    ))}
                  </div>
                )}
              </ScrollArea>
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
