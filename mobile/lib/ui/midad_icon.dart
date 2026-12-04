import 'package:flutter_svg/flutter_svg.dart';
import 'package:material_ui/material_ui.dart';

/// Ikon Midad, setara `Icon` di app/src/ui/Icon.tsx. Urutan sumber sama dengan web:
/// ilustrasi SVG berwarna, lalu gambar raster (kurma, lentera), lalu ikon garis 24 px.
/// Nama yang tidak dikenal memakai ilustrasi buku.
class MidadIcon extends StatelessWidget {
  const MidadIcon(this.name, {super.key, this.size = 24, this.width, this.color, this.stroke = 2.5});

  final String name;
  final double size;

  /// Lebar bila berbeda dari tinggi, mis. ikon bilah navigasi 44 × 32.
  final double? width;

  /// Warna ikon garis; bawaan mengikuti [IconTheme].
  final Color? color;

  /// Tebal garis ikon garis dalam piksel tampil, mengikuti tebal teks di sampingnya: 2 untuk teks 500–600,
  /// 2,5 untuk label tebal 700 dan ikon tunggal yang ditonjolkan.
  final double stroke;

  static const _illustrated = {
    'star': 'star', 'book': 'book', 'compass': 'compass', 'chest': 'chest', 'drop': 'ink-drop', //
    'route': 'journey', 'trophy': 'trophy', 'pen': 'qalam', 'wardrobe': 'wardrobe',
  };
  static const _raster = {'dates', 'lantern'};

  /// Path ikon garis (viewBox 24 × 24), sama dengan `paths` di Icon.tsx.
  static const _paths = {
    'return': 'm15 3 5 5-5 5m5-5H9a5 5 0 0 0 0 10h3',
    'person': 'M8 6a4 4 0 1 0 8 0 4 4 0 0 0-8 0ZM4 22v-2a8 8 0 0 1 16 0v2',
    'lantern': 'M9 4h6m-3-2v2M8 8h8l2 12H6L8 8Zm1-4L7 8m8-4 2 4m-5 3v5',
    'dates': 'M12 5c-5 0-8 4-8 9s4 8 8 7c4 1 8-2 8-7s-3-9-8-9Zm0 0c0-3 2-4 4-4m-4 7-2 9',
    'check': 'm5 12 4 4L19 6',
    'cross': 'm6 6 12 12M6 18 18 6',
    'lock': 'M7 10V7a5 5 0 0 1 10 0v3M5 10h14v11H5V10Zm7 4v3',
    'stop': 'M7 7h10v10H7Z',
    'sound': 'M3 9h4l5-5v16l-5-5H3V9Zm13-2a7 7 0 0 1 0 10m3-13a11 11 0 0 1 0 16',
    'mic': 'M9 5a3 3 0 0 1 6 0v7a3 3 0 0 1-6 0V5Zm-4 6a7 7 0 0 0 14 0m-7 7v4m-4 0h8',
    'sun': 'M8 12a4 4 0 1 0 8 0 4 4 0 0 0-8 0ZM12 1v2m0 18v2M1 12h2m18 0h2M4 4l2 2m12 12 2 2M4 20l2-2M18 6l2-2',
    'moon': 'M21 13A9 9 0 0 1 11 3 9 9 0 1 0 21 13Z',
    'translate': 'M2 4h12M8 2v2m-4 3c1 5 5 8 10 9M12 4c0 6-4 10-10 12m11 5 5-12 5 12m-8-4h6',
    'globe': 'M2 12a10 10 0 1 0 20 0 10 10 0 0 0-20 0Zm0 0h20M12 2c-6 5-6 15 0 20 6-5 6-15 0-20Z',
    'heart': 'M12 21 3 12C-3 5 7-2 12 5 17-2 27 5 21 12l-9 9Z',
    'greeting': 'M4 12a8 8 0 1 1 3 6l-5 3 2-6m4-5h8m-8 4h5',
    'question': 'M2 12a10 10 0 1 0 20 0 10 10 0 0 0-20 0Zm7-4a3 3 0 0 1 6 1c0 2-3 2-3 4m0 4v.1',
    'phone': 'M7 2h10v20H7V2Zm0 4h10M7 18h10m-6 2h2',
    'plus': 'M12 4v16M4 12h16',
    'back': 'm9 5 7 7-7 7',
    'repeat': 'M4 7h12a5 5 0 0 1 0 10H4m4-14L4 7l4 4m0 2-4 4 4 4',
  };

  /// Ikon berupa gambar (ilustrasi atau raster), yang di web ditampilkan sedikit lebih besar dari ikon garis.
  static bool isPicture(String name) => _illustrated.containsKey(name) || _raster.contains(name) || !_paths.containsKey(name);

  @override
  Widget build(BuildContext context) {
    final w = width ?? size;
    final illustrated = _illustrated[name] ?? (_paths.containsKey(name) || _raster.contains(name) ? null : 'book');
    if (illustrated != null) {
      return SvgPicture.asset('assets/content/ikon/$illustrated.svg', width: w, height: size, fit: BoxFit.contain, excludeFromSemantics: true);
    }
    if (_raster.contains(name)) {
      return Image.asset('assets/content/icons/$name.webp', width: w, height: size, fit: BoxFit.contain, excludeFromSemantics: true);
    }
    final ink = color ?? IconTheme.of(context).color ?? DefaultTextStyle.of(context).style.color!;
    final strokeWidth = (stroke * 24 / size).toStringAsFixed(2);
    return SvgPicture.string(
      '<svg viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="$strokeWidth" stroke-linecap="round" stroke-linejoin="round">'
      '<path d="${_paths[name]}"/></svg>',
      width: w,
      height: size,
      theme: SvgTheme(currentColor: ink),
      excludeFromSemantics: true,
    );
  }
}
