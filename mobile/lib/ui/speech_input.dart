import 'package:material_ui/material_ui.dart';
import 'package:speech_to_text/speech_recognition_error.dart';
import 'package:speech_to_text/speech_to_text.dart';

import '../data/profile_store.dart';
import '../domain/localized.dart';
import '../domain/speech.dart';
import '../theme/theme.dart';
import 'bilingual.dart';
import 'midad_icon.dart';
import 'ui_text.dart';
import 'tappable.dart';

/// Kunci pesan galat pengenalan suara di speechErrors.json (setara `SpeechErrorKey` di web).
enum SpeechError { notAllowed, noSpeech, network, audioCapture, unsupported, generic }

extension SpeechErrorKey on SpeechError {
  String get key => switch (this) {
    SpeechError.notAllowed => 'not_allowed',
    SpeechError.noSpeech => 'no_speech',
    SpeechError.network => 'network',
    SpeechError.audioCapture => 'audio_capture',
    SpeechError.unsupported => 'unsupported',
    SpeechError.generic => 'generic',
  };
}

/// Peta kode galat `speech_to_text` Android → pesan. `error_client` muncul saat sesi kita batalkan, jadi tidak ditampilkan.
SpeechError? _speechError(String code) => switch (code) {
  'error_client' => null,
  'error_permission' => SpeechError.notAllowed,
  'error_no_match' || 'error_speech_timeout' => SpeechError.noSpeech,
  'error_network' || 'error_network_timeout' || 'error_server' || 'error_server_disconnected' || 'error_too_many_requests' => SpeechError.network,
  'error_audio_error' || 'error_busy' => SpeechError.audioCapture,
  'error_language_not_supported' || 'error_language_unavailable' => SpeechError.unsupported,
  _ => SpeechError.generic,
};

/// Pengenalan suara bahasa Arab, setara `useRecognition` di app/src/ui/useAudio.ts.
/// `speech_to_text` hanya punya satu sesi untuk seluruh aplikasi, jadi callback diteruskan ke pengenal yang sedang aktif.
class SpeechRecognizer extends ChangeNotifier {
  SpeechRecognizer(this.onResult);

  /// Dipanggil dengan kemungkinan transkrip akhir, urut dari yang paling yakin.
  final ValueChanged<List<String>> onResult;

  static final _engine = SpeechToText();
  static bool? _available;
  static SpeechRecognizer? _active;

  bool _listening = false;
  bool _disposed = false;
  SpeechError? _error;
  int _errorCount = 0;

  /// Mesin pengenal suara tersedia dan izin mikrofon diberikan. Null selama belum diperiksa.
  bool? get supported => _available;
  bool get listening => _listening;

  /// Transkrip sementara selagi pengguna berbicara (hanya ditampilkan, tidak dinilai).
  String get partial => _partial;
  String _partial = '';
  SpeechError? get error => _error;

  /// Galat berturut-turut; setelah dua kali, tombol lewati ditonjolkan.
  int get errorCount => _errorCount;

  static Future<bool> _ensure() async {
    if (_available != null) return _available!;
    try {
      _available = await _engine.initialize(
        onError: (SpeechRecognitionError e) => _active?._onError(e.errorMsg),
        onStatus: (status) => _active?._onStatus(status),
      );
    } catch (error) {
      debugPrint('[midad] pengenalan suara tidak tersedia: $error');
      _available = false;
    }
    return _available!;
  }

  Future<void> start() async {
    if (_listening) return;
    _set(() {
      _error = null;
      _partial = '';
      _listening = true;
    });
    if (!await _ensure()) {
      _set(() {
        _listening = false;
        _error = SpeechError.unsupported;
      });
      return;
    }
    if (!await _engine.hasPermission) {
      _set(() {
        _listening = false;
        _error = SpeechError.notAllowed;
        _errorCount++;
      });
      return;
    }
    _active?.stop();
    _active = this;
    try {
      await _engine.listen(
        onResult: (result) {
          if (_active != this) return;
          if (!result.finalResult) return _set(() => _partial = result.recognizedWords);
          _set(() {
            _errorCount = 0;
            _partial = '';
          });
          onResult([for (final a in result.alternates) if (a.recognizedWords.trim().isNotEmpty) a.recognizedWords]);
        },
        // Jeda 3 detik di tengah kalimat tidak langsung menutup sesi; satu sesi paling lama 20 detik.
        listenOptions: SpeechListenOptions(
          localeId: 'ar_SA',
          partialResults: true,
          cancelOnError: true,
          listenMode: ListenMode.dictation,
          pauseFor: const Duration(seconds: 3),
          listenFor: const Duration(seconds: 20),
        ),
      );
    } catch (error) {
      debugPrint('[midad] pengenalan suara: listen() gagal ($error)');
      _set(() {
        _listening = false;
        _error = SpeechError.generic;
        _errorCount++;
      });
    }
  }

