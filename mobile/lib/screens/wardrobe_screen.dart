import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/localized.dart';
import '../domain/mascot.dart';
import '../domain/profile.dart';
import '../domain/progress.dart';
import '../theme/theme.dart';
import '../ui/bilingual.dart';
import '../ui/button.dart';
import '../ui/mascot_view.dart';
import '../ui/midad_icon.dart';
import '../ui/page.dart';
import '../ui/ui_text.dart';
import '../ui/tour.dart';

/// Nama Arab hewan, bagian, dan pilihan lemari, sama dengan app/src/screens/Wardrobe.tsx.
const _animals = {'hudhud': 'هُدْهُدٌ', 'cat': 'قِطٌّ', 'camel': 'جَمَلٌ', 'turtle': 'سُلَحْفَاةٌ', 'oryx': 'مَهَا'};
const _slots = [
  ('color', 'اللَّوْنُ'), ('style', 'النَّمَطُ'), ('eyes', 'الْعُيُونُ'), ('mouth', 'الْفَمُ / الْمِنْقَارُ'), ('nose', 'الْأَنْفُ'), //
  ('hand', 'أَدَوَاتٌ'), ('head', 'الرَّأْسُ'), ('neck', 'الْعُنُقُ'), ('skin', 'الْكِسْوَةُ'),
];
const _names = {
  'none': 'لَا شَيْءَ', 'orange': 'بُرْتُقَالِيٌّ', 'teal': 'فَيْرُوزِيٌّ', 'pink': 'وَرْدِيٌّ', 'sky': 'سَمَاوِيٌّ', 'lavender': 'بَنَفْسَجِيٌّ', 'mint': 'نَعْنَاعِيٌّ', //
  'ginger': 'أَشْقَرُ', 'grey': 'رَمَادِيٌّ', 'black': 'أَسْوَدُ', 'sand': 'رَمْلِيٌّ', 'cream': 'كِرِيمِيٌّ', 'brown': 'بُنِّيٌّ', 'white': 'أَبْيَضُ', 'green': 'أَخْضَرُ',
  'sea': 'أَزْرَقُ', 'olive': 'زَيْتُونِيٌّ', 'coral': 'مَرْجَانِيٌّ', 'rose': 'وَرْدِيٌّ فَاتِحٌ',
  'fan': 'مِرْوَحِيٌّ', 'spiky': 'شَائِكٌ', 'curly': 'مُجَعَّدٌ', 'tuft': 'قَصِيرٌ', 'swept': 'مُنْسَدِلٌ', 'flower': 'بِزَهْرَةٍ', 'patches': 'مُبَقَّعٌ', 'tabby': 'مُخَطَّطٌ',
  'plain': 'سَادَةٌ', 'mask': 'مُقَنَّعٌ', 'fringe': 'غُرَّةٌ', 'tall': 'عَالٍ', 'bald': 'بِلَا شَعْرٍ', 'plates': 'صَفَائِحُ', 'stripes': 'خُطُوطٌ', 'spots': 'نُقَطٌ',
  'gold': 'ذَهَبِيٌّ', 'straight': 'مُسْتَقِيمٌ', 'curved': 'مُنْحَنٍ', 'short': 'قَصِيرٌ', 'spiral': 'حَلَزُونِيٌّ',
  'round': 'مُسْتَدِيرَةٌ', 'happy': 'سَعِيدَةٌ', 'sleepy': 'نَاعِسَةٌ', 'star': 'لَامِعَةٌ', 'determined': 'حَازِمَةٌ', 'wink': 'غَامِزَةٌ', 'dot': 'صَغِيرَةٌ',
  'sad': 'حَزِينَةٌ', 'up': 'إِلَى أَعْلَى', 'lashes': 'بِرُمُوشٍ', 'long': 'طَوِيلٌ', 'smile': 'مُبْتَسِمٌ', 'laugh': 'ضَاحِكٌ', 'small': 'صَغِيرٌ', 'w': 'قِطِّيٌّ',
  'tongue': 'لِسَانٌ', 'o': 'مُنْدَهِشٌ', 'grin': 'بِأَسْنَانٍ', 'frown': 'حَزِينٌ', 'flat': 'هَادِئٌ', 'tri': 'مُثَلَّثٌ', 'button': 'زِرٌّ', 'camel': 'مَنْخِرَانِ',
  'heart': 'قَلْبٌ', 'oval': 'بَيْضَوِيٌّ', 'dots': 'نُقْطَتَانِ',
  'qalam': 'قَلَمٌ', 'inkpot': 'مِحْبَرَةٌ', 'book': 'كِتَابٌ', 'lantern': 'فَانُوسٌ', 'dates': 'تَمْرٌ', 'dhow': 'سَفِينَةٌ', 'telescope': 'مِنْظَارٌ', 'scroll': 'خَرِيطَةٌ',
  'kumma': 'كُمَّةٌ', 'mussar': 'مُصَرٌّ', 'peci': 'طَاقِيَّةٌ', 'scarf': 'وِشَاحٌ', 'sailor': 'لِبَاسُ الْبَحَّارِ', 'vest': 'صُدْرِيَّةٌ', 'batik': 'بَاتِيك',
  'dishdasha': 'دِشْدَاشَةٌ', 'koko': 'قَمِيصٌ', 'nakhoda': 'رُبَّانٌ', 'scholar': 'عَالِمٌ', 'goldbisht': 'بِشْتٌ ذَهَبِيٌّ', 'nightink': 'حِبْرُ اللَّيْلِ',
};

