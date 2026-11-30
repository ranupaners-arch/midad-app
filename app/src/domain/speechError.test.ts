import { describe, expect, it } from 'vitest';
import { speechErrorKey, speechMessages } from './speechError';

describe('peta galat pengenalan suara', () => {
  it('kode Web Speech API -> kunci pesan; aborted tidak ditampilkan', () => {
    expect(speechErrorKey('no-speech')).toBe('no_speech');
    expect(speechErrorKey('network')).toBe('network');
    expect(speechErrorKey('audio-capture')).toBe('audio_capture');
    expect(speechErrorKey('not-allowed')).toBe('not_allowed');
    expect(speechErrorKey('service-not-allowed')).toBe('unsupported');
    expect(speechErrorKey('language-not-supported')).toBe('unsupported');
    expect(speechErrorKey('aborted')).toBeNull();
    expect(speechErrorKey('bad-grammar')).toBe('generic');
    expect(speechErrorKey('')).toBe('generic');
  });
  it('semua kunci punya teks Arab berharakat, id, dan en (tanpa kosong)', () => {
    for (const k of ['not_allowed', 'no_speech', 'network', 'audio_capture', 'unsupported', 'generic', 'note', 'skip_prominent'] as const) {
      const m = speechMessages[k];
      expect(m.ar, k).toMatch(/[ً-ْ]/); expect(m.id, k).toMatch(/\S/); expect(m.en, k).toMatch(/\S/);
    }
  });
  it('pesan lama «لَمْ يُسْمَحْ…» dan kalimat umum lama dipertahankan persis', () => {
    expect(speechMessages.not_allowed.ar).toBe('لَمْ يُسْمَحْ بِاسْتِخْدَامِ الْمِيكْرُوفُونِ. يُمْكِنُكَ الْمُتَابَعَةُ بِدُونِهِ.');
    expect(speechMessages.generic.ar).toBe('تَعَذَّرَ التَّعَرُّفُ عَلَى الصَّوْتِ. حَاوِلْ مَرَّةً أُخْرَى أَوْ تَابِعْ بِدُونِ الْمِيكْرُوفُونِ.');
  });
  it('catatan jujur tidak menjanjikan penilaian pelafalan', () => {
    expect(speechMessages.note.id).toContain('tidak menilai pelafalan'); expect(speechMessages.note.en).toContain('does not judge pronunciation');
  });
});
