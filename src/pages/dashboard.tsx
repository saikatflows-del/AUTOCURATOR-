import { Link } from "wouter";
import { format } from "date-fns";
import { Plus, ArrowRight, Clock, Trash2 } from "lucide-react";
import { useAnalyses, useDeleteAnalysis } from "@/hooks/use-analysis";
import { useAuth } from "@/hooks/use-auth";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { ArtAnalysis } from "@shared/schema";

export default function Dashboard() {
  const { user } = useAuth();
  const { data: analyses, isLoading } = useAnalyses();
  const deleteMutation = useDeleteAnalysis();

  if (isLoading) {
    return (
      <div className="container mx-auto px-4">
        <div className="space-y-6">
          <Skeleton className="h-12 w-48" />
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {[1, 2, 3].map((i) => (
              <Skeleton key={i} className="h-80 w-full rounded-xl" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-8">
      <div className="flex flex-col md:flex-row md:items-center justify-between gap-4">
        <div>
          <h1 className="text-3xl font-serif font-bold text-foreground">My Collection</h1>
          <p className="text-muted-foreground mt-2">
            Welcome back, {user?.firstName}. You have {analyses?.length || 0} analyses saved.
          </p>
        </div>
        <Link href="/analyze">
          <Button size="lg" className="shadow-lg shadow-primary/20">
            <Plus className="mr-2 h-5 w-5" /> Analyze New Artwork
          </Button>
        </Link>
      </div>

      {analyses && analyses.length > 0 ? (
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {analyses.map((analysis) => {
            const result = analysis.result as unknown as ArtAnalysis;
            return (
              <div 
                key={analysis.id} 
                className="group relative bg-card rounded-xl border border-border overflow-hidden hover:border-primary/50 transition-all duration-300 hover:shadow-2xl hover:shadow-black/50"
              >
                {/* Card Image */}
                <div className="aspect-[4/3] overflow-hidden relative">
                  <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-transparent opacity-60 z-10" />
                  <img 
                    src={analysis.imageBase64} 
                    alt="Artwork" 
                    className="w-full h-full object-cover transition-transform duration-700 group-hover:scale-105"
                  />
                  <div className="absolute top-3 right-3 z-20">
                    <span className="px-2 py-1 bg-black/50 backdrop-blur text-xs font-medium text-white rounded-md border border-white/10">
                      {Math.round(result.confidence)}% Confidence
                    </span>
                  </div>
                </div>

                {/* Card Content */}
                <div className="p-5 space-y-4">
                  <div>
                    <h3 className="text-xl font-serif font-bold text-foreground line-clamp-1">
                      {result.artMovement}
                    </h3>
                    <p className="text-sm text-muted-foreground mt-1 line-clamp-1">
                      {result.movementPeriod}
                    </p>
                  </div>

                  <div className="flex flex-wrap gap-2">
                    {result.visualElements.colorPalette.slice(0, 3).map((color, i) => (
                      <span key={i} className="text-xs px-2 py-1 rounded bg-secondary text-secondary-foreground border border-white/5">
                        {color}
                      </span>
                    ))}
                  </div>

                  <div className="pt-4 border-t border-border flex items-center justify-between">
                    <div className="flex items-center text-xs text-muted-foreground">
                      <Clock className="mr-1 h-3 w-3" />
                      {format(new Date(analysis.createdAt || new Date()), "MMM d, yyyy")}
                    </div>
                    
                    <div className="flex items-center gap-2">
                      <AlertDialog>
                        <AlertDialogTrigger asChild>
                          <Button variant="ghost" size="icon" className="h-8 w-8 text-muted-foreground hover:text-destructive">
                            <Trash2 className="h-4 w-4" />
                          </Button>
                        </AlertDialogTrigger>
                        <AlertDialogContent>
                          <AlertDialogHeader>
                            <AlertDialogTitle>Delete Analysis</AlertDialogTitle>
                            <AlertDialogDescription>
                              Are you sure you want to delete this analysis? This action cannot be undone.
                            </AlertDialogDescription>
                          </AlertDialogHeader>
                          <AlertDialogFooter>
                            <AlertDialogCancel>Cancel</AlertDialogCancel>
                            <AlertDialogAction 
                              onClick={() => deleteMutation.mutate(analysis.id)}
                              className="bg-destructive hover:bg-destructive/90"
                            >
                              Delete
                            </AlertDialogAction>
                          </AlertDialogFooter>
                        </AlertDialogContent>
                      </AlertDialog>

                      <Link href={`/analyses/${analysis.id}`}>
                        <Button size="sm" variant="secondary" className="group/btn">
                          View
                          <ArrowRight className="ml-1 h-3 w-3 transition-transform group-hover/btn:translate-x-1" />
                        </Button>
                      </Link>
                    </div>
                  </div>
                </div>
              </div>
            );
          })}
        </div>
      ) : (
        <div className="flex flex-col items-center justify-center py-20 bg-card rounded-2xl border border-dashed border-border">
          <div className="h-16 w-16 rounded-full bg-secondary flex items-center justify-center mb-4">
            <Plus className="h-8 w-8 text-muted-foreground" />
          </div>
          <h3 className="text-xl font-medium text-foreground">No analyses yet</h3>
          <p className="text-muted-foreground mt-2 mb-6 max-w-sm text-center">
            Upload your first artwork to identify its movement and get detailed insights.
          </p>
          <Link href="/analyze">
            <Button>Start Analysis</Button>
          </Link>
        </div>
      )}
    </div>
  );
}