/// Halaman Teman belajar (رَفِيقِي), setara app/src/screens/Wardrobe.tsx: pilih hewan, sesuaikan bagian, beli dengan kurma, lalu simpan.
class WardrobeScreen extends StatefulWidget {
  const WardrobeScreen({super.key});

  @override
  State<WardrobeScreen> createState() => _WardrobeScreenState();
}

class _WardrobeScreenState extends State<WardrobeScreen> {
  late MascotConfig _draft;
  String _slot = 'color';
  bool _saved = false, _ready = false;

  @override
  void didChangeDependencies() {
    super.didChangeDependencies();
    if (_ready) return;
    final store = ProfileScope.of(context);
    _draft = store.content.mascot.validate(store.profile.mascot);
    _ready = true;
  }

  MascotArt get _art => ProfileScope.of(context).content.mascot;

  /// Pilihan untuk bagian [slot] pada hewan draf.
  List<String> _options(String slot) {
    final a = _draft.animal;
    return switch (slot) {
      'color' => _art.colorsOf(a),
      'style' => _art.stylesOf(a),
      'eyes' => _art.eyes,
      'nose' => _art.hasNose(a) ? _art.noses : const [],
      'mouth' => _art.mouthsOf(a),
      'hand' => _art.hands,
      'head' => _art.heads,
      'neck' => _art.necks,
      _ => _art.skins,
    };
  }

  String _value(String slot) => switch (slot) {
        'color' => _draft.color,
        'style' => _draft.style,
        'eyes' => _draft.eyes,
        'nose' => _draft.nose ?? '',
        'mouth' => _draft.mouth,
        'hand' => _draft.hand,
        'head' => _draft.head,
        'neck' => _draft.neck,
        _ => _draft.skin,
      };

  void _select(String key) => setState(() {
        _draft = _art.validate({..._draft.toJson(), _slot: key});
        _saved = false;
      });

  void _pickAnimal(String animal) => setState(() {
        _draft = _art.validate({..._art.defaults(animal).toJson(), 'skin': _draft.skin, 'head': _draft.head, 'neck': _draft.neck, 'hand': _draft.hand});
        _saved = false;
      });

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, content = store.content, t = context.tokens, texts = content.texts;
    Localized tr(String group, String key, String ar) {
      final v = texts.wardrobe(group, key);
      return Localized(ar, v?.id ?? '', v?.en ?? '');
    }

    // Bagian yang belum dimiliki dan harus dibeli (atau terkunci karena kemajuan) sebelum disimpan.
    final needed = <(String, String)>[
      if (!content.animalEarned(p, _draft.animal)) ('animal', _draft.animal),
      if (!p.ownedSkins.contains(_draft.skin)) ('skin', _draft.skin),
      for (final slot in const ['hand', 'head', 'neck'])
        if (!p.ownedItems.contains('$slot:${_value(slot)}')) ('item', '$slot:${_value(slot)}'),
    ];
    final locked = needed.any((n) => catalogPrices['${n.$1}:${n.$2}'] == null);
    final cost = needed.fold(0, (sum, n) => sum + (catalogPrices['${n.$1}:${n.$2}'] ?? 0));

    void save() {
      if (locked || cost > p.dates) return;
      store.update((p) {
        if (p.dates < cost) return p;
        var next = p;
        for (final (category, key) in needed) {
          next = purchase(next, category, key);
        }
        return content.equipMascot(next, _draft.toJson());
      });
      setState(() => _saved = true);
    }

