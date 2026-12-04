import 'dart:math' as math;
import 'dart:typed_data';

import 'package:just_audio/just_audio.dart';
import 'package:material_ui/material_ui.dart';

/// Pemutar rekaman pelajaran, setara `useAudio` di app/src/ui/useAudio.ts:
/// satu rekaman diputar pada satu waktu, dengan pilihan pelan (0,75×).
///
/// Versi web memakai suara sintetis perangkat bila rekaman belum ada; di aplikasi, suara sintetis (TTS) belum dipasang,
/// jadi tanpa rekaman tombol dengar tidak tampil dan pengguna membaca teksnya.
class LessonAudio extends ChangeNotifier {
  final _player = AudioPlayer();
  bool _playing = false;
  String? _loaded;

  LessonAudio() {
    _player.playerStateStream.listen((state) {
      final playing = state.playing && state.processingState != ProcessingState.completed;
      if (playing != _playing) {
        _playing = playing;
        notifyListeners();
      }
    });
  }

  bool get playing => _playing;

  /// Memutar aset [asset] dari awal. Kegagalan memuat tidak menghentikan pelajaran.
  Future<void> play(String asset, {bool slow = false}) async {
    try {
      await _player.stop();
      if (_loaded != asset) {
        await _player.setAsset(asset);
        _loaded = asset;
      }
      await _player.setSpeed(slow ? .75 : 1);
      await _player.seek(Duration.zero);
      await _player.play();
    } catch (error) {
      debugPrint('[midad] audio gagal diputar: $asset ($error)');
      _loaded = null;
    }
  }

  Future<void> stop() => _player.stop();

  @override
  void dispose() {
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

/// Sumber audio dari byte WAV di memori.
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