  /// Selesai berbicara: hasil akhir dikirim.
  Future<void> finish() async {
    if (_active == this) await _engine.stop();
  }

  /// Batalkan tanpa hasil.
  void stop() {
    if (_active == this) {
      _active = null;
      _engine.cancel();
    }
    _set(() => _listening = false);
  }

  void _onError(String code) {
    debugPrint('[midad] pengenalan suara: galat «$code»');
    final error = _speechError(code);
    _set(() {
      if (error != null) {
        _error = error;
        _errorCount++;
      }
      _listening = false;
    });
  }

  void _onStatus(String status) {
    if (status == SpeechToText.doneStatus || status == SpeechToText.notListeningStatus) _set(() => _listening = false);
  }

  void _set(VoidCallback change) {
    if (_disposed) return;
    change();
    notifyListeners();
  }

  @override
  void dispose() {
    stop();
    _disposed = true;
    super.dispose();
  }
}

/// Tombol mikrofon bulat dengan petunjuk di bawahnya (setara MicrophoneControl.tsx). Berdenyut saat mendengarkan.
class MicrophoneControl extends StatefulWidget {
  const MicrophoneControl({super.key, required this.listening, required this.onToggle, this.instruction = 'دَوْرُكَ! أَعِدِ الْجُمْلَةَ'});

  final bool listening;

  /// Null berarti nonaktif.
  final VoidCallback? onToggle;
  final String instruction;

  @override
  State<MicrophoneControl> createState() => _MicrophoneControlState();
}

class _MicrophoneControlState extends State<MicrophoneControl> with SingleTickerProviderStateMixin {
  late final _pulse = AnimationController(vsync: this, duration: const Duration(seconds: 1));

  @override
  void didUpdateWidget(MicrophoneControl old) {
    super.didUpdateWidget(old);
    // Denyut hanya bila pengguna tidak meminta animasi dikurangi; teks «أَسْتَمِعُ إِلَيْكَ…» tetap menandai keadaannya.
    if (widget.listening && !_pulse.isAnimating && !MediaQuery.of(context).disableAnimations) {
      _pulse.repeat(reverse: true);
    } else if (!widget.listening) {
      _pulse
        ..stop()
        ..value = 0;
    }
  }

  @override
  void dispose() {
    _pulse.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, enabled = widget.onToggle != null;
    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        ScaleTransition(
          scale: Tween(begin: 1.0, end: 1.08).animate(CurvedAnimation(parent: _pulse, curve: Curves.easeInOut)),
          child: Tappable(
            label: widget.listening ? 'إِيقَافُ التَّسْجِيلِ' : 'ابْدَأِ التَّسْجِيلَ',
            toggled: widget.listening,
            radius: Radii.pill,
            onTap: widget.onToggle,
            child: Opacity(
                opacity: enabled ? 1 : .5,
                child: Container(
                  width: 60,
                  height: 60,
                  alignment: Alignment.center,
                  decoration: BoxDecoration(color: t.brand, shape: BoxShape.circle, boxShadow: [t.edgeBrand.shadow]),
                  child: MidadIcon('mic', size: 30, color: t.onBrand),
                ),
              ),
          ),
        ),
        const SizedBox(height: Space.s2),
        UiText(
          widget.listening ? 'أَسْتَمِعُ إِلَيْكَ…' : widget.instruction,
          align: TextAlign.center,
          style: MidadType.caption.style(color: t.inkMuted),
        ),
      ],
    );
  }
}

