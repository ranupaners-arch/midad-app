import 'dart:math' as math;
import 'dart:ui' show PathMetric;

import 'package:flutter_svg/flutter_svg.dart';
import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/localized.dart';
import '../theme/theme.dart';
import 'bilingual.dart';

/// Animasi naik level, setara app/src/ui/LevelUpTravel.tsx: maskot pengguna di atas kendaraan berlayar dari pelabuhan yang
/// baru selesai ke pelabuhan berikutnya (3,4 detik), pelabuhan baru menyala, lalu spanduk «وَصَلْتَ إِلَى …» muncul.
/// Bila animasi dikurangi, kendaraan langsung berada di pelabuhan baru.
class LevelUpTravel extends StatefulWidget {
  const LevelUpTravel({super.key, required this.level, this.vehicle = 'pinisi'});

  /// Nomor wahdah tujuan.
  final int level;
  final String vehicle;

  @override
  State<LevelUpTravel> createState() => _LevelUpTravelState();
}

/// Koordinat peta (kanvas 440 × 520), sama dengan web.
const _from = Offset(330, 470), _to = Offset(320, 140), _next = Offset(220, 70);
const _travel = Duration(milliseconds: 3400), _total = Duration(milliseconds: 3800);

Path _leg() => Path()
  ..moveTo(330, 470)
  ..cubicTo(330, 400, 120, 380, 130, 300)
  ..cubicTo(140, 220, 330, 220, 320, 140);

class _LevelUpTravelState extends State<LevelUpTravel> with TickerProviderStateMixin {
  late final _trip = AnimationController(vsync: this, duration: _total);
  late final _rock = AnimationController(vsync: this, duration: const Duration(milliseconds: 1800));
  late final PathMetric _metric = _leg().computeMetrics().first;
  bool _reduce = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _reduce = MediaQuery.of(context).disableAnimations;
    if (_reduce) {
      _trip.value = 1;
    } else if (!_trip.isAnimating && _trip.value == 0) {
      _trip.forward();
      _rock.repeat();
    }
  }

  @override
  void dispose() {
    _trip.dispose();
    _rock.dispose();
    super.dispose();
  }

  /// Bagian animasi antara [start] dan [end] (milidetik) sebagai 0–1.
  double _phase(double t, int start, int end) => ((t * _total.inMilliseconds - start) / (end - start)).clamp(0.0, 1.0);

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), t = context.tokens, content = store.content, art = content.mascot;
    final ports = content.route.first.ports;
    final port = ports.isEmpty ? '' : ports[(widget.level - 1).clamp(0, ports.length - 1)];
    final b = content.texts.levelUpBanner;
    final banner = Localized(b.ar.replaceAll('{port}', port), b.id.replaceAll('{port}', port), b.en.replaceAll('{port}', port));
    // Ombak kendaraan disembunyikan di peta (setara `.lv-rider .vh-waves { display: none }`).
    final ride = art.ride(widget.vehicle, art.validate(store.profile.mascot), waves: false);

    return Semantics(
      liveRegion: true,
      label: banner.ar,
      child: Column(children: [
        LayoutBuilder(builder: (context, box) {
          final width = math.min(box.maxWidth, 360.0), scale = width / 440;
          return SizedBox(
            width: width,
            height: 520 * scale,
            child: AnimatedBuilder(
              animation: Listenable.merge([_trip, _rock]),
              builder: (context, _) {
                final travel = _phase(_trip.value, 0, _travel.inMilliseconds), arrive = _phase(_trip.value, 3100, 3600);
                final tangent = _metric.getTangentForOffset(_metric.length * Curves.linear.transform(travel))!;
                final rock = _reduce ? 0.0 : math.sin(_rock.value * 2 * math.pi);
                return Stack(clipBehavior: Clip.none, children: [
                  Positioned.fill(
                    child: CustomPaint(
                      painter: _MapPainter(tokens: t, level: widget.level, arrive: _reduce ? 1 : arrive, drift: _reduce ? 0 : rock),
                    ),
                  ),
                  Positioned(
                    left: (tangent.position.dx - 80) * scale,
                    top: (tangent.position.dy - 78) * scale,
                    width: 160 * scale,
                    height: 100 * scale,
                    child: Transform(
                      alignment: const Alignment(0, .6),
                      transform: Matrix4.identity()
                        ..translateByDouble(0, rock * 1.5 * scale, 0, 1)
                        ..rotateZ(rock * 1.5 * math.pi / 180),
                      child: ExcludeSemantics(child: SvgPicture.string(ride, fit: BoxFit.contain)),
                    ),
                  ),
                ]);
              },
            ),
          );
        }),
        AnimatedBuilder(
          animation: _trip,
          builder: (context, child) {
            final v = _reduce ? 1.0 : Curves.easeOut.transform(_phase(_trip.value, 3300, 3800));
            return Opacity(opacity: v, child: Transform.translate(offset: Offset(0, -10 * (1 - v)), child: child));
          },
          child: Padding(
            padding: const EdgeInsets.all(Space.s4),
            child: Bilingual(banner, align: TextAlign.center, style: MidadType.titleMd.style(color: t.ink)),
          ),
        ),
      ]),
    );
  }
}

