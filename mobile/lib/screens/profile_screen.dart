import 'dart:convert';

import 'package:file_picker/file_picker.dart';
import 'package:go_router/go_router.dart';
import 'package:material_ui/material_ui.dart';
import 'package:share_plus/share_plus.dart';

import '../data/profile_store.dart';
import '../domain/localized.dart';
import '../domain/profile.dart';
import '../domain/progress.dart';
import '../theme/theme.dart';
import '../ui/bilingual.dart';
import '../ui/button.dart';
import '../ui/companion.dart';
import '../ui/dialog.dart';
import '../ui/item_info.dart';
import '../ui/midad_icon.dart';
import '../ui/page.dart';
import '../ui/progress_bar.dart';
import '../ui/settings.dart';
import '../ui/ui_text.dart';
import '../ui/tour.dart';

/// Halaman Akun (حِسَابِي), setara app/src/screens/Profile.tsx: ringkasan, kemajuan, pengaturan belajar, tetes bantuan,
/// aplikasi, cadangan data, dan mulai ulang. Mode Demo dan pemasangan PWA hanya ada di web.
class ProfileScreen extends StatefulWidget {
  const ProfileScreen({super.key});

  @override
  State<ProfileScreen> createState() => _ProfileScreenState();
}

class _ProfileScreenState extends State<ProfileScreen> {
  String? _message;

  Future<void> _export() async {
    final p = ProfileScope.of(context).profile, name = 'midad-progress-${localDay()}.json';
    final bytes = utf8.encode(const JsonEncoder.withIndent('  ').convert(p.toJson()));
    await SharePlus.instance.share(ShareParams(files: [XFile.fromData(bytes, mimeType: 'application/json', name: name)], fileNameOverrides: [name]));
  }

  Future<void> _import() async {
    final store = ProfileScope.of(context);
    try {
      final files = await FilePicker.pickFiles(type: FileType.custom, allowedExtensions: const ['json']);
      if (files.isEmpty) return;
      final file = files.first;
      if ((await file.length() ?? 0) > 200000) throw const FormatException('Berkas terlalu besar');
      final candidate = Profile.fromJson(jsonDecode(utf8.decode(await file.xFile.readAsBytes())), store.content);
      setState(() => _message = null);
      if (mounted) _confirmImport(candidate);
    } catch (_) {
      setState(() => _message = 'تَعَذَّرَ قِرَاءَةُ الْمِلَفِ. اِخْتَرْ نُسْخَةً صَحِيحَةً مِنْ مِدَاد.');
    }
  }

  void _confirmImport(Profile candidate) {
    final store = ProfileScope.of(context), t = context.tokens;
    showMidadDialog(context, title: 'اسْتِعَادَةُ النُّسْخَةِ؟', builder: (close) => [
          Bilingual(
            l('سَتَحِلُّ النُّسْخَةُ مَحَلَّ تَقَدُّمِكَ الْحَالِيِّ فِي هَذَا الْمُتَصَفِّحِ.', 'Cadangan ini akan menggantikan progres saat ini di perangkat ini.', 'This backup will replace your current progress on this device.'),
            force: true,
            style: MidadType.body.style(color: t.ink),
          ),
          const SizedBox(height: Space.s3),
          Text('${candidate.rewardedUnits.length} units · ${candidate.xp} XP', textDirection: TextDirection.ltr, style: MidadType.number.style(color: t.inkMuted)),
          const SizedBox(height: Space.s5),
          MidadButton(expand: true, variant: ButtonVariant.secondary, onPressed: close, child: const UiText('إِلْغَاءٌ', align: TextAlign.center)),
          const SizedBox(height: Space.s3),
          MidadButton(
            expand: true,
            onPressed: () {
              close();
              store.restore(candidate);
              context.go('/');
            },
            child: const UiText('اسْتَعِدْ النُّسْخَةَ', align: TextAlign.center),
          ),
        ]);
  }

