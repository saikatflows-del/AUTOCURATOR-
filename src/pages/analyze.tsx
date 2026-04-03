import { useState } from "react";
import { useLocation } from "wouter";
import { Loader2, ArrowRight, Sparkles, User, IndianRupee, AlertTriangle } from "lucide-react";
import { useAnalyzeImage } from "@/hooks/use-analysis";
import { ImageUpload } from "@/components/image-upload";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import type { PricingDetails } from "@shared/schema";

export default function Analyze() {
  const [image, setImage] = useState<string>();
  const [artistName, setArtistName] = useState("");
  const [wantsPricing, setWantsPricing] = useState(false);
  const [heightInches, setHeightInches] = useState("");
  const [widthInches, setWidthInches] = useState("");
  const [surface, setSurface] = useState<"canvas" | "paper" | "other" | "">("");
  const [medium, setMedium] = useState("");
  const [artistRecognition, setArtistRecognition] = useState<"well-known" | "moderately-known" | "little-known" | "">("");
  const [galleryRepresented, setGalleryRepresented] = useState(false);
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [progress, setProgress] = useState(0);
  const [, setLocation] = useLocation();
  const analyzeMutation = useAnalyzeImage();

  const pricingValid = !wantsPricing || (
    Number(heightInches) > 0 &&
    Number(widthInches) > 0 &&
    surface !== "" &&
    medium.trim() !== "" &&
    artistRecognition !== ""
  );

  const handleAnalyze = async () => {
    if (!image) return;

    setIsAnalyzing(true);
    setProgress(10);
    
    const interval = setInterval(() => {
      setProgress((prev) => {
        if (prev >= 90) return prev;
        return prev + Math.random() * 10;
      });
    }, 800);

    try {
      let pricingDetails: PricingDetails | undefined;
      if (wantsPricing && surface && artistRecognition) {
        pricingDetails = {
          heightInches: Number(heightInches),
          widthInches: Number(widthInches),
          surface,
          medium: medium.trim(),
          artistRecognition,
          galleryRepresented,
        };
      }

      const result = await analyzeMutation.mutateAsync({ 
        imageBase64: image,
        artistName: artistName.trim() || undefined,
        pricingDetails,
      });
      
      clearInterval(interval);
      setProgress(100);
      
      if (result.savedId) {
        setTimeout(() => {
          setLocation(`/analyses/${result.savedId}`);
        }, 500);
      }
    } catch (error) {
      clearInterval(interval);
      setIsAnalyzing(false);
      setProgress(0);
      console.error(error);
    }
  };

  return (
    <div className="max-w-4xl mx-auto space-y-8">
      <div className="text-center space-y-4">
        <h1 className="text-4xl font-serif font-bold text-foreground">Analyze Artwork</h1>
        <p className="text-muted-foreground text-lg max-w-2xl mx-auto">
          Upload an image of a painting, sketch, or digital art. Our AI will identify the movement, techniques, and compare it to masterpieces.
        </p>
      </div>

      <Card className="glass-card border-white/5 overflow-hidden">
        <CardContent className="p-8 space-y-8">
          <ImageUpload
            value={image}
            onChange={setImage}
            disabled={isAnalyzing}
          />

          <div className="space-y-2">
            <Label htmlFor="artist-name" className="text-sm font-medium flex items-center gap-2">
              <User className="h-4 w-4 text-muted-foreground" />
              Artist Name <span className="text-muted-foreground font-normal">(optional)</span>
            </Label>
            <Input
              id="artist-name"
              data-testid="input-artist-name"
              placeholder="If you know the artist, enter their name here"
              value={artistName}
              onChange={(e) => setArtistName(e.target.value)}
              disabled={isAnalyzing}
              className="max-w-md"
            />
          </div>

          <div className="border-t border-white/10 pt-6 space-y-6">
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-3">
                <IndianRupee className="h-5 w-5 text-primary" />
                <div>
                  <Label htmlFor="pricing-toggle" className="text-sm font-medium cursor-pointer">
                    Do you want to know the estimated market price in Rupees?
                  </Label>
                  <p className="text-xs text-muted-foreground mt-0.5">
                    We'll estimate the market value based on artwork details
                  </p>
                </div>
              </div>
              <Switch
                id="pricing-toggle"
                data-testid="switch-pricing"
                checked={wantsPricing}
                onCheckedChange={setWantsPricing}
                disabled={isAnalyzing}
              />
            </div>

            {wantsPricing && (
              <div className="space-y-5 animate-in fade-in slide-in-from-top-2 duration-300 bg-card/50 rounded-lg p-6 border border-white/5">
                <div className="flex items-start gap-2 p-3 rounded-md bg-yellow-500/10 border border-yellow-500/20">
                  <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5 shrink-0" />
                  <p className="text-xs text-yellow-200/80">
                    Master artists are NOT considered for this estimation. This pricing is for contemporary and emerging artists only.
                  </p>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="height" className="text-sm">Height (inches)</Label>
                    <Input
                      id="height"
                      data-testid="input-height"
                      type="number"
                      placeholder="e.g. 24"
                      min="1"
                      value={heightInches}
                      onChange={(e) => setHeightInches(e.target.value)}
                      disabled={isAnalyzing}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="width" className="text-sm">Width (inches)</Label>
                    <Input
                      id="width"
                      data-testid="input-width"
                      type="number"
                      placeholder="e.g. 36"
                      min="1"
                      value={widthInches}
                      onChange={(e) => setWidthInches(e.target.value)}
                      disabled={isAnalyzing}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="surface" className="text-sm">Surface</Label>
                  <Select
                    value={surface}
                    onValueChange={(val) => setSurface(val as "canvas" | "paper" | "other")}
                    disabled={isAnalyzing}
                  >
                    <SelectTrigger data-testid="select-surface">
                      <SelectValue placeholder="Select surface type" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="canvas">Canvas</SelectItem>
                      <SelectItem value="paper">Paper</SelectItem>
                      <SelectItem value="other">Other</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="medium" className="text-sm">Medium</Label>
                  <Input
                    id="medium"
                    data-testid="input-medium"
                    placeholder="e.g. Oil, Acrylic, Watercolor, Charcoal, Mixed Media"
                    value={medium}
                    onChange={(e) => setMedium(e.target.value)}
                    disabled={isAnalyzing}
                  />
                </div>

                <div className="space-y-2">
                  <Label htmlFor="recognition" className="text-sm">Artist Recognition Level</Label>
                  <Select
                    value={artistRecognition}
                    onValueChange={(val) => setArtistRecognition(val as "well-known" | "moderately-known" | "little-known")}
                    disabled={isAnalyzing}
                  >
                    <SelectTrigger data-testid="select-recognition">
                      <SelectValue placeholder="How well known is the artist?" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="well-known">Well Known</SelectItem>
                      <SelectItem value="moderately-known">Moderately Known</SelectItem>
                      <SelectItem value="little-known">Little Known</SelectItem>
                    </SelectContent>
                  </Select>
                </div>

                <div className="flex items-center justify-between">
                  <Label htmlFor="gallery-rep" className="text-sm cursor-pointer">
                    Is the artist represented by a gallery?
                  </Label>
                  <Switch
                    id="gallery-rep"
                    data-testid="switch-gallery-rep"
                    checked={galleryRepresented}
                    onCheckedChange={setGalleryRepresented}
                    disabled={isAnalyzing}
                  />
                </div>
              </div>
            )}
          </div>

          {isAnalyzing && (
            <div className="space-y-4 animate-in fade-in slide-in-from-bottom-2">
              <div className="flex justify-between text-sm font-medium">
                <span className="text-primary flex items-center gap-2">
                  <Sparkles className="h-4 w-4 animate-pulse" />
                  Analyzing visual elements...
                </span>
                <span className="text-muted-foreground">{Math.round(progress)}%</span>
              </div>
              <Progress value={progress} className="h-2" />
              <p className="text-xs text-muted-foreground text-center animate-pulse">
                Comparing with database of 50,000+ masterpieces...
              </p>
            </div>
          )}

          <div className="flex justify-end pt-4">
            <Button
              size="lg"
              disabled={!image || isAnalyzing || !pricingValid}
              onClick={handleAnalyze}
              data-testid="button-start-analysis"
              className="w-full sm:w-auto text-lg px-8 h-12 shadow-lg shadow-primary/20"
            >
              {isAnalyzing ? (
                <>
                  <Loader2 className="mr-2 h-5 w-5 animate-spin" />
                  Processing...
                </>
              ) : (
                <>
                  Start Analysis
                  <ArrowRight className="ml-2 h-5 w-5" />
                </>
              )}
            </Button>
          </div>
        </CardContent>
      </Card>

      <div className="grid md:grid-cols-3 gap-6 text-center text-sm text-muted-foreground">
        <div className="p-4 rounded-lg bg-card/50 border border-border">
          <p className="font-medium text-foreground mb-1">High Accuracy</p>
          Identifies 50+ distinct art movements
        </div>
        <div className="p-4 rounded-lg bg-card/50 border border-border">
          <p className="font-medium text-foreground mb-1">Secure Analysis</p>
          Your uploads are private and secure
        </div>
        <div className="p-4 rounded-lg bg-card/50 border border-border">
          <p className="font-medium text-foreground mb-1">Detailed Report</p>
          Get comprehensive breakdown of techniques
        </div>
      </div>
    </div>
  );
}
