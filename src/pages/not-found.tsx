import { Link } from "wouter";
import { AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export default function NotFound() {
  return (
    <div className="min-h-screen w-full flex items-center justify-center bg-background p-4">
      <Card className="w-full max-w-md border-white/10 bg-card/50 backdrop-blur">
        <CardContent className="pt-6">
          <div className="flex mb-4 gap-2">
            <AlertCircle className="h-8 w-8 text-destructive" />
            <h1 className="text-2xl font-bold font-serif">Page Not Found</h1>
          </div>

          <p className="mt-4 text-sm text-muted-foreground">
            This masterpiece seems to be missing from our gallery. Please check the URL or return home.
          </p>

          <div className="mt-8">
            <Link href="/">
              <Button className="w-full">
                Return to Gallery
              </Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
