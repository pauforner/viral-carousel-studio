'use client';

const OVERLAY_LANGUAGES = [
  { value: 'es', label: 'Español' },
  { value: 'en', label: 'English' },
] as const;

const IMAGE_STYLES = [
  { value: 'none', label: 'Sin definir' },
  { value: 'selfie', label: 'Selfie' },
  { value: 'mirror_selfie', label: 'Selfie en espejo' },
  { value: 'casual', label: 'Foto casual' },
  { value: 'action', label: 'Action shot' },
  { value: 'closeup', label: 'Primer plano' },
  { value: 'medium', label: 'Plano medio' },
  { value: 'full_body', label: 'Cuerpo entero' },
] as const;

interface PromptInputProps {
  generalPrompt: string;
  numberOfImages: number;
  imageStyle: string;
  overlayLanguage: string;
  onPromptChange: (prompt: string) => void;
  onNumberChange: (n: number) => void;
  onStyleChange: (style: string) => void;
  onLanguageChange: (lang: string) => void;
  isLoading: boolean;
  onGenerate: () => void;
}

export default function PromptInput({
  generalPrompt,
  numberOfImages,
  imageStyle,
  overlayLanguage,
  onPromptChange,
  onNumberChange,
  onStyleChange,
  onLanguageChange,
  isLoading,
  onGenerate,
}: PromptInputProps) {
  return (
    <div className="space-y-6">
      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Describe tu carrusel
        </label>
        <textarea
          value={generalPrompt}
          onChange={(e) => onPromptChange(e.target.value)}
          placeholder={`Ej: Transformación de un joven de poco atlético a musculado.\nLas dos primeras fotos deben mostrar el antes y el después, estilo selfie delante de un espejo. Las dos siguientes deben mostrar el interior de su nevera con un primer plano de un alimento que haya comido para mejorar su forma física.`}
          rows={5}
          className="w-full rounded-lg border border-gray-300 px-4 py-3 text-gray-900 placeholder-gray-400 focus:border-blue-500 focus:ring-1 focus:ring-blue-500 resize-y"
        />
        <p className="text-xs text-gray-400 mt-1">{generalPrompt.length} caracteres</p>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Estilo de imagen del personaje
        </label>
        <div className="flex flex-wrap gap-2">
          {IMAGE_STYLES.map((style) => (
            <button
              key={style.value}
              type="button"
              onClick={() => onStyleChange(style.value)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                imageStyle === style.value
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400 hover:text-blue-600'
              }`}
            >
              {style.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Idioma de los textos overlay
        </label>
        <div className="flex flex-wrap gap-2">
          {OVERLAY_LANGUAGES.map((lang) => (
            <button
              key={lang.value}
              type="button"
              onClick={() => onLanguageChange(lang.value)}
              className={`px-3 py-1.5 rounded-full text-sm font-medium border transition-colors ${
                overlayLanguage === lang.value
                  ? 'bg-blue-600 text-white border-blue-600'
                  : 'bg-white text-gray-700 border-gray-300 hover:border-blue-400 hover:text-blue-600'
              }`}
            >
              {lang.label}
            </button>
          ))}
        </div>
      </div>

      <div>
        <label className="block text-sm font-medium text-gray-700 mb-2">
          Número de imágenes
        </label>
        <div className="flex items-center gap-3">
          <input
            type="range"
            min={1}
            max={7}
            value={numberOfImages}
            onChange={(e) => onNumberChange(Number(e.target.value))}
            className="flex-1"
          />
          <span className="text-lg font-bold text-blue-600 w-8 text-center">{numberOfImages}</span>
        </div>
      </div>

      <button
        onClick={onGenerate}
        disabled={!generalPrompt.trim() || isLoading}
        className="w-full py-3 px-4 bg-blue-600 text-white font-medium rounded-lg hover:bg-blue-700 disabled:bg-gray-300 disabled:cursor-not-allowed transition-colors"
      >
        {isLoading ? 'Generando prompts...' : 'Generar prompts individuales'}
      </button>
    </div>
  );
}