    final options = _options(_slot);
    return Column(crossAxisAlignment: CrossAxisAlignment.stretch, children: [
      Expanded(
        child: MidadPage(children: [
          const TourRequest('wardrobe'),
          Row(children: [
            Expanded(child: Bilingual(l('رَفِيقِي', 'Teman belajarku', 'My companion'), style: MidadType.titleSm.style(color: t.ink))),
            TourTarget('wardrobe-dates', child: Row(mainAxisSize: MainAxisSize.min, children: [
              const MidadIcon('dates', size: 24),
              const SizedBox(width: Space.s1),
              NumberText(p.dates, color: t.date),
            ])),
          ]),
          const SizedBox(height: Space.s2),
          TourTarget('wardrobe-stage', child: Container(
            height: (MediaQuery.sizeOf(context).height * .2).clamp(112.0, 160.0),
            padding: const EdgeInsets.symmetric(horizontal: Space.s4, vertical: Space.s2),
            decoration: BoxDecoration(color: t.brandSoft, border: Border.all(color: t.line, width: 2), borderRadius: BorderRadius.circular(Radii.xl)),
            child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
              AspectRatio(aspectRatio: 1, child: MascotPicture(_draft, size: 160)),
              const SizedBox(width: Space.s3),
              Flexible(
                child: Bilingual(tr('animals', _draft.animal, _animals[_draft.animal]!),
                    style: MidadType.titleMd.style(color: t.brandInk, size: 24), translationStyle: MidadType.trSm.style(size: 15, weight: 500)),
              ),
            ]),
          )),
          const SizedBox(height: Space.s3),
          TourTarget('wardrobe-animals', child: SizedBox(
            height: 150,
            child: ListView(scrollDirection: Axis.horizontal, children: [
              for (final key in _animals.keys) ...[
                _AnimalCard(
                  config: _art.defaults(key),
                  name: tr('animals', key, _animals[key]!),
                  selected: _draft.animal == key,
                  lock: content.animalEarned(p, key) ? null : _animalLock(key),
                  onTap: () => _pickAnimal(key),
                ),
                const SizedBox(width: Space.s2),
              ],
            ]),
          )),
          if (!content.animalEarned(p, _draft.animal)) ...[
            const SizedBox(height: Space.s3),
            Container(
              padding: const EdgeInsets.all(Space.s3),
              decoration: BoxDecoration(border: Border.all(color: t.line), borderRadius: BorderRadius.circular(Radii.md)),
              child: Row(crossAxisAlignment: CrossAxisAlignment.start, children: [
                MidadIcon('lock', size: 18, color: t.inkMuted),
                const SizedBox(width: Space.s2),
                Expanded(child: Bilingual(_unlockMessage(_draft.animal), style: MidadType.body.style(color: t.inkMuted, size: 15))),
              ]),
            ),
          ],
          const SizedBox(height: Space.s3),
          TourTarget('wardrobe-tabs', child: Semantics(
            label: 'أَجْزَاءُ الرَّفِيقِ',
            child: SizedBox(
              height: 64,
              child: ListView(scrollDirection: Axis.horizontal, children: [
                for (final (key, name) in _slots) ...[
                  _SlotTab(label: tr('slots', key, name), selected: _slot == key, onTap: () => setState(() => _slot = key)),
                  const SizedBox(width: Space.s2),
                ],
              ]),
            ),
          )),
          const SizedBox(height: Space.s2),
          if (options.isEmpty)
            Bilingual(l('لِلْهُدْهُدِ مِنْقَارٌ، وَلَيْسَ لَهُ أَنْفٌ.', 'Hudhud punya paruh, sehingga tidak menggunakan pilihan hidung.', 'The hoopoe has a beak and does not use nose options.'),
                style: MidadType.body.style(color: t.inkMuted))
          else
            TourTarget('wardrobe-options', child: GridView.count(
              crossAxisCount: 3,
              shrinkWrap: true,
              physics: const NeverScrollableScrollPhysics(),
              mainAxisSpacing: Space.s2,
              crossAxisSpacing: Space.s2,
              childAspectRatio: .62,
              children: [
                for (final key in options)
                  _OptionCard(
                    selected: _value(_slot) == key,
                    label: tr('names', key, _names[key] ?? key),
                    preview: _slot == 'color'
                        ? Container(
                            width: 58,
                            height: 58,
                            margin: const EdgeInsets.symmetric(vertical: Space.s4),
                            decoration: BoxDecoration(
                              shape: BoxShape.circle,
                              color: _hex(_art.bodyColor(_draft.animal, key)),
                              border: Border.all(color: t.surface100, width: 4),
                              boxShadow: [BoxShadow(color: t.lineStrong, spreadRadius: 2)],
                            ),
                          )
                        : MascotPicture(_art.validate({..._draft.toJson(), _slot: key}), size: 96),
                    badge: _badge(p, key),
                    onTap: () => _select(key),
                  ),
              ],
            )),
        ]),
      ),
      Padding(
        padding: const EdgeInsets.fromLTRB(Space.s5, Space.s2, Space.s5, Space.s3),
        child: Column(mainAxisSize: MainAxisSize.min, children: [
          TourTarget('wardrobe-save', child: MidadButton(
            expand: true,
            onPressed: locked || cost > p.dates ? null : save,
            child: locked
                ? Row(mainAxisSize: MainAxisSize.min, children: [MidadIcon('lock', size: 20, color: t.inkMuted), const SizedBox(width: Space.s2), const UiText('مُقْفَلٌ')])
                : cost > p.dates
                    ? const UiText('تَمْرُكَ لَا يَكْفِي', align: TextAlign.center)
                    : cost > 0
                        ? Row(mainAxisSize: MainAxisSize.min, children: [
                            const MidadIcon('dates', size: 20),
                            const SizedBox(width: Space.s2),
                            const UiText('اشْتَرِ وَاحْفَظْ'),
                            const SizedBox(width: Space.s2),
                            NumberText(cost, color: t.onBrand),
                          ])
                        : const UiText('احْفَظْ رَفِيقَكَ', align: TextAlign.center),
          )),
          if (_saved)
            Semantics(
              liveRegion: true,
              child: Padding(
                padding: const EdgeInsets.only(top: Space.s2),
                child: Row(mainAxisAlignment: MainAxisAlignment.center, children: [
                  MidadIcon('check', size: 18, color: t.successInk),
                  const SizedBox(width: Space.s2),
                  Flexible(child: UiText('تَمَّ الْحِفْظُ! سَيُرَافِقُكَ بِهَذَا الشَّكْلِ.', style: MidadType.caption.style(color: t.successInk))),
                ]),
              ),
            ),
        ]),
      ),
    ]);
  }

  static Color _hex(String hex) => Color(int.parse('FF${hex.substring(1)}', radix: 16));

  /// Harga atau syarat untuk pilihan yang belum dimiliki (setara `.option-price`).
  Widget? _badge(Profile p, String key) {
    final isItem = const ['hand', 'head', 'neck'].contains(_slot);
    final owned = _slot == 'skin' ? p.ownedSkins.contains(key) : isItem ? p.ownedItems.contains('$_slot:$key') : true;
    if (owned) return null;
    final price = catalogPrices['${_slot == 'skin' ? 'skin' : 'item'}:${isItem ? '$_slot:' : ''}$key'];
    final t = context.tokens;
    return Container(
      margin: const EdgeInsets.only(top: Space.s1),
      padding: const EdgeInsets.symmetric(horizontal: Space.s2, vertical: 3),
      decoration: BoxDecoration(color: t.dateSoft, borderRadius: BorderRadius.circular(Radii.sm)),
      child: Row(mainAxisSize: MainAxisSize.min, children: price != null
          ? [const MidadIcon('dates', size: 14), const SizedBox(width: Space.s1), NumberText(price, color: t.date, style: MidadType.trSm)]
          : [
              MidadIcon('lock', size: 14, color: t.date),
              const SizedBox(width: Space.s1),
              UiText(key == 'dishdasha' ? 'عُمَانُ' : 'بِالتَّقَدُّمِ', style: MidadType.caption.style(color: t.date, size: 12)),
            ]),
    );
  }

  Widget _animalLock(String key) {
    final t = context.tokens, style = MidadType.caption.style(color: t.inkMuted, size: 11);
    return Row(mainAxisSize: MainAxisSize.min, children: [
      MidadIcon('lock', size: 12, color: t.inkMuted),
      const SizedBox(width: 2),
      ...switch (key) {
        'cat' => [const MidadIcon('dates', size: 12), NumberText(200, color: t.inkMuted, style: MidadType.trSm)],
        'camel' => [UiText('الْوَحْدَةُ', style: style), const SizedBox(width: 2), NumberText(2, color: t.inkMuted, style: MidadType.trSm)],
        'turtle' => [NumberText(7, color: t.inkMuted, style: MidadType.trSm), const SizedBox(width: 2), UiText('أَيَّامٍ', style: style)],
        _ => [UiText('بُلُوغُ عُمَانَ', style: style)],
      },
    ]);
  }

  Localized _unlockMessage(String animal) => switch (animal) {
        'cat' => l('يُفْتَحُ بِمِائَتَيْ تَمْرَةٍ.', 'Kucing dapat dibeli dengan 200 kurma.', 'Unlock the cat for 200 dates.'),
        'camel' => l('يُفْتَحُ بَعْدَ الْوَحْدَةِ الثَّانِيَةِ.', 'Unta terbuka setelah lulus wahdah kedua.', 'Unlock the camel after passing unit two.'),
        'turtle' => l('يُفْتَحُ بِسِلْسِلَةِ سَبْعَةِ أَيَّامٍ.', 'Penyu terbuka setelah belajar tujuh hari berturut-turut.', 'Unlock the turtle with a seven-day streak.'),
        _ => l('يُفْتَحُ عِنْدَ الْوُصُولِ إِلَى عُمَانَ.', 'Oryx terbuka saat tiba di Oman pada level 17, di luar demo ini.', 'Unlock the oryx upon reaching Oman at level 17, beyond this demo.'),
      };
}

