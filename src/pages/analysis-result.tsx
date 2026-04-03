import { Link, useRoute } from "wouter";
import { useAnalysis } from "@/hooks/use-analysis";
import { ArtAnalysis, type MarketPriceEstimate } from "@shared/schema";
import { ArrowLeft, Share2, Info, FileText, IndianRupee, AlertTriangle } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { Skeleton } from "@/components/ui/skeleton";
import {
  Tooltip,
  TooltipContent,
  TooltipTrigger,
} from "@/components/ui/tooltip";
import html2canvas from "html2canvas";
import jsPDF from "jspdf";
import { useRef, useState } from "react";
import { useToast } from "@/hooks/use-toast";

export default function AnalysisResult() {
  const [, params] = useRoute("/analyses/:id");
  const id = parseInt(params?.id || "0");
  const { data: analysis, isLoading, error } = useAnalysis(id);
  const reportRef = useRef<HTMLDivElement>(null);
  const { toast } = useToast();
  const [isGeneratingPDF, setIsGeneratingPDF] = useState(false);

  const sharePDF = async () => {
    if (!reportRef.current) return;
    
    setIsGeneratingPDF(true);
    try {
      const element = reportRef.current;
      const canvas = await html2canvas(element, {
        scale: 2,
        useCORS: true,
        backgroundColor: "#000000"
      });
      
      const imgData = canvas.toDataURL("image/png");
      const pdf = new jsPDF({
        orientation: "portrait",
        unit: "px",
        format: [canvas.width, canvas.height]
      });
      
      pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
      const pdfBlob = pdf.output("blob");
      const pdfFile = new File([pdfBlob], `AUTOCURATOR-Report-${id}.pdf`, { type: "application/pdf" });
      
      if (navigator.share && navigator.canShare({ files: [pdfFile] })) {
        await navigator.share({
          title: `AUTOCURATOR Report - ${(analysis?.result as any)?.artMovement || "Art Analysis"}`,
          files: [pdfFile],
        });
      } else {
        const url = URL.createObjectURL(pdfBlob);
        const a = document.createElement("a");
        a.href = url;
        a.download = `AUTOCURATOR-Report-${id}.pdf`;
        document.body.appendChild(a);
        a.click();
        document.body.removeChild(a);
        URL.revokeObjectURL(url);
        toast({ title: "PDF downloaded", description: "Share it from your downloads folder." });
      }
    } catch (err) {
      console.error("Share PDF error:", err);
      toast({ title: "Error", description: "Failed to generate PDF. Please try again.", variant: "destructive" });
    } finally {
      setIsGeneratingPDF(false);
    }
  };

  const downloadPDF = async () => {
    if (!reportRef.current) return;
    
    const element = reportRef.current;
    const canvas = await html2canvas(element, {
      scale: 2,
      useCORS: true,
      backgroundColor: "#000000"
    });
    
    const imgData = canvas.toDataURL("image/png");
    const pdf = new jsPDF({
      orientation: "portrait",
      unit: "px",
      format: [canvas.width, canvas.height]
    });
    
    pdf.addImage(imgData, "PNG", 0, 0, canvas.width, canvas.height);
    pdf.save(`AUTOCURATOR-Report-${id}.pdf`);
  };

  if (isLoading) return <AnalysisSkeleton />;
  if (error || !analysis) return <div className="p-8 text-center">Analysis not found</div>;

  const result = analysis.result as unknown as ArtAnalysis;
  const marketPrice = (analysis.result as any)?.marketPriceEstimate as MarketPriceEstimate | undefined;

  return (
    <div className="space-y-8 pb-12">
      {/* Header & Navigation */}
      <div className="flex items-center justify-between">
        <Link href="/analyze">
          <Button variant="ghost" className="gap-2">
            <ArrowLeft className="h-4 w-4" /> Back to Analyze
          </Button>
        </Link>
        <div className="flex gap-2">
          <Button variant="outline" size="sm" className="gap-2" onClick={downloadPDF} data-testid="button-download-pdf">
            <FileText className="h-4 w-4" /> Download PDF
          </Button>
          <Button variant="outline" size="sm" className="gap-2" onClick={sharePDF} disabled={isGeneratingPDF} data-testid="button-share-pdf">
            <Share2 className="h-4 w-4" /> {isGeneratingPDF ? "Generating..." : "Share PDF"}
          </Button>
        </div>
      </div>

      <div ref={reportRef} className="p-8 bg-background rounded-xl border border-border">
        {/* Logo in PDF */}
        <div className="mb-12 flex justify-center">
          <img src="/logo.png" alt="AUTOCURATOR" className="h-16 w-auto" />
        </div>

        {/* Main Content Grid */}
        <div className="grid lg:grid-cols-12 gap-8">
          {/* Left Column: Image & Quick Stats (4 cols) */}
          <div className="lg:col-span-4 space-y-6">
            <div className="rounded-2xl overflow-hidden border border-border shadow-2xl bg-black">
              <img 
                src={analysis.imageBase64} 
                alt="Analyzed Art" 
                className="w-full h-auto object-contain max-h-[600px]"
              />
            </div>

            <Card className="bg-card/50 backdrop-blur">
              <CardHeader>
                <CardTitle className="text-lg">Confidence Score</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex items-end gap-2 mb-2">
                  <span className="text-4xl font-bold text-primary">{Math.round(result.confidence)}%</span>
                  <span className="text-muted-foreground mb-1">match</span>
                </div>
                <Progress value={result.confidence} className="h-2" />
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Visual Elements</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Mood</p>
                  <div className="flex flex-wrap gap-2">
                    <Badge variant="outline" className="text-base py-1 px-3 border-primary/30 text-primary whitespace-normal text-left h-auto">
                      {result.visualElements.mood}
                    </Badge>
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Color Palette</p>
                  <div className="flex flex-wrap gap-2">
                    {result.visualElements.colorPalette.map((color, i) => (
                      <Badge key={i} variant="secondary" className="whitespace-normal text-left h-auto">{color}</Badge>
                    ))}
                  </div>
                </div>
                <div>
                  <p className="text-sm text-muted-foreground mb-2">Techniques</p>
                  <div className="flex flex-wrap gap-2">
                    {result.visualElements.techniques.map((tech, i) => (
                      <Badge key={i} variant="secondary" className="whitespace-normal text-left h-auto">{tech}</Badge>
                    ))}
                  </div>
                </div>
              </CardContent>
            </Card>
          </div>

          {/* Right Column: Detailed Analysis (8 cols) */}
          <div className="lg:col-span-8 space-y-6">
            {/* Primary Identification */}
            <div className="space-y-2">
              {analysis.artistName && (
                <p className="text-lg font-medium text-primary/80 uppercase tracking-wider" data-testid="text-artist-name">
                  Artwork by {analysis.artistName}
                </p>
              )}
              <h1 className="text-5xl font-serif font-bold text-foreground">
                {result.artMovement}
              </h1>
              <p className="text-xl text-primary font-medium">{result.movementPeriod}</p>
              <p className="text-lg text-muted-foreground leading-relaxed pt-2">
                {result.movementDescription}
              </p>
            </div>

            <div className="flex flex-wrap gap-3 py-4">
              {result.movementCharacteristics.map((char, i) => (
                <span key={i} className="px-3 py-1 bg-white/5 border border-white/10 rounded-full text-sm">
                  ✨ {char}
                </span>
              ))}
            </div>

            {/* Interpretation */}
            <Card className="border-l-4 border-l-primary">
              <CardHeader>
                <CardTitle>Painting Interpretation</CardTitle>
              </CardHeader>
              <CardContent>
                <p className="leading-relaxed text-muted-foreground">
                  {result.paintingInterpretation}
                </p>
              </CardContent>
            </Card>

            {/* Master Comparisons */}
            <div className="space-y-4">
              <h2 className="text-2xl font-serif font-bold">Comparison to Masters</h2>
              <div className="grid md:grid-cols-2 gap-4">
                {result.masterComparison.map((comp, idx) => (
                  <Card key={idx} className="bg-secondary/20">
                    <CardHeader className="pb-2">
                      <CardTitle className="text-lg flex justify-between">
                        {comp.masterName}
                        <span className="text-sm font-normal text-muted-foreground px-2 py-0.5 rounded bg-black/20">
                          {comp.overallSimilarity}% Match
                        </span>
                      </CardTitle>
                    </CardHeader>
                    <CardContent className="space-y-6">
                      <p className="text-sm text-muted-foreground italic">"{comp.comparisonNotes}"</p>
                      
                      <div className="space-y-4 pt-2 border-t border-white/5">
                        <div className="space-y-3">
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-primary/70">Quantitative Comparison</h4>
                          <Metric label="Color Harmony" value={comp.colorHarmony} />
                          <Metric label="Composition Balance" value={comp.compositionBalance} />
                          <Metric label="Brushwork Similarity" value={comp.brushworkSimilarity} />
                        </div>

                        <div className="space-y-3 pt-2">
                          <h4 className="text-xs font-semibold uppercase tracking-wider text-primary/70">Technical Attributes</h4>
                          <Metric label="Color Contrast" value={comp.colorContrast} />
                          <Metric label="Depth & Perspective" value={comp.depthAndPerspective} />
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </div>

            {/* Market Analysis */}
            <div className="bg-card border border-border rounded-xl p-6 space-y-6">
              <div className="flex items-center gap-2 mb-4">
                <h2 className="text-2xl font-serif font-bold">Market Insights</h2>
                <Tooltip>
                  <TooltipTrigger>
                    <Info className="h-4 w-4 text-muted-foreground" />
                  </TooltipTrigger>
                  <TooltipContent>AI-generated estimation based on style</TooltipContent>
                </Tooltip>
              </div>
              
              <div className="grid sm:grid-cols-2 gap-8">
                <div>
                  <h4 className="font-medium mb-3 text-primary">Potential Buyers</h4>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground text-sm">
                    {result.buyerInterest.buyerTypes.map((type, i) => (
                      <li key={i}>{type}</li>
                    ))}
                  </ul>
                </div>
                <div>
                  <h4 className="font-medium mb-3 text-primary">Ideal Settings</h4>
                  <ul className="list-disc list-inside space-y-1 text-muted-foreground text-sm">
                    {result.buyerInterest.idealSettings.map((setting, i) => (
                      <li key={i}>{setting}</li>
                    ))}
                  </ul>
                </div>
              </div>
              
              <div className="pt-4 border-t border-border">
                <h4 className="font-medium mb-3 text-primary">Suggested Galleries</h4>
                <div className="grid gap-4 sm:grid-cols-2">
                  {result.buyerInterest.suggestedGalleries.map((gallery, i) => (
                    <div key={i} className="flex flex-col p-3 rounded-lg bg-secondary/30 border border-white/5">
                      <span className="font-semibold text-sm">{gallery.name}</span>
                      <span className="text-xs text-muted-foreground">{gallery.city}, {gallery.country}</span>
                    </div>
                  ))}
                </div>
              </div>

              <div className="pt-4 border-t border-border">
                <h4 className="font-medium mb-2 text-primary">Investment Potential</h4>
                <p className="text-sm text-muted-foreground leading-relaxed">{result.buyerInterest.investmentPotential}</p>
              </div>
            </div>

            {marketPrice && (
              <div className="bg-gradient-to-br from-primary/10 via-card to-card border border-primary/20 rounded-xl p-6 space-y-5" data-testid="section-market-price">
                <div className="flex items-center gap-3">
                  <div className="p-2 bg-primary/20 rounded-lg">
                    <IndianRupee className="h-6 w-6 text-primary" />
                  </div>
                  <div>
                    <h2 className="text-2xl font-serif font-bold">Estimated Market Price</h2>
                    <p className="text-xs text-muted-foreground">Based on artwork specifications provided</p>
                  </div>
                </div>

                <div className="text-center py-4">
                  <p className="text-4xl font-bold text-primary" data-testid="text-estimated-price">
                    {marketPrice.estimatedPriceINR}
                  </p>
                  <p className="text-sm text-muted-foreground mt-2">
                    Range: {marketPrice.priceRangeLowINR} &mdash; {marketPrice.priceRangeHighINR}
                  </p>
                </div>

                <div className="space-y-3">
                  <h4 className="font-medium text-sm text-primary">Pricing Factors</h4>
                  <div className="flex flex-wrap gap-2">
                    {marketPrice.pricingFactors.map((factor, i) => (
                      <Badge key={i} variant="secondary" className="whitespace-normal text-left h-auto">{factor}</Badge>
                    ))}
                  </div>
                </div>

                <div className="pt-3 border-t border-white/10">
                  <p className="text-sm text-muted-foreground leading-relaxed">{marketPrice.pricingNotes}</p>
                </div>

                <div className="flex items-start gap-2 p-3 rounded-md bg-yellow-500/10 border border-yellow-500/20">
                  <AlertTriangle className="h-4 w-4 text-yellow-500 mt-0.5 shrink-0" />
                  <p className="text-xs text-yellow-200/80">
                    Master artists are NOT considered for this estimation. This pricing is for contemporary and emerging artists only. Actual market prices may vary based on auction results, gallery markups, and current demand.
                  </p>
                </div>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}

function Metric({ label, value }: { label: string; value: number }) {
  return (
    <div className="space-y-1">
      <div className="flex justify-between text-xs">
        <span>{label}</span>
        <span>{value}/100</span>
      </div>
      <Progress value={value} className="h-1.5" />
    </div>
  );
}

function AnalysisSkeleton() {
  return (
    <div className="space-y-8 animate-pulse">
      <div className="flex justify-between">
        <Skeleton className="h-10 w-32" />
        <div className="flex gap-2">
          <Skeleton className="h-10 w-10" />
          <Skeleton className="h-10 w-10" />
        </div>
      </div>
      <div className="grid lg:grid-cols-12 gap-8">
        <div className="lg:col-span-4 space-y-6">
          <Skeleton className="h-[400px] w-full rounded-2xl" />
          <Skeleton className="h-32 w-full rounded-xl" />
          <Skeleton className="h-64 w-full rounded-xl" />
        </div>
        <div className="lg:col-span-8 space-y-6">
          <Skeleton className="h-16 w-3/4" />
          <Skeleton className="h-8 w-1/2" />
          <Skeleton className="h-24 w-full" />
          <div className="grid md:grid-cols-2 gap-4 pt-8">
            <Skeleton className="h-64 w-full rounded-xl" />
            <Skeleton className="h-64 w-full rounded-xl" />
          </div>
        </div>
      </div>
    </div>
  );
}
