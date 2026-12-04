import 'dart:math' as math;

import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/content.dart';
import '../theme/theme.dart';
import 'button.dart';

/// Tur penggunaan per halaman, setara app/src/ui/Tour.tsx.
///
/// Halaman meminta turnya dengan [TourRequest]; elemen yang disorot ditandai [TourTarget] dengan nama yang sama seperti
/// `data-tour` di web. Satu [TourHost] menampilkan tur yang diminta satu per satu, sehingga dua tur tidak pernah bertumpuk.
/// Tur dicatat sudah dilihat begitu tampil, dan bisa diulang dari Akun («Lihat tutorial lagi»).
abstract final class _Tours {
  static final requests = ValueNotifier<List<String>>(const []);
  static final targets = <String, List<GlobalKey>>{};

  static void request(String id) {
    if (!requests.value.contains(id)) requests.value = [...requests.value, id];
  }

  static void release(String id) => requests.value = [for (final r in requests.value) if (r != id) r];
}

/// Menandai elemen yang bisa disorot tur dengan [name] (setara atribut `data-tour`).
class TourTarget extends StatefulWidget {
  const TourTarget(this.name, {super.key, required this.child});

  final String name;
  final Widget child;

  @override
  State<TourTarget> createState() => _TourTargetState();
}

class _TourTargetState extends State<TourTarget> {
  final _key = GlobalKey();

  @override
  void initState() {
    super.initState();
    (_Tours.targets[widget.name] ??= []).add(_key);
  }

  @override
  void dispose() {
    _Tours.targets[widget.name]?.remove(_key);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => KeyedSubtree(key: _key, child: widget.child);
}

/// Meminta tur [id] ditampilkan selama widget ini terpasang dan [enabled] (setara `useTour`). Tidak menggambar apa pun.
class TourRequest extends StatefulWidget {
  const TourRequest(this.id, {super.key, this.enabled = true});

  final String id;
  final bool enabled;

  @override
  State<TourRequest> createState() => _TourRequestState();
}

class _TourRequestState extends State<TourRequest> {
  bool _requested = false;

  void _sync() {
    final seen = ProfileScope.of(context).profile.toursSeen.contains(widget.id);
    // Permintaan tetap ada setelah tur tercatat dilihat, sampai halaman ditutup (tur yang sedang tampil tidak ikut hilang).
    if (widget.enabled && !_requested && !seen) {
      _requested = true;
      WidgetsBinding.instance.addPostFrameCallback((_) => _Tours.request(widget.id));
    } else if (!widget.enabled && _requested) {
      _requested = false;
      _Tours.release(widget.id);
    }
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    _sync();
  }

  @override
  void didUpdateWidget(TourRequest old) {
    super.didUpdateWidget(old);
    if (old.id != widget.id && _requested) {
      _requested = false;
      _Tours.release(old.id);
    }
    _sync();
  }

  @override
  void dispose() {
    if (_requested) _Tours.release(widget.id);
    super.dispose();
  }

  @override
  Widget build(BuildContext context) => const SizedBox.shrink();
}

/// Lapisan tur di atas semua halaman. Dipasang sekali lewat `MaterialApp.builder`.
class TourHost extends StatefulWidget {
  const TourHost({super.key, required this.child});
  final Widget child;

  @override
  State<TourHost> createState() => _TourHostState();
}

class _TourHostState extends State<TourHost> {
  String? _current;

  @override
  void initState() {
    super.initState();
    _Tours.requests.addListener(_pick);
  }

  @override
  void dispose() {
    _Tours.requests.removeListener(_pick);
    super.dispose();
  }

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    WidgetsBinding.instance.addPostFrameCallback((_) => _pick());
  }

  void _pick() {
    if (!mounted) return;
    final store = ProfileScope.of(context), requested = _Tours.requests.value;
    // Halaman yang meminta tur ditutup: tur ikut ditutup.
    if (_current != null && !requested.contains(_current)) setState(() => _current = null);
    if (_current != null || !store.profile.onboarded) return;
    final next = requested.where((id) => !store.profile.toursSeen.contains(id) && store.content.tours.containsKey(id)).firstOrNull;
    if (next == null) return;
    setState(() => _current = next);
    store.update((p) => p.toursSeen.contains(next) ? p : p.copyWith(toursSeen: [...p.toursSeen, next]));
  }

  void _done() {
    final id = _current;
    if (id == null) return;
    _Tours.release(id);
    setState(() => _current = null);
    WidgetsBinding.instance.addPostFrameCallback((_) => _pick());
  }

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), id = _current;
    return Stack(children: [
      widget.child,
      if (id != null) Positioned.fill(child: _TourOverlay(key: ValueKey(id), steps: store.content.tours[id]!, onDone: _done)),
    ]);
  }
}

class _TourOverlay extends StatefulWidget {
  const _TourOverlay({super.key, required this.steps, required this.onDone});
  final List<TourStep> steps;
  final VoidCallback onDone;

  @override
  State<_TourOverlay> createState() => _TourOverlayState();
}

class _TourOverlayState extends State<_TourOverlay> {
  /// Perkiraan tinggi kartu untuk memilih letak di bawah atau di atas sorotan.
  static const _cardRoom = 240.0;

  int _index = 0, _direction = 1, _tries = 0;
  Rect? _box;
  bool _located = false;

  @override
  void initState() {
    super.initState();
    WidgetsBinding.instance.addPostFrameCallback((_) => _locate());
  }

  void _go(int delta) => setState(() {
        _direction = delta;
        _index += delta;
        _box = null;
        _located = false;
        _tries = 0;
        WidgetsBinding.instance.addPostFrameCallback((_) => _locate());
      });