/// Pesan pengenalan suara dari speechErrors.json (`not_allowed`, `no_speech`, ..., `note`, `skip_prominent`).
Localized speechMessage(BuildContext context, String key) => ProfileScope.of(context).content.speechMessages[key] ?? Localized('', key, key);

/// Teks transkrip pengguna (setara `.transcript`).
class Transcript extends StatelessWidget {
  const Transcript(this.text, {super.key, this.live = false});
  final String text;

  /// Transkrip sementara selagi pengguna berbicara: warna lebih pudar.
  final bool live;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return Container(
      width: double.infinity,
      padding: const EdgeInsets.symmetric(horizontal: Space.s4, vertical: Space.s2),
      decoration: BoxDecoration(
        border: Border.all(color: t.line),
        borderRadius: BorderRadius.circular(Radii.md),
      ),
      child: Text(
        text,
        textAlign: TextAlign.center,
        style: MidadType.arSm.style(color: live ? t.inkMuted : t.ink, size: 24),
      ),
    );
  }
}

/// Pesan status latihan ucapan (galat berwarna bahaya, berhasil berwarna sukses).
class SpeechStatus extends StatelessWidget {
  const SpeechStatus(this.text, {super.key, this.success = false});
  final Localized text;
  final bool success;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return Semantics(
      liveRegion: true,
      child: Bilingual(
        text,
        force: true,
        align: TextAlign.center,
        style: MidadType.body.style(color: success ? t.successInk : t.dangerInk),
      ),
    );
  }
}

/// Latihan pelafalan opsional di kartu belajar (setara PronunciationPractice.tsx): tidak menjawab soal atau menambah nilai.
class PronunciationPractice extends StatefulWidget {
  const PronunciationPractice({super.key, required this.text, required this.onStart, required this.onListeningChange});

  final String text;

  /// Dipanggil sebelum mikrofon menyala (menghentikan audio yang sedang diputar).
  final VoidCallback onStart;
  final ValueChanged<bool> onListeningChange;

  @override
  State<PronunciationPractice> createState() => _PronunciationPracticeState();
}

class _PronunciationPracticeState extends State<PronunciationPractice> {
  late final _recognizer = SpeechRecognizer(
    (alternatives) => setState(() {
      _transcript = alternatives.isEmpty ? '' : alternatives.first;
      _passed = matchSpeech(widget.text, alternatives).passed;
    }),
  )..addListener(_changed);
  String _transcript = '';
  bool? _passed;
  bool _wasListening = false;

  void _changed() {
    if (_recognizer.listening != _wasListening) {
      _wasListening = _recognizer.listening;
      widget.onListeningChange(_wasListening);
    }
    setState(() {});
  }

  @override
  void dispose() {
    _recognizer.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    final r = _recognizer;
    return Padding(
      padding: const EdgeInsets.symmetric(vertical: Space.s3),
      child: Column(
        children: [
          MicrophoneControl(
            listening: r.listening,
            instruction: 'اِقْرَأْ بِصَوْتٍ مَسْمُوعٍ.',
            onToggle: r.supported == false
                ? null
                : () {
                    if (r.listening) {
                      r.finish();
                    } else {
                      widget.onStart();
                      setState(() {
                        _passed = null;
                        _transcript = '';
                      });
                      r.start();
                    }
                  },
          ),
          if (r.error != null) ...[const SizedBox(height: Space.s2), SpeechStatus(speechMessage(context, r.error!.key))],
          if (_passed != null) ...[
            const SizedBox(height: Space.s2),
            SpeechStatus(
              _passed!
                  ? l('تَمَّ التَّعَرُّفُ عَلَى الْكَلِمَاتِ.', 'Ucapan cocok dengan teks.', 'The words match the text.')
                  : l('حَاوِلْ مَرَّةً أُخْرَى.', 'Coba ucapkan lagi.', 'Try saying it again.'),
              success: _passed!,
            ),
          ],
          if (r.listening && r.partial.isNotEmpty)
            ...[const SizedBox(height: Space.s2), Transcript(r.partial, live: true)]
          else if (_transcript.isNotEmpty)
            ...[const SizedBox(height: Space.s2), Transcript(_transcript)],
        ],
      ),
    );
  }
}
