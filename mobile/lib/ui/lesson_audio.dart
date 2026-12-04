import 'dart:math' as math;
import 'dart:typed_data';

import 'package:flutter_tts/flutter_tts.dart';
import 'package:just_audio/just_audio.dart';
import 'package:material_ui/material_ui.dart';

/// Suara sintetis perangkat (Android TTS) untuk teks yang belum direkam, setara `speakSynthetic` di useAudio.ts.
/// [available] diperiksa sekali saat aplikasi dibuka; bila perangkat tidak punya suara Arab, tombol dengar disembunyikan.
abstract final class DeviceVoice {
  static final _tts = FlutterTts();
  static bool available = false;
  static VoidCallback? _done;

  static Future<void> init() async {
    try {
      for (final language in const ['ar-SA', 'ar']) {
        if (await _tts.isLanguageAvailable(language) == true) {
          await _tts.setLanguage(language);
          available = true;
          break;
        }
      }
      void finish() {
        final done = _done;
        _done = null;
        done?.call();
      }

      _tts
        ..setCompletionHandler(finish)
        ..setCancelHandler(finish)
        ..setErrorHandler((_) => finish());
    } catch (error) {
      debugPrint('[midad] suara perangkat tidak tersedia: $error');
      available = false;
    }
  }

  /// Membacakan [text]; [onDone] dipanggil saat selesai, dibatalkan, atau gagal. False bila suara Arab tidak ada.
  static Future<bool> speak(String text, {bool slow = false, VoidCallback? onDone}) async {
    if (!available) return false;
    _done?.call();
    _done = onDone;
    try {
      // Kecepatan normal Android TTS adalah 0,5; pelan memakai 0,75× seperti rekaman.
      await _tts.setSpeechRate(slow ? .375 : .5);
      await _tts.speak(text);
      return true;
    } catch (error) {
      debugPrint('[midad] suara perangkat gagal: $error');
      _done = null;
      return false;
    }
  }

  static Future<void> stop() async {
    if (available) await _tts.stop();
  }
}

/// Pemutar audio pelajaran, setara `useAudio` di app/src/ui/useAudio.ts: satu suara pada satu waktu, dengan pilihan pelan (0,75×).
/// Rekaman dipakai bila ada; bila tidak ada atau gagal diputar, teks dibacakan suara perangkat ([DeviceVoice]).
class LessonAudio extends ChangeNotifier {
  final _player = AudioPlayer();
  bool _recordingPlaying = false, _voicePlaying = false, _disposed = false;
  String? _loaded;

  LessonAudio() {
    _player.playerStateStream.listen((state) {
      final playing = state.playing && state.processingState != ProcessingState.completed;
      if (playing != _recordingPlaying) {
        _recordingPlaying = playing;
        _notify();
      }
    });
  }

  bool get playing => _recordingPlaying || _voicePlaying;

  /// Ada sesuatu yang bisa diputar untuk [asset]: rekaman, atau suara perangkat.
  static bool canPlay(String? asset) => asset != null || DeviceVoice.available;

  /// Memutar rekaman [asset] dari awal, atau membacakan [text] bila rekaman tidak ada atau gagal.
  Future<void> play(String? asset, String text, {bool slow = false}) async {
    await stop();
    if (asset != null) {
      try {
        if (_loaded != asset) {
          await _player.setAsset(asset);
          _loaded = asset;
        }
        await _player.setSpeed(slow ? .75 : 1);
        await _player.seek(Duration.zero);
        await _player.play();
        return;
      } catch (error) {
        debugPrint('[midad] rekaman gagal diputar, memakai suara perangkat: $asset ($error)');
        _loaded = null;
      }
    }
    _voicePlaying = true;
    _notify();
    final started = await DeviceVoice.speak(text, slow: slow, onDone: () {
      _voicePlaying = false;
      _notify();
    });
    if (!started) {
      _voicePlaying = false;
      _notify();
    }
  }

  Future<void> stop() async {
    await _player.stop();
    if (_voicePlaying) await DeviceVoice.stop();
  }

  void _notify() {
    if (!_disposed) notifyListeners();
  }

  @override
  void dispose() {
    _disposed = true;
    if (_voicePlaying) DeviceVoice.stop();
    _player.dispose();
    super.dispose();
  }
}

enum ReadingAudioState { idle, playing, failed }

/// Memutar klip bacaan (r01 → r06) berurutan, setara `useReadingAudio` di app/src/ui/useReadingAudio.ts.
/// Berhenti bila satu klip gagal, bila diketuk lagi, atau saat soal ditutup. [index] adalah kalimat yang sedang diputar.
class ReadingAudio extends ChangeNotifier {
  ReadingAudio(this.assets) {
    _player.playerStateStream.listen((state) {
      if (state.processingState == ProcessingState.completed && this.state == ReadingAudioState.playing) _playAt(_index + 1, _run);
    });
  }

