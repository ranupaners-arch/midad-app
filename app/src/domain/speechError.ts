import messages from './speechErrors.json';

export type SpeechErrorKey = 'not_allowed' | 'no_speech' | 'network' | 'audio_capture' | 'unsupported' | 'generic';
export type SpeechTextKey = SpeechErrorKey | 'note' | 'skip_prominent';
export const speechMessages = messages;

/** Peta kode galat Web Speech API -> kunci pesan. `aborted` (kita sendiri yang membatalkan) tidak ditampilkan sebagai galat (null). */
export function speechErrorKey(code: string): SpeechErrorKey | null {
  switch (code) {
    case 'aborted': return null;
    case 'not-allowed': return 'not_allowed';
    case 'no-speech': return 'no_speech';
    case 'network': return 'network';
    case 'audio-capture': return 'audio_capture';
    case 'service-not-allowed': case 'language-not-supported': return 'unsupported';
    default: return 'generic';
  }
}
