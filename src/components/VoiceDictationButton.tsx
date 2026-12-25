import { useEffect, useRef, useState } from 'react';
import {
  getSpeechRecognitionCtor,
  isSpeechRecognitionSupported,
  type SpeechRecognitionLike,
} from '../lib/speechRecognition';

type Props = {
  onTranscript: (text: string) => void;
};

export function VoiceDictationButton({ onTranscript }: Props) {
  const [supported] = useState(() => isSpeechRecognitionSupported());
  const [recording, setRecording] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const recRef = useRef<SpeechRecognitionLike | null>(null);

  useEffect(() => {
    return () => {
      recRef.current?.stop();
    };
  }, []);

  if (!supported) return null;

  const toggle = () => {
    setError(null);
    if (recording) {
      recRef.current?.stop();
      setRecording(false);
      return;
    }
    const Ctor = getSpeechRecognitionCtor();
    if (!Ctor) return;
    const rec = new Ctor();
    rec.lang = 'ru-RU';
    rec.interimResults = true;
    rec.continuous = false;
    rec.onresult = (event) => {
      const last = event.results[event.results.length - 1];
      const text = last?.[0]?.transcript?.trim();
      if (text) onTranscript(text);
    };
    rec.onerror = () => {
      setError('Не удалось распознать речь. Проверьте доступ к микрофону.');
      setRecording(false);
    };
    rec.onend = () => setRecording(false);
    recRef.current = rec;
    rec.start();
    setRecording(true);
  };

  return (
    <div className="voice-dictation">
      <button
        type="button"
        className={recording ? 'btn btn--primary voice-dictation__btn' : 'btn btn--ghost btn--ghost-inset voice-dictation__btn'}
        onClick={toggle}
        aria-pressed={recording}
      >
        {recording ? 'Идёт запись… нажмите, чтобы остановить' : 'Диктовать ответ'}
      </button>
      {error ? (
        <p className="voice-dictation__error" role="alert">
          {error}
        </p>
      ) : null}
    </div>
  );
}