  final List<String> assets;
  final _player = AudioPlayer();
  ReadingAudioState state = ReadingAudioState.idle;
  int _index = -1, _run = 0;

  int get index => _index;

  void toggle() => state == ReadingAudioState.playing ? stop() : start();

  void start() {
    if (assets.isEmpty) return;
    _run++;
    state = ReadingAudioState.playing;
    _playAt(0, _run);
  }

  void stop() => _halt(ReadingAudioState.idle);

  void _halt(ReadingAudioState next) {
    _run++;
    _player.stop();
    _index = -1;
    state = next;
    notifyListeners();
  }

  Future<void> _playAt(int i, int run) async {
    if (run != _run) return;
    if (i >= assets.length) return _halt(ReadingAudioState.idle);
    _index = i;
    notifyListeners();
    try {
      await _player.setAsset(assets[i]);
      if (run == _run) await _player.play();
    } catch (error) {
      debugPrint('[midad] klip bacaan gagal: ${assets[i]} ($error)');
      if (run == _run) _halt(ReadingAudioState.failed);
    }
  }

  @override
  void dispose() {
    _run++;
    _player.dispose();
    super.dispose();
  }
}

/// Bunyi umpan balik jawaban, setara `feedbackSound` di useAudio.ts:
/// benar berupa nada naik singkat (660 → 880 Hz), salah memakai rekaman `sfx/salah.mp3`.
abstract final class FeedbackSound {
  static AudioPlayer? _right, _wrong;

  static Future<void> play(bool correct) async {
    try {
      final AudioPlayer player;
      if (correct) {
        player = _right ?? (_right = AudioPlayer());
        if (player.audioSource == null) await player.setAudioSource(_WavSource(_rightTone()));
      } else {
        player = _wrong ?? (_wrong = AudioPlayer());
        if (player.audioSource == null) await player.setAsset('assets/content/sfx/salah.mp3');
      }
      await player.seek(Duration.zero);
      await player.play();
    } catch (error) {
      debugPrint('[midad] bunyi umpan balik gagal: $error');
    }
  }

  /// Nada sinus 0,22 detik: frekuensi naik eksponensial 660 → 880 Hz dalam 0,12 detik, volume 0,07 → 0,001 dalam 0,2 detik.
  static Uint8List _rightTone() {
    const rate = 22050, seconds = .22;
    final count = (rate * seconds).round();
    final data = ByteData(44 + count * 2);
    void text(int offset, String s) {
      for (var i = 0; i < s.length; i++) {
        data.setUint8(offset + i, s.codeUnitAt(i));
      }
    }

    text(0, 'RIFF');
    data.setUint32(4, 36 + count * 2, Endian.little);
    text(8, 'WAVEfmt ');
    data
      ..setUint32(16, 16, Endian.little)
      ..setUint16(20, 1, Endian.little)
      ..setUint16(22, 1, Endian.little)
      ..setUint32(24, rate, Endian.little)
      ..setUint32(28, rate * 2, Endian.little)
      ..setUint16(32, 2, Endian.little)
      ..setUint16(34, 16, Endian.little);
    text(36, 'data');
    data.setUint32(40, count * 2, Endian.little);
    var phase = 0.0;
    for (var i = 0; i < count; i++) {
      final t = i / rate;
      final frequency = 660 * math.pow(880 / 660, math.min(t, .12) / .12);
      final gain = t < .2 ? .07 * math.pow(.001 / .07, t / .2) : .001;
      phase += 2 * math.pi * frequency / rate;
      data.setInt16(44 + i * 2, (math.sin(phase) * gain * 32767 * 4).round().clamp(-32768, 32767), Endian.little);
    }
    return data.buffer.asUint8List();
  }
}

/// Sumber audio dari byte WAV di memori. `StreamAudioSource` masih ditandai eksperimental di just_audio,
/// tetapi stabil dipakai di Android; bila API berubah, nada cukup ditulis ke berkas sementara.
// ignore_for_file: experimental_member_use
class _WavSource extends StreamAudioSource {
  _WavSource(this._bytes);
  final Uint8List _bytes;

  @override
  Future<StreamAudioResponse> request([int? start, int? end]) async {
    final from = start ?? 0, to = end ?? _bytes.length;
    return StreamAudioResponse(
      sourceLength: _bytes.length,
      contentLength: to - from,
      offset: from,
      stream: Stream.value(_bytes.sublist(from, to)),
      contentType: 'audio/wav',
    );
  }
}
