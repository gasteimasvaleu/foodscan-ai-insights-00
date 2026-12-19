import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Button } from '@/components/ui/button';
import { Phone, ExternalLink, Siren } from 'lucide-react';

interface ResourcesSectionProps {
  content: {
    title: string;
    intro: string;
    emergency: { title: string; items: Array<{ name: string; contact: string; description: string; type: string }> };
    online: { title: string; items: Array<{ name: string; url: string; description: string }> };
    apps: { title: string; items: Array<{ name: string; description: string }> };
    books: { title: string; items: Array<{ title: string; author: string; description: string }> };
    forPartners: { title: string; content: string };
  };
}

export function ResourcesSection({ content }: ResourcesSectionProps) {
  return (
    <div className="space-y-4">
      <Card className="border-none glass-panel">
        <CardContent className="pt-4">
          <p className="text-sm text-foreground/85 leading-relaxed">{content.intro}</p>
        </CardContent>
      </Card>

      <Card className="border-2 border-red-400/25 bg-red-500/15">
        <CardHeader>
          <CardTitle className="flex items-center gap-2 text-base text-red-300 font-semibold"><Siren className="size-5 shrink-0" />{content.emergency.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-2">
            {content.emergency.items.map((it, i) => (
              <div key={i} className="flex items-center justify-between gap-3 p-3 rounded-2xl bg-card border border-red-400/25">
                <div className="min-w-0">
                  <h4 className="text-sm font-medium truncate">{it.name}</h4>
                  <p className="text-xs text-muted-foreground">{it.description}</p>
                </div>
                {it.type === 'phone' && (
                  <Button size="sm" asChild className="bg-red-600 hover:bg-red-700 shrink-0 rounded-xl">
                    <a href={`tel:${it.contact}`}><Phone className="h-4 w-4 mr-1" />{it.contact}</a>
                  </Button>
                )}
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="relative overflow-hidden bg-white/[0.07] backdrop-blur-sm border border-[#FD46A1]/30 rounded-2xl shadow-[0_4px_20px_-4px_rgba(253,70,161,0.25)] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-gradient-to-b before:from-[#FD46A1] before:to-[#FF7AC0]">
        <CardHeader className="pl-5">
          <CardTitle className="text-base font-semibold">{content.online.title}</CardTitle>
        </CardHeader>
        <CardContent className="pl-5">
          <div className="grid sm:grid-cols-2 gap-3">
            {content.online.items.map((it, i) => (
              <a key={i} href={it.url} target="_blank" rel="noopener noreferrer"
                className="p-3 rounded-2xl border bg-card hover:border-[#FD46A1] transition-all">
                <div className="flex items-start justify-between gap-2">
                  <div>
                    <h4 className="text-sm font-medium">{it.name}</h4>
                    <p className="text-xs text-muted-foreground mt-1">{it.description}</p>
                  </div>
                  <ExternalLink className="h-4 w-4 text-[#FD46A1] shrink-0" />
                </div>
              </a>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="relative overflow-hidden bg-white/[0.07] backdrop-blur-sm border border-[#FD46A1]/30 rounded-2xl shadow-[0_4px_20px_-4px_rgba(253,70,161,0.25)] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-gradient-to-b before:from-[#FD46A1] before:to-[#FF7AC0]">
        <CardHeader className="pl-5">
          <CardTitle className="text-base font-semibold">{content.apps.title}</CardTitle>
        </CardHeader>
        <CardContent className="pl-5">
          <div className="grid sm:grid-cols-3 gap-3">
            {content.apps.items.map((a, i) => (
              <div key={i} className="p-3 rounded-2xl bg-card border text-center">
                <h4 className="text-sm font-medium">{a.name}</h4>
                <p className="text-xs text-muted-foreground mt-1">{a.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="relative overflow-hidden bg-white/[0.07] backdrop-blur-sm border border-[#FD46A1]/30 rounded-2xl shadow-[0_4px_20px_-4px_rgba(253,70,161,0.25)] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-gradient-to-b before:from-[#FD46A1] before:to-[#FF7AC0]">
        <CardHeader className="pl-5">
          <CardTitle className="text-base font-semibold">{content.books.title}</CardTitle>
        </CardHeader>
        <CardContent className="pl-5">
          <div className="grid sm:grid-cols-2 gap-3">
            {content.books.items.map((b, i) => (
              <div key={i} className="p-3 rounded-2xl border bg-card">
                <h4 className="text-sm font-medium">{b.title}</h4>
                <Badge variant="secondary" className="mt-1 bg-primary/15 text-[#FD46A1]">{b.author}</Badge>
                <p className="text-xs text-muted-foreground mt-2">{b.description}</p>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <Card className="border-2 border-pink-400/25 glass-panel">
        <CardHeader>
          <CardTitle className="text-base text-[#FD46A1] font-semibold">{content.forPartners.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-foreground/85 leading-relaxed">{content.forPartners.content}</p>
        </CardContent>
      </Card>
    </div>
  );
}
