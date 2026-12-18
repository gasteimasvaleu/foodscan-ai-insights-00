import React, { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { Textarea } from '@/components/ui/textarea';
import { Camera, Upload, X, RotateCcw, Brain, BarChart3, PenLine } from 'lucide-react';
import { BarcodeScanner } from './BarcodeScanner';

interface ImageUploadProps { onImageSelect: (file: File) => void; onBarcodeAnalysis?: (barcode: string) => void; onManualInput?: (description: string) => void; isAnalyzing?: boolean; }

export const ImageUpload = ({ onImageSelect, onBarcodeAnalysis, onManualInput, isAnalyzing = false }: ImageUploadProps) => {
  const [selectedImage, setSelectedImage] = useState<string | null>(null);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [manualDescription, setManualDescription] = useState('');
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file?.type.startsWith('image/')) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = e => setSelectedImage(e.target?.result as string);
      reader.readAsDataURL(file);
    }
  };
  const handleRemoveImage = () => { setSelectedImage(null); setSelectedFile(null); if (fileInputRef.current) fileInputRef.current.value = ''; };
  const handleAnalyze = () => {
    if (!selectedFile) return;
    onImageSelect(selectedFile);
    setTimeout(() => {
      const resultsSection = document.querySelector('[data-results-section]') || document.querySelector('[data-description-section]');
      if (resultsSection) resultsSection.scrollIntoView({ behavior: 'smooth', block: 'start', inline: 'nearest' });
      else window.scrollTo({ top: window.scrollY + 400, behavior: 'smooth' });
    }, 300);
  };

  return (
    <div className="mx-auto w-full max-w-2xl rounded-3xl border border-border/60 bg-card p-3.5 shadow-bento">
      <input type="file" accept="image/*" onChange={handleFileSelect} ref={fileInputRef} className="hidden" />
      <Tabs defaultValue="fresh" className="w-full">
        <TabsList className="grid h-10 w-full grid-cols-3 rounded-full bg-muted p-1">
          <TabsTrigger value="fresh" className="gap-1.5 rounded-full text-xs"><Brain className="h-3.5 w-3.5" />Foto</TabsTrigger>
          <TabsTrigger value="barcode" className="gap-1.5 rounded-full text-xs"><BarChart3 className="h-3.5 w-3.5" />Código</TabsTrigger>
          <TabsTrigger value="manual" className="gap-1.5 rounded-full text-xs"><PenLine className="h-3.5 w-3.5" />Manual</TabsTrigger>
        </TabsList>

        <TabsContent value="fresh" className="mt-3">
          {!selectedImage ? (
            <button type="button" onClick={() => fileInputRef.current?.click()} className="flex min-h-56 w-full flex-col items-center justify-center rounded-2xl border-2 border-dashed border-border px-5 py-8 text-center transition-colors hover:border-primary/50">
              <span className="flex h-12 w-12 items-center justify-center rounded-2xl bg-primary/10 text-primary"><Camera className="h-6 w-6" /></span>
              <span className="mt-3 text-base font-medium text-foreground">Adicionar foto do alimento</span>
              <span className="mt-1 max-w-xs text-xs leading-5 text-muted-foreground">Tire uma foto ou selecione uma imagem da galeria para analisar com IA.</span>
              <span className="mt-4 inline-flex h-10 items-center gap-2 rounded-full bg-secondary px-4 text-xs font-medium text-secondary-foreground"><Upload className="h-4 w-4" />Selecionar imagem</span>
            </button>
          ) : (
            <div className="overflow-hidden rounded-2xl border border-border/60">
              <div className="relative"><img src={selectedImage} alt="Alimento selecionado" className="h-52 w-full object-cover" /><Button variant="destructive" size="icon" aria-label="Remover imagem" className="absolute right-2 top-2 h-10 w-10 rounded-full" onClick={handleRemoveImage}><X className="h-4 w-4" /></Button></div>
              <div className="p-3.5"><h2 className="text-center text-sm font-medium">Imagem pronta para análise</h2><p className="mt-1 text-center text-xs text-muted-foreground">Confira a foto antes de analisar os nutrientes.</p><div className="mt-3 flex gap-2"><Button variant="outline" className="h-10 flex-1 rounded-full text-xs" onClick={handleRemoveImage}><RotateCcw className="h-4 w-4" />Trocar</Button><Button className="h-10 flex-1 rounded-full text-xs" onClick={handleAnalyze} disabled={isAnalyzing}>{isAnalyzing ? 'Analisando...' : 'Analisar nutrição'}</Button></div></div>
            </div>
          )}
        </TabsContent>

        <TabsContent value="barcode" className="mt-3"><BarcodeScanner onBarcodeAnalysis={onBarcodeAnalysis || (() => {})} isAnalyzing={isAnalyzing} /></TabsContent>
        <TabsContent value="manual" className="mt-3">
          <div className="rounded-2xl border border-border/60 p-3.5"><div className="text-center"><span className="mx-auto flex h-11 w-11 items-center justify-center rounded-xl bg-primary/10 text-primary"><PenLine className="h-5 w-5" /></span><h2 className="mt-2.5 text-base font-medium">Descrever alimento</h2><p className="mt-1 text-xs leading-5 text-muted-foreground">Conte o que você comeu, incluindo quantidades quando souber.</p></div><Textarea value={manualDescription} onChange={e => setManualDescription(e.target.value)} placeholder="Ex: 1 prato de arroz com feijão, 1 bife grelhado de 150g e salada..." className="mb-3 mt-3 min-h-32 rounded-2xl text-base" /><Button onClick={() => { if (manualDescription.trim() && onManualInput) { onManualInput(manualDescription.trim()); setManualDescription(''); } }} disabled={!manualDescription.trim() || isAnalyzing} className="h-10 w-full rounded-full text-xs">{isAnalyzing ? 'Analisando...' : 'Analisar nutrição'}</Button></div>
        </TabsContent>
      </Tabs>
    </div>
  );
};