/// Kartu pilihan dengan batas hijau saat dipilih (setara `.customization-option` dan `.animal-picker label`).
class _Choice extends StatelessWidget {
  const _Choice({required this.selected, required this.onTap, required this.child, this.width});
  final bool selected;
  final VoidCallback onTap;
  final Widget child;
  final double? width;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return Semantics(
      inMutuallyExclusiveGroup: true,
      checked: selected,
      child: Container(
        width: width,
        decoration: BoxDecoration(
          borderRadius: BorderRadius.circular(Radii.lg),
          boxShadow: [BoxShadow(color: selected ? t.brand : t.edgeCard.color, offset: const Offset(0, 3))],
        ),
        child: Material(
          color: selected ? t.brandSoft : t.surface100,
          shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.lg), side: BorderSide(color: selected ? t.brand : t.line, width: 2)),
          clipBehavior: Clip.antiAlias,
          child: InkWell(onTap: onTap, child: Padding(padding: const EdgeInsets.fromLTRB(Space.s1, Space.s2, Space.s1, Space.s2), child: child)),
        ),
      ),
    );
  }
}

class _AnimalCard extends StatelessWidget {
  const _AnimalCard({required this.config, required this.name, required this.selected, required this.lock, required this.onTap});
  final MascotConfig config;
  final Localized name;
  final bool selected;
  final Widget? lock;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    final picture = MascotPicture(config, size: 64);
    return _Choice(
      width: 88,
      selected: selected,
      onTap: onTap,
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        lock == null ? picture : ColorFiltered(colorFilter: const ColorFilter.matrix(_partialGray), child: picture),
        Bilingual(name, align: TextAlign.center, style: MidadType.label.style(color: t.ink, size: 15), translationStyle: MidadType.trSm.style(size: 11)),
        ?lock,
      ]),
    );
  }

  /// Abu-abu 65% (setara `filter: grayscale(.65)`).
  static const _partialGray = <double>[
    0.4881, 0.4649, 0.0469, 0, 0, //
    0.1382, 0.8149, 0.0469, 0, 0,
    0.1382, 0.4649, 0.3969, 0, 0,
    0, 0, 0, 1, 0,
  ];
}

