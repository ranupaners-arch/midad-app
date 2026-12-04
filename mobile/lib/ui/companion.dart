import 'dart:async';
import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/localized.dart';
import '../theme/theme.dart';
import 'bilingual.dart';
import 'mascot_view.dart';
import 'midad_icon.dart';
import 'tappable.dart';

/// Sinyal untuk teman belajar, setara `emitCompanion` di app/src/ui/Companion.tsx.
enum CompanionSignal { right, wrong, confused, sleep, wake }

/// Bus kecil: layar belajar mengirim sinyal tanpa perlu tahu di mana teman belajar ditampilkan.
abstract final class CompanionBus {
  static final _controller = StreamController<CompanionSignal>.broadcast();
  static Stream<CompanionSignal> get stream => _controller.stream;
  static void emit(CompanionSignal signal) => _controller.add(signal);
}

enum _Motion { hop, sway, tilt, breathe }

class _Reaction {
  const _Reaction(this.emote, this.motion, this.hold);
  final String emote;
  final _Motion motion;

  /// Bertahan sampai pengguna berinteraksi (bingung, tidur).
  final bool hold;
}

const _reactions = {
  CompanionSignal.right: _Reaction('cheer', _Motion.hop, false),
  CompanionSignal.wrong: _Reaction('surprised', _Motion.sway, false),
  CompanionSignal.confused: _Reaction('think', _Motion.tilt, true),
  CompanionSignal.sleep: _Reaction('sleep', _Motion.breathe, true),
};
const _tapCycle = [_Reaction('cheer', _Motion.hop, false), _Reaction('think', _Motion.tilt, false), _Reaction('surprised', _Motion.sway, false)];

/// Isi balon: penjelasan item, tips, motivasi, mahfuzhat, bergiliran (setara app/src/ui/bubbleContent.ts).
class _Bubble {
  const _Bubble(this.kind, this.text, this.icon);
  final String kind;
  final Localized text;
  final String icon;
}

const _itemKeys = ['xp', 'dates', 'streak', 'hint', 'mastery'];
const itemIcons = {'xp': 'star', 'dates': 'dates', 'streak': 'lantern', 'hint': 'drop', 'mastery': 'book'};

/// Teman belajar yang bereaksi: benar melompat, salah bergoyang, diam lama berpikir lalu tidur. Ketukan memutar reaksi,
/// dan bila [bubbles] menyala juga memunculkan balon bergilir. Gerak dimatikan bila pengguna meminta animasi dikurangi.
class Companion extends StatefulWidget {
  const Companion({super.key, this.size = 96, this.bubbles = false});

  final double size;
  final bool bubbles;

  @override
  State<Companion> createState() => _CompanionState();
}

class _CompanionState extends State<Companion> with SingleTickerProviderStateMixin {
  late final _motion = AnimationController(vsync: this);
  late final StreamSubscription<CompanionSignal> _sub;
  final _link = LayerLink();
  final _portal = OverlayPortalController();
  _Reaction? _reaction;
  Timer? _reset, _hideBubble;
  int _tapTurn = 0, _bubbleTurn = 0;
  _Bubble? _bubble;

  static int _sharedBubbleTurn = 0;

  @override
  void initState() {
    super.initState();
    _sub = CompanionBus.stream.listen((signal) {
      if (signal == CompanionSignal.wake) return _show(null);
      _show(_reactions[signal]);
    });
  }

  @override
  void dispose() {
    _sub.cancel();
    _reset?.cancel();
    _hideBubble?.cancel();
    _motion.dispose();
    super.dispose();
  }

  void _show(_Reaction? r) {
    if (!mounted) return;
    _reset?.cancel();
    setState(() => _reaction = r);
    _motion.stop();
    if (r == null || MediaQuery.of(context).disableAnimations) {
      _motion.value = 0;
    } else {
      switch (r.motion) {
        case _Motion.hop:
          _motion.duration = const Duration(milliseconds: 600);
          _motion.repeat(count: 3);
        case _Motion.sway:
          _motion.duration = const Duration(milliseconds: 1100);
          _motion.repeat(count: 2);
        case _Motion.tilt:
          _motion.duration = const Duration(milliseconds: 500);
          _motion.forward(from: 0);
        case _Motion.breathe:
          _motion.duration = const Duration(milliseconds: 3200);
          _motion.repeat();
      }
    }
    if (r != null && !r.hold) _reset = Timer(const Duration(milliseconds: 1800), () => _show(null));
  }

