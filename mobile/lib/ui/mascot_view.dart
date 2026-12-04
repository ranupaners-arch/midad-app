import 'package:flutter_svg/flutter_svg.dart';
import 'package:material_ui/material_ui.dart';

import '../data/profile_store.dart';
import '../domain/mascot.dart';

/// Maskot pengguna, setara `Mascot` di app/src/ui/Common.tsx: konfigurasi dari profil, dengan [config] sebagai penimpa
/// (mis. pratinjau lemari) dan [emote] untuk ekspresi sesaat. Dekoratif bagi pembaca layar.
class MascotView extends StatelessWidget {
  const MascotView({super.key, this.size = 68, this.emote, this.config});

  final double size;

  /// `cheer`, `sad`, `think`, `surprised`, atau `sleep`.
  final String? emote;

  /// Konfigurasi utuh atau sebagian yang menimpa maskot profil.
  final Map<String, dynamic>? config;

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), art = store.content.mascot;
    final cfg = art.validate({...store.profile.mascot, ...?config, 'emote': ?emote});
    return ExcludeSemantics(child: SvgPicture.string(art.render(cfg), width: size, height: size, fit: BoxFit.contain));
  }
}

/// Maskot pengguna menaiki kendaraan hijrah (setara `Vehicle` di Common.tsx), rasio 512 × 320.
class VehicleView extends StatelessWidget {
  const VehicleView({super.key, this.id = 'pinisi', this.width = 300});

  final String id;
  final double width;

  @override
  Widget build(BuildContext context) {
    final store = ProfileScope.of(context), art = store.content.mascot;
    final svg = art.ride(art.isVehicle(id) ? id : 'pinisi', art.validate(store.profile.mascot));
    return ExcludeSemantics(child: SvgPicture.string(svg, width: width, height: width * 320 / 512, fit: BoxFit.contain));
  }
}

/// Maskot dari konfigurasi lepas (teman di adegan kosakata, pilihan hewan di lemari), tanpa profil.
class MascotPicture extends StatelessWidget {
  const MascotPicture(this.config, {super.key, this.size = 68});

  final MascotConfig config;
  final double size;

  @override
  Widget build(BuildContext context) {
    final art = ProfileScope.of(context).content.mascot;
    return ExcludeSemantics(child: SvgPicture.string(art.render(config), width: size, height: size, fit: BoxFit.contain));
  }
}