  /// Elemen pertama bernama target yang terlihat; sebagian dimuat lambat, jadi dicoba beberapa kali.
  BuildContext? _target(String name) {
    for (final key in _Tours.targets[name] ?? const <GlobalKey>[]) {
      final box = key.currentContext?.findRenderObject();
      if (box is RenderBox && box.attached && box.hasSize && box.size.width > 0 && box.size.height > 0) return key.currentContext;
    }
    return null;
  }

  Future<void> _locate() async {
    if (!mounted) return;
    final step = widget.steps[_index], name = step.target;
    if (name == null) return setState(() => _located = true);
    final target = _target(name);
    if (target == null) {
      if (_tries++ < 30) {
        WidgetsBinding.instance.addPostFrameCallback((_) => _locate());
        return;
      }
      if (step.optional) {
        final next = _index + _direction;
        if (next >= widget.steps.length) return widget.onDone();
        return _go(next - _index < 0 ? -1 : 1);
      }
      return setState(() => _located = true);
    }
    await Scrollable.ensureVisible(target, alignment: .5);
    if (!mounted || !target.mounted) return;
    final box = target.findRenderObject() as RenderBox, host = context.findRenderObject() as RenderBox;
    final topLeft = host.globalToLocal(box.localToGlobal(Offset.zero));
    setState(() {
      _box = (topLeft & box.size).inflate(6);
      _located = true;
    });
  }

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), t = context.tokens, language = store.profile.language;
    final labels = store.content.tourLabels[language]!, lang = language.name;
    final step = widget.steps[_index], last = _index == widget.steps.length - 1;
    final size = MediaQuery.sizeOf(context), width = math.min(360.0, size.width - 24);
    final latin = MidadType.body.style(color: t.inkMuted, size: 15).copyWith(fontFamily: Fonts.latin, height: 1.55);

    final card = Material(
      color: t.surface100,
      elevation: 8,
      shadowColor: t.scrim,
      shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.lg), side: BorderSide(color: t.line, width: 2)),
      child: Padding(
        padding: const EdgeInsets.all(Space.s4),
        child: Directionality(
          textDirection: TextDirection.ltr,
          child: Column(mainAxisSize: MainAxisSize.min, crossAxisAlignment: CrossAxisAlignment.start, children: [
            if (widget.steps.length > 1)
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 2),
                decoration: BoxDecoration(color: t.brandSoft, borderRadius: BorderRadius.circular(Radii.pill)),
                child: Text('${_index + 1} ${labels['of']} ${widget.steps.length}', style: MidadType.trSm.style(color: t.brandInk, size: 12, weight: 700)),
              ),
            const SizedBox(height: Space.s2),
            Semantics(header: true, child: Text(step.title[lang] ?? '', style: MidadType.label.style(color: t.ink, size: 18, weight: 800).copyWith(fontFamily: Fonts.latin, height: 1.35))),
            const SizedBox(height: Space.s2),
            Text(step.body[lang] ?? '', style: latin),
            const SizedBox(height: Space.s4),
            Row(children: [
              if (!last) TextButton(onPressed: widget.onDone, child: Text(labels['skip']!, style: latin.copyWith(color: t.brandInk, fontWeight: FontWeight.w700))),
              const Spacer(),
              if (_index > 0) ...[
                MidadButton(variant: ButtonVariant.secondary, onPressed: () => _go(-1), child: Text(labels['back']!, style: const TextStyle(fontFamily: Fonts.latin))),
                const SizedBox(width: Space.s2),
              ],
              MidadButton(
                onPressed: last ? widget.onDone : () => _go(1),
                child: Text(last ? labels['done']! : labels['next']!, style: const TextStyle(fontFamily: Fonts.latin)),
              ),
            ]),
          ]),
        ),
      ),
    );

    final box = _box;
    return Semantics(
      scopesRoute: true,
      namesRoute: true,
      explicitChildNodes: true,
      label: labels['dialog'],
      child: Stack(children: [
        // Lapisan gelap menahan ketukan ke halaman di bawahnya; sorotan berupa lubang dengan garis emas.
        Positioned.fill(child: GestureDetector(behavior: HitTestBehavior.opaque, onTap: () {}, child: CustomPaint(painter: _SpotPainter(box, t.gold)))),
        // Kartu di bawah sorotan, atau di atasnya bila ruang bawah tidak cukup; tanpa sorotan, di tengah layar.
        if (_located && box != null)
          Positioned(
            left: (size.width - width) / 2,
            width: width,
            top: box.bottom + 12 + _cardRoom < size.height ? box.bottom + 12 : null,
            bottom: box.bottom + 12 + _cardRoom < size.height ? null : math.max(12, size.height - box.top + 12),
            child: card,
          ),
        if (_located && box == null) Positioned.fill(child: Center(child: SizedBox(width: width, child: card))),
      ]),
    );
  }
}

class _SpotPainter extends CustomPainter {
  const _SpotPainter(this.box, this.outline);
  final Rect? box;
  final Color outline;

  @override
  void paint(Canvas canvas, Size size) {
    final dim = Paint()..color = const Color(0x8C000000);
    final all = Path()..addRect(Offset.zero & size);
    final b = box;
    if (b == null) return canvas.drawPath(all, dim);
    final hole = Path()..addRRect(RRect.fromRectAndRadius(b, const Radius.circular(Radii.lg)));
    canvas.drawPath(Path.combine(PathOperation.difference, all, hole), dim);
    canvas.drawRRect(
      RRect.fromRectAndRadius(b, const Radius.circular(Radii.lg)),
      Paint()
        ..color = outline
        ..style = PaintingStyle.stroke
        ..strokeWidth = 3,
    );
  }

  @override
  bool shouldRepaint(_SpotPainter old) => old.box != box || old.outline != outline;
}