  _Bubble _bubbleAt(int turn) {
    final texts = ProfileScope.of(context).content.texts;
    const kinds = ['item', 'tip', 'motivasi', 'mahfuzhat'];
    final kind = kinds[turn % kinds.length], n = turn ~/ kinds.length;
    if (kind == 'item') {
      final i = n % (_itemKeys.length * 2), item = _itemKeys[i >> 1], info = texts.items[item]!;
      return _Bubble(kind, i.isOdd ? info.get : info.use, itemIcons[item]!);
    }
    final list = texts.companion[kind] ?? const [];
    return _Bubble(kind, list.isEmpty ? Localized('', '', '') : list[n % list.length], const {'tip': 'compass', 'motivasi': 'heart', 'mahfuzhat': 'book'}[kind]!);
  }

  void _tap() {
    _show(_tapCycle[_tapTurn++ % _tapCycle.length]);
    if (!widget.bubbles) return;
    _bubbleTurn = _sharedBubbleTurn++;
    setState(() => _bubble = _bubbleAt(_bubbleTurn));
    _portal.show();
    _hideBubble?.cancel();
    _hideBubble = Timer(const Duration(seconds: 9), _closeBubble);
  }

  void _closeBubble() {
    if (!mounted) return;
    _hideBubble?.cancel();
    _portal.hide();
    setState(() => _bubble = null);
  }

  Matrix4 _transform(double v) {
    final r = _reaction;
    if (r == null) return Matrix4.identity();
    switch (r.motion) {
      case _Motion.hop:
        final lift = math.sin(v * math.pi);
        return Matrix4.identity()
          ..translateByDouble(0, -.14 * widget.size * lift, 0, 1)
          ..scaleByDouble(1 - .03 * lift, 1 + .04 * lift, 1, 1);
      case _Motion.sway:
        return Matrix4.rotationZ(math.sin(v * 2 * math.pi) * 4 * math.pi / 180);
      case _Motion.tilt:
        return Matrix4.rotationZ(-9 * math.pi / 180 * Curves.easeOut.transform(v));
      case _Motion.breathe:
        final b = math.sin(v * 2 * math.pi) * .5 + .5;
        return Matrix4.diagonal3Values(1 + .015 * b, 1 + .035 * b, 1);
    }
  }

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    final mascot = AnimatedBuilder(
      animation: _motion,
      builder: (context, child) => Transform(alignment: const Alignment(0, .84), transform: _transform(_motion.value), child: child),
      child: MascotView(size: widget.size, emote: _reaction?.emote),
    );
    return CompositedTransformTarget(
      link: _link,
      child: OverlayPortal(
        controller: _portal,
        overlayChildBuilder: (context) {
          final b = _bubble;
          if (b == null) return const SizedBox.shrink();
          return CompositedTransformFollower(
            link: _link,
            targetAnchor: AlignmentDirectional.bottomEnd.resolve(Directionality.of(context)),
            followerAnchor: AlignmentDirectional.topEnd.resolve(Directionality.of(context)),
            offset: const Offset(0, Space.s1),
            child: Align(
              alignment: AlignmentDirectional.topEnd,
              child: SizedBox(
                width: math.min(268, MediaQuery.sizeOf(context).width - Space.s8),
                child: Semantics(
                  liveRegion: true,
                  child: Material(
                    color: t.surface100,
                    elevation: 6,
                    shadowColor: t.scrim,
                    shape: RoundedRectangleBorder(
                      borderRadius: BorderRadius.circular(Radii.lg),
                      side: BorderSide(color: b.kind == 'mahfuzhat' ? t.goldStrong : t.line, width: 2),
                    ),
                    child: InkWell(
                      borderRadius: BorderRadius.circular(Radii.lg),
                      onTap: _closeBubble,
                      child: Padding(
                        padding: const EdgeInsets.all(Space.s3),
                        child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                          MidadIcon(b.icon, size: 28),
                          const SizedBox(width: Space.s2),
                          Expanded(
                            child: Bilingual(
                              b.text,
                              style: MidadType.body.style(color: t.ink, size: b.kind == 'mahfuzhat' ? 18 : 15, weight: b.kind == 'mahfuzhat' ? 700 : 500),
                              translationStyle: MidadType.trSm.style(),
                            ),
                          ),
                        ]),
                      ),
                    ),
                  ),
                ),
              ),
            ),
          );
        },
        // Dengan balon, teman belajar adalah tombol (bisa difokuskan dan ditekan pembaca layar); tanpa balon, dekoratif.
        child: widget.bubbles
            ? Tappable(label: 'رَفِيقُكَ فِي الرِّحْلَةِ', radius: Radii.xl, onTap: _tap, child: mascot)
            : ExcludeSemantics(child: GestureDetector(behavior: HitTestBehavior.opaque, onTap: _tap, child: mascot)),
      ),
    );
  }
}
