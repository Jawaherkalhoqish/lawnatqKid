import { useEffect, useRef, useState } from "react";
import { Mic, Square } from "lucide-react";
import { useI18n } from "@/lib/i18n";
import { Button } from "@/components/ui/button";

// Browser speech recognition — available in Chrome/Edge/Safari; hidden when unsupported.
export function VoiceInput({ onText }) {
  const { t, lang } = useI18n();
  const [supported, setSupported] = useState(false);
  const [listening, setListening] = useState(false);
  const recognitionRef = useRef(null);
  const onTextRef = useRef(onText);

  useEffect(() => {
    onTextRef.current = onText;
  }, [onText]);

  useEffect(() => {
    const Recognition = typeof window !== "undefined" ? window.SpeechRecognition || window.webkitSpeechRecognition : null;
    if (!Recognition) return;
    const recognition = new Recognition();
    recognition.lang = lang === "ar" ? "ar-SA" : "en-US";
    recognition.interimResults = false;
    recognition.onresult = (event) => {
      const transcript = event.results?.[0]?.[0]?.transcript;
      if (transcript) onTextRef.current?.(transcript);
    };
    recognition.onend = () => setListening(false);
    recognition.onerror = () => setListening(false);
    recognitionRef.current = recognition;
    setSupported(true);
    return () => {
      recognition.onresult = null;
      recognition.onend = null;
      recognition.onerror = null;
      recognitionRef.current = null;
    };
  }, [lang]);

  if (!supported) return null;

  return (
    <Button
      type="button"
      variant={listening ? "default" : "outline"}
      className="h-11 rounded-full px-4 text-xs font-black"
      onClick={() => {
        if (listening) {
          recognitionRef.current?.stop();
          setListening(false);
        } else {
          try {
            recognitionRef.current?.start();
            setListening(true);
          } catch {
            setListening(false);
          }
        }
      }}
    >
      {listening ? <Square className="me-1.5 h-3.5 w-3.5" /> : <Mic className="me-1.5 h-3.5 w-3.5" />}
      {listening ? t("kid.listening") : t("kid.speak")}
    </Button>
  );
}