class _MapPainter extends CustomPainter {
  _MapPainter({required this.tokens, required this.level, required this.arrive, required this.drift});
  final MidadTokens tokens;
  final int level;

  /// 0–1: pelabuhan baru menyala dan membesar.
  final double arrive;

  /// −1–1: ombak bergeser pelan.
  final double drift;

  static const _outline = Color(0xFF2A211A);

  @override
  void paint(Canvas canvas, Size size) {
    final t = tokens;
    canvas.save();
    canvas.scale(size.width / 440);
    canvas.drawRect(const Rect.fromLTWH(0, 0, 440, 520), Paint()..color = t.brandSoft);

    final wave = Paint()
      ..color = t.brand.withValues(alpha: .35)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 4
      ..strokeCap = StrokeCap.round;
    for (final (x, y) in const [(20.0, 120.0), (300.0, 300.0), (40.0, 420.0)]) {
      final dx = drift * 13, dy = drift * 3;
      canvas.drawPath(
        Path()
          ..moveTo(x + dx, y + dy)
          ..quadraticBezierTo(x + 20 + dx, y - 10 + dy, x + 40 + dx, y + dy)
          ..quadraticBezierTo(x + 60 + dx, y + 10 + dy, x + 80 + dx, y + dy),
        wave,
      );
    }

    final route = Path.from(_leg())..cubicTo(314, 100, 260, 80, 220, 70);
    final dash = Paint()
      ..color = t.ink.withValues(alpha: .5)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 5
      ..strokeCap = StrokeCap.round;
    for (final metric in route.computeMetrics()) {
      for (var d = 0.0; d < metric.length; d += 16) {
        canvas.drawPath(metric.extractPath(d, d + 2), dash);
      }
    }

    final stroke = Paint()
      ..color = _outline
      ..style = PaintingStyle.stroke
      ..strokeWidth = 5;
    canvas.drawCircle(_from, 26, Paint()..color = t.gold);
    canvas.drawCircle(_from, 26, stroke);
    canvas.drawPath(
      Path()
        ..moveTo(_from.dx - 8, _from.dy - 1)
        ..relativeLineTo(6, 7)
        ..relativeLineTo(11, -13),
      Paint()
        ..color = _outline
        ..style = PaintingStyle.stroke
        ..strokeWidth = 5
        ..strokeCap = StrokeCap.round
        ..strokeJoin = StrokeJoin.round,
    );

    canvas.save();
    canvas.translate(_to.dx, _to.dy);
    final scale = .6 + .4 * Curves.easeOut.transform(arrive);
    canvas.scale(scale);
    final alpha = .25 + .75 * arrive;
    canvas.drawCircle(Offset.zero, 38, Paint()
      ..color = t.brand.withValues(alpha: .35 * alpha)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 4);
    canvas.drawCircle(Offset.zero, 30, Paint()..color = t.brand.withValues(alpha: alpha));
    canvas.drawCircle(Offset.zero, 30, Paint()
      ..color = _outline.withValues(alpha: alpha)
      ..style = PaintingStyle.stroke
      ..strokeWidth = 5);
    final number = TextPainter(
      text: TextSpan(text: '$level', style: midadText(family: Fonts.latin, size: 26, height: 1, weight: 800, color: t.onBrand.withValues(alpha: alpha))),
      textDirection: TextDirection.ltr,
    )..layout();
    number.paint(canvas, Offset(-number.width / 2, -number.height / 2));
    canvas.restore();

    canvas.drawCircle(_next, 18, Paint()..color = t.surface200);
    canvas.drawCircle(_next, 18, stroke);
    canvas.restore();
  }

  @override
  bool shouldRepaint(_MapPainter old) => old.arrive != arrive || old.drift != drift || old.level != level || old.tokens != tokens;
}
