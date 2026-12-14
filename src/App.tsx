import React, { useState, useRef } from 'react';
import { motion, AnimatePresence } from 'motion/react';
import { Upload, Wand2, RefreshCcw, Download, Image as ImageIcon, AlertCircle } from 'lucide-react';
import { editImage } from './services/geminiService';

export default function App() {
  const [originalImage, setOriginalImage] = useState<string | null>(null);
  const [editedImage, setEditedImage] = useState<string | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const fileInputRef = useRef<HTMLInputElement>(null);

  const handleImageUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (event) => {
        setOriginalImage(event.target?.result as string);
        setEditedImage(null);
        setError(null);
      };
      reader.readAsDataURL(file);
    }
  };

  const handleApplyEdit = async () => {
    if (!originalImage) return;

    setIsProcessing(true);
    setError(null);

    try {
      const base64Data = originalImage.split(',')[1];
      const mimeType = originalImage.split(';')[0].split(':')[1];
      
      const result = await editImage(
        base64Data,
        mimeType,
        "Strictly maintain the exact position, size, and shape of the stool. The background and floor must be a seamless, minimalist gray studio environment, similar to a professional cyclorama wall. The lighting should be soft and diffused, coming from the top-front, creating a gentle shadow beneath the stool. Completely remove any black cloth or distracting elements. The final image should have a clean, high-end, and uniform gray aesthetic."
      );

      if (result) {
        setEditedImage(result);
      } else {
        setError("Failed to generate edited image. Please try again.");
      }
    } catch (err) {
      setError(
        err instanceof Error
          ? err.message
          : "An error occurred while processing the image. Please try again."
      );
      console.error(err);
    } finally {
      setIsProcessing(false);
    }
  };

  const handleReset = () => {
    setOriginalImage(null);
    setEditedImage(null);
    setError(null);
  };

  const downloadImage = () => {
    if (!editedImage) return;
    const link = document.createElement('a');
    link.href = editedImage;
    link.download = 'edited-stool.png';
    link.click();
  };

  return (
    <div className="min-h-screen bg-[#0a0a0a] text-zinc-100 font-sans selection:bg-emerald-500/30">
      {/* Background Atmosphere */}
      <div className="fixed inset-0 overflow-hidden pointer-events-none">
        <div className="absolute top-[-10%] left-[-10%] w-[40%] h-[40%] bg-emerald-900/10 rounded-full blur-[120px]" />
        <div className="absolute bottom-[-10%] right-[-10%] w-[40%] h-[40%] bg-zinc-900/20 rounded-full blur-[120px]" />
      </div>

      <main className="relative z-10 max-w-6xl mx-auto px-6 py-12">
        <header className="mb-12 text-center">
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            className="inline-flex items-center gap-2 px-3 py-1 rounded-full border border-emerald-500/20 bg-emerald-500/5 text-emerald-400 text-xs font-medium mb-4"
          >
            <Wand2 size={14} />
            AI-Powered Image Enhancement
          </motion.div>
          <motion.h1
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.1 }}
            className="text-4xl md:text-6xl font-bold tracking-tight mb-4"
          >
            Stool Background <span className="text-emerald-500">Editor</span>
          </motion.h1>
          <motion.p
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="text-zinc-400 max-w-xl mx-auto text-lg"
          >
            Transform your product photos. Instantly darken backgrounds and remove unsightly backdrops with professional AI.
          </motion.p>
        </header>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 items-start">
          {/* Upload / Original Section */}
          <section className="space-y-4">
            <div className="flex items-center justify-between mb-2">
              <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500">Original Image</h2>
              {originalImage && (
                <button
                  onClick={handleReset}
                  className="text-xs text-zinc-400 hover:text-white transition-colors flex items-center gap-1"
                >
                  <RefreshCcw size={12} /> Reset
                </button>
              )}
            </div>
            
            <div 
              className={`relative aspect-[4/3] rounded-2xl border-2 border-dashed transition-all duration-300 overflow-hidden group
                ${originalImage ? 'border-zinc-800' : 'border-zinc-800 hover:border-emerald-500/50 bg-zinc-900/50'}`}
            >
              {!originalImage ? (
                <div 
                  onClick={() => fileInputRef.current?.click()}
                  className="absolute inset-0 flex flex-col items-center justify-center cursor-pointer p-8 text-center"
                >
                  <div className="w-16 h-16 rounded-full bg-zinc-800 flex items-center justify-center mb-4 group-hover:scale-110 transition-transform duration-300">
                    <Upload className="text-zinc-400 group-hover:text-emerald-400" />
                  </div>
                  <p className="text-lg font-medium mb-1">Click to upload or drag and drop</p>
                  <p className="text-sm text-zinc-500">PNG, JPG or WEBP (max. 5MB)</p>
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleImageUpload}
                    accept="image/*"
                    className="hidden"
                  />
                </div>
              ) : (
                <img 
                  src={originalImage} 
                  alt="Original" 
                  className="w-full h-full object-contain bg-zinc-950"
                  referrerPolicy="no-referrer"
                />
              )}
            </div>

            {originalImage && !editedImage && (
              <motion.button
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                onClick={handleApplyEdit}
                disabled={isProcessing}
                className="w-full py-4 rounded-xl bg-emerald-600 hover:bg-emerald-500 disabled:bg-zinc-800 disabled:text-zinc-500 font-semibold flex items-center justify-center gap-2 transition-all shadow-lg shadow-emerald-900/20"
              >
                {isProcessing ? (
                  <>
                    <RefreshCcw className="animate-spin" size={20} />
                    Processing with AI...
                  </>
                ) : (
                  <>
                    <Wand2 size={20} />
                    Darken Background & Remove Cloth
                  </>
                )}
              </motion.button>
            )}
          </section>

          {/* Result Section */}
          <section className="space-y-4">
            <h2 className="text-sm font-semibold uppercase tracking-wider text-zinc-500 mb-2">Result</h2>
            <div className="relative aspect-[4/3] rounded-2xl border border-zinc-800 bg-zinc-900/50 overflow-hidden flex items-center justify-center">
              <AnimatePresence mode="wait">
                {isProcessing ? (
                  <motion.div
                    key="loading"
                    initial={{ opacity: 0 }}
                    animate={{ opacity: 1 }}
                    exit={{ opacity: 0 }}
                    className="flex flex-col items-center gap-4"
                  >
                    <div className="relative">
                      <div className="w-12 h-12 rounded-full border-2 border-emerald-500/20 border-t-emerald-500 animate-spin" />
                      <div className="absolute inset-0 flex items-center justify-center">
                        <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      </div>
                    </div>
                    <p className="text-zinc-400 animate-pulse">Reimagining background...</p>
                  </motion.div>
                ) : editedImage ? (
                  <motion.div
                    key="result"
                    initial={{ opacity: 0, scale: 1.05 }}
                    animate={{ opacity: 1, scale: 1 }}
                    className="w-full h-full"
                  >
                    <img 
                      src={editedImage} 
                      alt="Edited" 
                      className="w-full h-full object-contain bg-zinc-950"
                      referrerPolicy="no-referrer"
                    />
                    <div className="absolute bottom-4 right-4 flex gap-2">
                      <button
                        onClick={downloadImage}
                        className="p-3 rounded-full bg-zinc-900/80 backdrop-blur-md border border-zinc-700 hover:bg-zinc-800 text-white transition-all shadow-xl"
                        title="Download Result"
                      >
                        <Download size={20} />
                      </button>
                    </div>
                  </motion.div>
                ) : (
                  <div key="placeholder" className="flex flex-col items-center text-zinc-600">
                    <ImageIcon size={48} strokeWidth={1} className="mb-2 opacity-20" />
                    <p className="text-sm">Edited image will appear here</p>
                  </div>
                )}
              </AnimatePresence>
            </div>

            {error && (
              <motion.div
                initial={{ opacity: 0, y: 10 }}
                animate={{ opacity: 1, y: 0 }}
                className="p-4 rounded-xl bg-red-500/10 border border-red-500/20 text-red-400 flex items-start gap-3"
              >
                <AlertCircle className="shrink-0 mt-0.5" size={18} />
                <p className="text-sm">{error}</p>
              </motion.div>
            )}
          </section>
        </div>

        {/* Tips Section */}
        <footer className="mt-16 pt-8 border-t border-zinc-900 grid grid-cols-1 md:grid-cols-3 gap-8">
          <div className="space-y-2">
            <h3 className="text-zinc-100 font-medium">Professional Results</h3>
            <p className="text-sm text-zinc-500">Our AI understands lighting and shadows to ensure your product looks natural in its new dark environment.</p>
          </div>
          <div className="space-y-2">
            <h3 className="text-zinc-100 font-medium">Cloth Removal</h3>
            <p className="text-sm text-zinc-500">Specifically trained to identify and replace studio backdrops like black cloths with clean, infinite backgrounds.</p>
          </div>
          <div className="space-y-2">
            <h3 className="text-zinc-100 font-medium">High Resolution</h3>
            <p className="text-sm text-zinc-500">Maintains the quality of your original upload while enhancing the overall aesthetic of the shot.</p>
          </div>
        </footer>
      </main>
    </div>
  );
}
