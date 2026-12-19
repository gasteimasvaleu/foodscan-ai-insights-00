import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Heart, AlertTriangle, CheckCircle, XCircle, AlertCircle, Brain, Shield, Users } from 'lucide-react';
import { Accordion, AccordionContent, AccordionItem, AccordionTrigger } from '@/components/ui/accordion';

interface SpectrumCondition {
  id: string;
  name: string;
  icon: string;
  color: string;
  prevalence: string;
  description: string;
  symptoms: string[];
  important: string;
}

interface OverviewSectionProps {
  content: {
    title: string;
    intro: string;
    whatIs: { title: string; content: string };
    babyBlues: {
      title: string;
      blues: { title: string; items: string[] };
      dpp: { title: string; items: string[] };
    };
    riskFactors: { title: string; items: string[] };
    myths: { title: string; items: Array<{ myth: string; truth: string }> };
    message: { title: string; content: string };
    spectrum?: { title: string; intro: string; conditions: SpectrumCondition[] };
  };
}

const iconMap: Record<string, React.ElementType> = {
  AlertCircle, Brain, Shield, AlertTriangle, Users, Heart,
};

export function OverviewSection({ content }: OverviewSectionProps) {
  return (
    <div className="space-y-4">
      <Card className="border-none glass-panel">
        <CardContent className="pt-4">
          <p className="text-sm text-foreground/85 leading-relaxed">{content.intro}</p>
        </CardContent>
      </Card>

      <Card className="relative overflow-hidden bg-white/[0.07] backdrop-blur-sm border border-[#FD46A1]/30 rounded-2xl shadow-[0_4px_20px_-4px_rgba(253,70,161,0.25)] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-gradient-to-b before:from-[#FD46A1] before:to-[#FF7AC0]">
        <CardHeader className="pl-5">
          <CardTitle className="text-base font-semibold">{content.whatIs.title}</CardTitle>
        </CardHeader>
        <CardContent className="pl-5">
          <p className="text-sm text-foreground/85 leading-relaxed">{content.whatIs.content}</p>
        </CardContent>
      </Card>

      <Card className="relative overflow-hidden bg-white/[0.07] backdrop-blur-sm border border-[#FD46A1]/30 rounded-2xl shadow-[0_4px_20px_-4px_rgba(253,70,161,0.25)] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-gradient-to-b before:from-[#FD46A1] before:to-[#FF7AC0]">
        <CardHeader className="pl-5">
          <CardTitle className="text-base font-semibold">{content.babyBlues.title}</CardTitle>
        </CardHeader>
        <CardContent className="pl-5">
          <div className="grid sm:grid-cols-2 gap-3">
            <div className="p-4 rounded-2xl bg-blue-500/15 border border-blue-400/25">
              <h4 className="text-sm text-blue-300 mb-2 flex items-center gap-2">
                <CheckCircle className="h-4 w-4" />
                {content.babyBlues.blues.title}
              </h4>
              <ul className="space-y-1.5">
                {content.babyBlues.blues.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-blue-300">
                    <span>•</span>{item}
                  </li>
                ))}
              </ul>
            </div>
            <div className="p-4 rounded-2xl bg-primary/15 border border-pink-400/25">
              <h4 className="text-sm text-[#FD46A1] mb-2 flex items-center gap-2">
                <AlertTriangle className="h-4 w-4" />
                {content.babyBlues.dpp.title}
              </h4>
              <ul className="space-y-1.5">
                {content.babyBlues.dpp.items.map((item, i) => (
                  <li key={i} className="flex items-start gap-2 text-xs text-foreground/85">
                    <span>•</span>{item}
                  </li>
                ))}
              </ul>
            </div>
          </div>
        </CardContent>
      </Card>

      <Card className="relative overflow-hidden bg-white/[0.07] backdrop-blur-sm border border-[#FD46A1]/30 rounded-2xl shadow-[0_4px_20px_-4px_rgba(253,70,161,0.25)] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-gradient-to-b before:from-[#FD46A1] before:to-[#FF7AC0]">
        <CardHeader className="pl-5">
          <CardTitle className="text-base font-semibold">{content.riskFactors.title}</CardTitle>
        </CardHeader>
        <CardContent className="pl-5">
          <div className="flex flex-wrap gap-2">
            {content.riskFactors.items.map((f, i) => (
              <Badge key={i} variant="outline" className="py-1 px-3 text-xs">{f}</Badge>
            ))}
          </div>
        </CardContent>
      </Card>

      {content.spectrum && (
        <Card className="relative overflow-hidden bg-white/[0.07] backdrop-blur-sm border border-[#FD46A1]/30 rounded-2xl shadow-[0_4px_20px_-4px_rgba(253,70,161,0.25)] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-gradient-to-b before:from-[#FD46A1] before:to-[#FF7AC0]">
          <CardHeader className="pl-5">
            <CardTitle className="text-base font-semibold">{content.spectrum.title}</CardTitle>
          </CardHeader>
          <CardContent className="pl-5">
            <p className="text-sm text-foreground/85 mb-3">{content.spectrum.intro}</p>
            <Accordion type="single" collapsible>
              {content.spectrum.conditions.map((c) => {
                const Icon = iconMap[c.icon] || AlertCircle;
                return (
                  <AccordionItem key={c.id} value={c.id}>
                    <AccordionTrigger className="hover:no-underline">
                      <div className="flex items-center gap-3 text-left">
                        <div className="p-2 rounded-lg bg-primary/15">
                          <Icon className="h-4 w-4 text-[#FD46A1]" />
                        </div>
                        <div>
                          <span className="text-sm font-medium">{c.name}</span>
                          <Badge className="ml-2 bg-primary/15 text-[#FD46A1] text-xs">{c.prevalence}</Badge>
                        </div>
                      </div>
                    </AccordionTrigger>
                    <AccordionContent>
                      <div className="p-3 rounded-xl bg-pink-500/15 border border-pink-400/25 space-y-3">
                        <p className="text-sm text-foreground/85">{c.description}</p>
                        <div>
                          <h5 className="text-sm text-[#FD46A1] mb-1">Sintomas:</h5>
                          <ul className="space-y-1">
                            {c.symptoms.map((s, i) => (
                              <li key={i} className="flex items-start gap-2 text-xs text-foreground/85">
                                <span className="text-[#FD46A1]">•</span>{s}
                              </li>
                            ))}
                          </ul>
                        </div>
                        <div className={`flex gap-2 p-2 rounded-md border text-xs ${c.color === 'red' ? 'bg-red-500/15 border-red-400/25 text-red-300' : 'bg-amber-500/15 border-amber-400/25 text-amber-300'}`}>
                          <AlertTriangle className="size-4 shrink-0" />
                          <span>{c.important}</span>
                        </div>
                      </div>
                    </AccordionContent>
                  </AccordionItem>
                );
              })}
            </Accordion>
          </CardContent>
        </Card>
      )}

      <Card className="relative overflow-hidden bg-white/[0.07] backdrop-blur-sm border border-[#FD46A1]/30 rounded-2xl shadow-[0_4px_20px_-4px_rgba(253,70,161,0.25)] before:absolute before:left-0 before:top-0 before:bottom-0 before:w-1 before:bg-gradient-to-b before:from-[#FD46A1] before:to-[#FF7AC0]">
        <CardHeader className="pl-5">
          <CardTitle className="text-base font-semibold">{content.myths.title}</CardTitle>
        </CardHeader>
        <CardContent className="pl-5">
          <Accordion type="single" collapsible>
            {content.myths.items.map((item, i) => (
              <AccordionItem key={i} value={`m-${i}`}>
                <AccordionTrigger className="text-left">
                  <span className="flex items-center gap-2 text-sm">
                    <XCircle className="h-4 w-4 text-red-400 shrink-0" />
                    {item.myth}
                  </span>
                </AccordionTrigger>
                <AccordionContent>
                  <div className="flex items-start gap-2 p-3 bg-volt/15 rounded-lg">
                    <CheckCircle className="h-4 w-4 text-volt mt-0.5 shrink-0" />
                    <p className="text-sm text-volt">{item.truth}</p>
                  </div>
                </AccordionContent>
              </AccordionItem>
            ))}
          </Accordion>
        </CardContent>
      </Card>

      <Card className="border-2 border-pink-400/25 glass-panel">
        <CardHeader>
          <CardTitle className="text-base text-[#FD46A1] font-semibold">{content.message.title}</CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm text-foreground/85 italic leading-relaxed">"{content.message.content}"</p>
        </CardContent>
      </Card>
    </div>
  );
}