  void _confirmReset() {
    final store = ProfileScope.of(context), t = context.tokens;
    showMidadDialog(context, title: 'إِعَادَةُ الْبَدْءِ؟', builder: (close) => [
          Bilingual(
            l('سَيُحْذَفُ تَقَدُّمُكَ وَرَفِيقُكَ مِنْ هَذَا الْمُتَصَفِّحِ. اِحْفَظْ نُسْخَةً إِنْ أَرَدْتَ الْعَوْدَةَ إِلَيْهِ.',
                'Ini menghapus progres dan maskot dari perangkat ini. Simpan cadangan dahulu jika diperlukan.', 'This deletes your progress and companion from this device. Export a backup first if needed.'),
            force: true,
            style: MidadType.body.style(color: t.ink),
          ),
          const SizedBox(height: Space.s5),
          MidadButton(expand: true, variant: ButtonVariant.secondary, onPressed: close, child: const UiText('اِحْتَفِظْ بِتَقَدُّمِي', align: TextAlign.center)),
          const SizedBox(height: Space.s3),
          MidadButton(
            expand: true,
            variant: ButtonVariant.danger,
            onPressed: () {
              close();
              store.reset();
            },
            child: const UiText('احْذِفْ وَابْدَأْ مِنْ جَدِيدٍ', align: TextAlign.center),
          ),
        ]);
  }

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), p = store.profile, content = store.content, t = context.tokens;
    final mastered = p.mastery.values.where((n) => n >= 3).length, reviews = content.pendingReviews(p).length;
    final hintsBoughtOut = p.hintDay == localDay() && p.hintsPurchased >= 5;
    Widget stat(String value, String label, String? item) => Expanded(
          child: Stack(children: [
            Container(
              padding: const EdgeInsets.symmetric(vertical: Space.s3, horizontal: Space.s1),
              decoration: BoxDecoration(color: t.surface100, border: Border.all(color: t.line, width: 2), borderRadius: BorderRadius.circular(Radii.md)),
              child: Column(children: [
                NumberText(value, color: t.ink, style: MidadType.numLg),
                UiText(label, align: TextAlign.center, style: MidadType.caption.style(color: t.inkMuted, size: 12), translationStyle: MidadType.trSm.style(size: 11)),
              ]),
            ),
            if (item != null)
              PositionedDirectional(
                top: 0,
                start: 0,
                child: Semantics(
                  label: content.texts.items[item]?.name.ar,
                  button: true,
                  excludeSemantics: true,
                  child: IconButton(onPressed: () => showItemInfo(context, item), icon: MidadIcon('question', size: 18, color: t.inkMuted)),
                ),
              ),
          ]),
        );

    return MidadPage(children: [
      const TourRequest('profile'),
      Bilingual(l('حِسَابِي', 'Profil dan pengaturan', 'Profile and settings'), style: MidadType.titleLg.style(color: t.ink)),
      const SizedBox(height: Space.s4),
      Row(children: [
        const Companion(size: 120, bubbles: true),
        const SizedBox(width: Space.s4),
        Expanded(
          child: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            UiText('الْمُسْتَوَى', style: MidadType.caption.style(color: t.inkMuted)),
            Container(
              margin: const EdgeInsets.symmetric(vertical: Space.s1),
              padding: const EdgeInsets.symmetric(horizontal: Space.s2, vertical: 2),
              decoration: BoxDecoration(color: t.brandSoft, borderRadius: BorderRadius.circular(Radii.sm)),
              child: Text('A1', textDirection: TextDirection.ltr, style: MidadType.number.style(color: t.brandInk)),
            ),
            TextButton(
              onPressed: () => context.go('/wardrobe'),
              child: Bilingual(l('غَيِّرْ رَفِيقَكَ', 'Ubah teman belajar', 'Change companion'), style: MidadType.label.style(color: t.brandInk, size: 15)),
            ),
          ]),
        ),
      ]),
      const SizedBox(height: Space.s3),
      TourTarget('profile-stats', child: Row(children: [
        stat('${streak(p)}', 'أَيَّامٌ مُتَتَالِيَةٌ', 'streak'),
        const SizedBox(width: Space.s2),
        stat('$mastered', 'كَلِمَاتٌ مَحْفُوظَةٌ', 'mastery'),
        const SizedBox(width: Space.s2),
        stat('${p.rewardedUnits.length}', 'وَحَدَاتٌ مُكْتَمِلَةٌ', null),
      ])),
      SettingsGroup(title: l('تَقَدُّمُ الرِّحْلَةِ', 'Kemajuan', 'Progress'), children: [
        for (final u in content.units)
          SettingsRow(
            title: Bilingual(u.title),
            trailing: NumberText('${p.bestScores['${u.id}'] ?? 0}%', color: t.brandInk),
            below: ProgressBar(value: p.bestScores['${u.id}'] ?? 0, height: 8, label: 'أَفْضَلُ نَتِيجَةٍ: ${u.title.ar}'),
          ),
        if (reviews > 0 || p.reviewSession != null)
          SettingsRow(
            icon: 'repeat',
            title: const UiText('رَاجِعْ مَا فَاتَكَ'),
            trailing: NumberText(reviews, color: t.brandInk),
            onTap: () => context.go('/review'),
          ),
        if (content.allUnitsRewarded(p)) SettingsRow(icon: 'trophy', title: const UiText('حَصِيلَةُ رِحْلَتِي'), onTap: () => context.go('/summary')),
      ]),
      TourTarget('profile-settings', child: SettingsGroup(title: l('التَّعَلُّمُ', 'Belajar', 'Learning'), children: [
        SettingsRow(
          icon: 'translate',
          title: Bilingual(l('إِظْهَارُ التَّرْجَمَةِ', 'Tampilkan terjemahan', 'Show translation')),
          status: Bilingual(p.translation ? l('مُفَعَّلَةٌ', 'Aktif: arti tampil di bawah teks Arab', 'On: meanings show under the Arabic') : l('مُتَوَقِّفَةٌ', 'Nonaktif', 'Off')),
          trailing: MidadSwitch(value: p.translation, onChanged: (v) => store.update((p) => p.copyWith(translation: v))),
        ),
        SettingsRow(
          icon: 'globe',
          title: Bilingual(l('لُغَةُ التَّرْجَمَةِ', 'Bahasa terjemahan', 'Translation language')),
          below: Segmented<Language>(
            options: [
              (Language.id, Text('Indonesia', textDirection: TextDirection.ltr, style: MidadType.label.style(size: 15).copyWith(fontFamily: Fonts.latin))),
              (Language.en, Text('English', textDirection: TextDirection.ltr, style: MidadType.label.style(size: 15).copyWith(fontFamily: Fonts.latin))),
            ],
            value: p.language,
            onChanged: (v) => store.update((p) => p.copyWith(language: v)),
          ),
        ),
        SettingsRow(
          icon: 'sound',
          title: Bilingual(l('الْمُؤَثِّرَاتُ الصَّوْتِيَّةُ', 'Bunyi benar dan salah', 'Answer sound effects')),
          status: Bilingual(p.sound ? l('مُفَعَّلَةٌ', 'Aktif', 'On') : l('مُتَوَقِّفَةٌ', 'Nonaktif', 'Off')),
          trailing: MidadSwitch(value: p.sound, onChanged: (v) => store.update((p) => p.copyWith(sound: v))),
        ),
        SettingsRow(
          icon: p.theme == ThemePreference.dark ? 'moon' : 'sun',
          title: Bilingual(l('الْمَظْهَرُ', 'Tema', 'Appearance')),
          below: Segmented<ThemePreference>(
            options: const [
              (ThemePreference.system, UiText('حَسَبَ الْجِهَازِ', align: TextAlign.center)),
              (ThemePreference.light, UiText('فَاتِحٌ', align: TextAlign.center)),
              (ThemePreference.dark, UiText('دَاكِنٌ', align: TextAlign.center)),
            ],
            value: p.theme,
            onChanged: (v) => store.update((p) => p.copyWith(theme: v)),
          ),
        ),
      ])),
      TourTarget('profile-hints', child: SettingsGroup(title: l('قَطَرَاتُ الْمُسَاعَدَةِ', 'Tetes bantuan', 'Help drops'), children: [
        SettingsRow(
          icon: 'drop',
          title: UiLine([Digits(availableHints(p)), 'قَطَرَاتٍ مُتَاحَةٍ']),
          status: Bilingual(l('ثَلَاثُ قَطَرَاتٍ مَجَّانِيَّةٍ كُلَّ يَوْمٍ. الْقَطْرَةُ الْإِضَافِيَّةُ بِعَشْرِ تَمَرَاتٍ، بِحَدٍّ أَقْصَى خَمْسِ قَطَرَاتٍ فِي الْيَوْمِ.',
              'Tiga petunjuk gratis per hari. Tambahan seharga 10 kurma, maksimal lima pembelian per hari. Satu petunjuk per soal; XP soal menjadi setengah.',
              'Three free hints each day. Extra hints cost 10 dates, at most five purchases a day. One hint per question; that question earns half XP.')),
          trailing: Semantics(
            label: content.texts.items['hint']?.name.ar,
            button: true,
            excludeSemantics: true,
            child: IconButton(onPressed: () => showItemInfo(context, 'hint'), icon: MidadIcon('question', size: 18, color: t.inkMuted)),
          ),
          below: Align(
            alignment: AlignmentDirectional.centerStart,
            child: MidadButton(
              variant: ButtonVariant.secondary,
              onPressed: p.dates < 10 || hintsBoughtOut ? null : () => store.update(buyHint),
              child: Row(mainAxisSize: MainAxisSize.min, children: [
                const MidadIcon('dates', size: 20),
                const SizedBox(width: Space.s2),
                const UiText('قَطْرَةٌ إِضَافِيَّةٌ ·'),
                const SizedBox(width: Space.s1),
                NumberText(10, color: t.brandInk),
              ]),
            ),
          ),
        ),
      ])),
      SettingsGroup(title: l('التَّطْبِيقُ', 'Aplikasi', 'App'), children: [
        SettingsRow(
          icon: 'check',
          title: const UiText('بِدُونِ اتِّصَالٍ'),
          status: Bilingual(l('دُرُوسُكَ جَاهِزَةٌ بِدُونِ اتِّصَالٍ.', 'Pelajaran, maskot, dan font siap digunakan offline.', 'Lessons, your companion and fonts are ready offline.')),
        ),
        SettingsRow(
          icon: 'mic',
          title: const UiText('الصَّوْتُ وَالْمِيكْرُوفُونُ'),
          status: Bilingual(l(
            'تَسْتَخْدِمُ الدُّرُوسُ تَسْجِيلَاتٍ صَوْتِيَّةً، وَصَوْتَ الْجِهَازِ عِنْدَ تَعَذُّرِهَا. يَحْتَاجُ التَّدَرُّبُ عَلَى النُّطْقِ إِلَى إِذْنِ الْمِيكْرُوفُونِ وَقَدْ يَحْتَاجُ إِلَى الْإِنْتَرْنِتِ.',
            'Pelajaran menyediakan audio; suara Arab perangkat digunakan sebagai cadangan. Pengenalan suara memerlukan izin mikrofon dan dapat membutuhkan internet.',
            'Lessons provide audio, with the device’s Arabic voice as a fallback. Speech recognition requires microphone permission and may need internet access.',
          )),
        ),
        TourTarget('profile-tour', child: SettingsRow(
          icon: 'compass',
          title: Bilingual(l('شَاهِدِ الدَّلِيلَ مَرَّةً أُخْرَى', 'Lihat tutorial lagi', 'View the tutorial again'), force: true),
          onTap: () {
            store.update((p) => p.copyWith(toursSeen: const []));
            context.go('/');
          },
        )),
      ]),
      TourTarget('profile-data', child: SettingsGroup(title: l('بَيَانَاتُكَ', 'Data', 'Data'), children: [
        SettingsRow(
          icon: 'book',
          title: Bilingual(l('تَقَدُّمُكَ مَحْفُوظٌ فِي هَذَا الْمُتَصَفِّحِ. اِحْفَظْ نُسْخَةً لِنَقْلِهِ.', 'Progres tersimpan di perangkat ini. Ekspor cadangan untuk memindahkannya, termasuk ke versi web.',
              'Progress is saved on this device. Export a backup to transfer it, including to the web version.'),
              style: MidadType.body.style(color: t.ink)),
          status: Column(crossAxisAlignment: CrossAxisAlignment.start, children: [
            if (store.storageError) UiText('الْحِفْظُ غَيْرُ مُتَاحٍ حَالِيًّا. صَدِّرْ نُسْخَةً لِحِفْظِ تَقَدُّمِكَ.', style: MidadType.caption.style(color: t.dangerInk)),
            if (_message != null) Semantics(liveRegion: true, child: UiText(_message!, style: MidadType.caption.style(color: t.dangerInk))),
          ]),
          below: Row(children: [
            Expanded(child: MidadButton(expand: true, variant: ButtonVariant.secondary, onPressed: _export, child: const UiText('حِفْظُ نُسْخَةٍ', align: TextAlign.center))),
            const SizedBox(width: Space.s3),
            Expanded(child: MidadButton(expand: true, variant: ButtonVariant.secondary, onPressed: _import, child: const UiText('اسْتِعَادَةُ نُسْخَةٍ', align: TextAlign.center))),
          ]),
        ),
      ])),
      SettingsGroup(title: l('مِنْطَقَةُ الْحَذَرِ', 'Zona berbahaya', 'Danger zone'), danger: true, children: [
        SettingsRow(
          icon: 'cross',
          danger: true,
          title: const UiText('إِعَادَةُ الْبَدْءِ'),
          status: Bilingual(l('يَحْذِفُ التَّقَدُّمَ وَالرَّفِيقَ مِنْ هَذَا الْمُتَصَفِّحِ.', 'Menghapus progres dan teman belajar dari perangkat ini.', 'Deletes your progress and companion from this device.')),
          onTap: _confirmReset,
        ),
      ]),
      const SizedBox(height: Space.s6),
      Text('Midad · Demo 0.1', textAlign: TextAlign.center, textDirection: TextDirection.ltr, style: MidadType.trSm.style(color: t.inkMuted)),
    ]);
  }
}