class _SlotTab extends StatelessWidget {
  const _SlotTab({required this.label, required this.selected, required this.onTap});
  final Localized label;
  final bool selected;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens, color = selected ? t.surface000 : t.inkMuted;
    return Semantics(
      selected: selected,
      button: true,
      child: Material(
        color: selected ? t.ink : t.surface100,
        shape: RoundedRectangleBorder(borderRadius: BorderRadius.circular(Radii.md), side: BorderSide(color: selected ? t.ink : t.line, width: 2)),
        child: InkWell(
          borderRadius: BorderRadius.circular(Radii.md),
          onTap: onTap,
          child: Padding(
            padding: const EdgeInsets.symmetric(horizontal: Space.s4, vertical: Space.s1),
            child: Center(
              child: Bilingual(label,
                  align: TextAlign.center, style: MidadType.label.style(color: color), translationStyle: MidadType.trSm.style(color: color, weight: 500)),
            ),
          ),
        ),
      ),
    );
  }
}

class _OptionCard extends StatelessWidget {
  const _OptionCard({required this.selected, required this.label, required this.preview, required this.badge, required this.onTap});
  final bool selected;
  final Localized label;
  final Widget preview;
  final Widget? badge;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    final t = context.tokens;
    return _Choice(
      selected: selected,
      onTap: onTap,
      child: Column(mainAxisSize: MainAxisSize.min, children: [
        preview,
        Flexible(child: Bilingual(label, align: TextAlign.center, style: MidadType.label.style(color: t.ink, size: 15), translationStyle: MidadType.trSm.style(size: 11))),
        ?badge,
      ]),
    );
  }
}
