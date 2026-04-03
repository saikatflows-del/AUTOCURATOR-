import { Link } from "wouter";
import { ArrowRight, Sparkles, ScanLine, Brush, Palette } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function Landing() {
  return (
    <div className="min-h-screen bg-background text-foreground flex flex-col">
      {/* Navigation */}
      <nav className="border-b border-white/10 bg-black/20 backdrop-blur-md sticky top-0 z-50">
        <div className="container mx-auto px-4 h-16 flex items-center justify-between">
          <div className="flex items-center gap-2">
            <img src="/logo.png" alt="AUTOCURATOR" className="h-10 w-auto" />
          </div>
          <div className="flex items-center gap-4">
            <a href="/api/login">
              <Button size="lg" className="h-12 px-8 text-lg gap-2">
                Start Analyzing <ArrowRight className="h-5 w-5" />
              </Button>
            </a>
          </div>
        </div>
      </nav>

      {/* Hero Section */}
      <section className="relative flex-1 flex flex-col justify-center py-20 overflow-hidden">
        {/* Abstract background blobs */}
        <div className="absolute top-0 right-0 w-[500px] h-[500px] bg-primary/20 rounded-full blur-[120px] -z-10 translate-x-1/3 -translate-y-1/3" />
        <div className="absolute bottom-0 left-0 w-[400px] h-[400px] bg-purple-500/10 rounded-full blur-[100px] -z-10 -translate-x-1/3 translate-y-1/3" />

        <div className="container mx-auto px-4 grid lg:grid-cols-2 gap-12 items-center">
          <div className="space-y-8 text-center lg:text-left">
            <h1 className="text-5xl md:text-7xl font-serif font-bold leading-tight">
              Discover the <span className="text-gradient">Story</span> Behind Every Brushstroke
            </h1>
            <p className="text-xl text-muted-foreground max-w-2xl mx-auto lg:mx-0 leading-relaxed">
              Upload any artwork and let our advanced AI identify the movement, analyze the technique, and compare it with the masters.
            </p>
            <div className="flex flex-col sm:flex-row gap-4 justify-center lg:justify-start">
              <a href="/api/login">
                <Button size="lg" className="h-12 px-8 text-lg gap-2">
                  Start Analyzing <ArrowRight className="h-5 w-5" />
                </Button>
              </a>
            </div>
          </div>

          <div className="relative mx-auto w-full max-w-lg lg:max-w-none">
            <div className="aspect-[4/5] rounded-2xl overflow-hidden glass-card p-2 rotate-3 hover:rotate-0 transition-transform duration-500">
              {/* Landing page hero art image */}
              <div className="w-full h-full rounded-xl overflow-hidden bg-muted relative group">
                <div className="w-full h-full bg-gradient-to-br from-primary/20 via-background to-purple-500/20 flex items-center justify-center">
                   <Palette className="h-24 w-24 text-primary/40 animate-pulse" />
                </div>
                <div className="absolute inset-0 bg-gradient-to-t from-black/80 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 flex flex-col justify-end p-6">
                  <p className="text-white font-serif text-2xl">Masterpiece Analysis</p>
                  <p className="text-white/80 text-sm">Identified with 98% confidence</p>
                </div>
              </div>
            </div>
          </div>
        </div>
      </section>

      {/* Features Grid */}
      <section className="py-24 bg-black/20">
        <div className="container mx-auto px-4">
          <div className="grid md:grid-cols-3 gap-8">
            <div className="p-8 rounded-2xl bg-card border border-white/5 hover:border-primary/20 transition-colors group">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-black transition-colors">
                <ScanLine className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Instant Identification</h3>
              <p className="text-muted-foreground">
                Identify art movements, periods, and potential artists in seconds with computer vision.
              </p>
            </div>
            <div className="p-8 rounded-2xl bg-card border border-white/5 hover:border-primary/20 transition-colors group">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-black transition-colors">
                <Brush className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Technique Analysis</h3>
              <p className="text-muted-foreground">
                Deep dive into brushwork, color palette, composition, and emotional resonance.
              </p>
            </div>
            <div className="p-8 rounded-2xl bg-card border border-white/5 hover:border-primary/20 transition-colors group">
              <div className="h-12 w-12 rounded-lg bg-primary/10 flex items-center justify-center mb-6 group-hover:bg-primary group-hover:text-black transition-colors">
                <Sparkles className="h-6 w-6" />
              </div>
              <h3 className="text-xl font-bold mb-3">Market Insights</h3>
              <p className="text-muted-foreground">
                Get buyer persona analysis, ideal settings for display, and investment potential.
              </p>
            </div>
          </div>
        </div>
      </section>

      <footer className="border-t border-white/10 py-6 md:py-8">
        <div className="container flex flex-col items-center justify-between gap-4 md:h-16 md:flex-row">
          <p className="text-xs text-muted-foreground text-center md:text-left">
            &copy; 2025 AUTOCURATOR. Powered by AI.
          </p>
        </div>
      </footer>
    </div>
  );
}
