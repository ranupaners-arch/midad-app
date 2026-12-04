/// Maskot dan kendaraan Midad, setara design-system/assets/maskot/mascot.mjs dan vehicles.mjs.
///
/// Gambar tidak ditulis ulang di Dart: scripts/sync-mobile.mjs menjalankan mascot.js dan vehicles.js lalu mengekspor
/// setiap lapisan sebagai potongan SVG ke `assets/content/mascot.json`. Kelas ini memvalidasi konfigurasi dan menyusun
/// lapisan dengan urutan yang sama seperti `render()` dan `ride()` di web.
library;

Map<String, dynamic> _map(Object? v) => (v as Map).cast<String, dynamic>();
Map<String, String> _strings(Object? v) => _map(v).map((k, v) => MapEntry(k, v as String));

/// Konfigurasi maskot dengan bentuk JSON yang sama seperti `MascotConfig` di web.
class MascotConfig {
  const MascotConfig({
    required this.animal,
    required this.color,
    required this.style,
    required this.eyes,
    required this.mouth,
    required this.nose,
    required this.hand,
    required this.head,
    required this.neck,
    required this.skin,
    this.emote,
    this.mark,
  });

  final String animal;
  final String color;
  final String style;
  final String eyes;

  /// Paruh untuk hudhud, mulut untuk hewan lain.
  final String mouth;

  /// Null untuk hudhud (tidak punya hidung).
  final String? nose;
  final String hand;
  final String head;
  final String neck;
  final String skin;
  final String? emote;

  /// Penanda tokoh cerita (`female`), bukan item lemari.
  final String? mark;

  Map<String, dynamic> toJson() => {
        'animal': animal,
        'color': color,
        'style': style,
        'eyes': eyes,
        'mouth': mouth,
        'nose': nose,
        'hand': hand,
        'head': head,
        'neck': neck,
        'skin': skin,
        if (emote != null) 'emote': emote,
        if (mark != null) 'mark': mark,
      };
}

class _Animal {
  _Animal(Map<String, dynamic> j)
      : colors = _map(j['colors']).map((k, v) => MapEntry(k, (v as List).cast<String>())),
        styles = (j['styles'] as List).cast<String>(),
        defaults = _map(j['defaults']),
        limb = j['limb'] as String,
        legs = j['legs'] as String,
        beak = j['mouthKind'] == 'beak',
        hasNose = j['hasNose'] == true,
        back = _strings(j['back']),
        over = _strings(j['over']);

  final Map<String, List<String>> colors;
  final List<String> styles;
  final Map<String, dynamic> defaults;
  final String limb;
  final String legs;
  final bool beak;
  final bool hasNose;
  final Map<String, String> back;
  final Map<String, String> over;
}

/// Kendaraan hijrah: nama (ar, id, en), wilayah, dan apakah berlayar.
class VehicleInfo {
  const VehicleInfo({required this.name, required this.region, required this.sea});
  final List<String> name;
  final String region;
  final bool sea;
}

class MascotArt {
  MascotArt(Map<String, dynamic> j)
      : _sw = j['sw'] as String,
        _bodyD = j['bodyD'] as String,
        _shadow = j['shadow'] as String,
        _legs = _strings(j['legs']),
        _limbs = _map(j['limbs']).map((k, v) => MapEntry(k, _strings(v))),
        _animals = _map(j['animals']).map((k, v) => MapEntry(k, _Animal(_map(v)))),
        _eyes = _strings(j['eyes']),
        _beaks = _strings(j['beaks']),
        _mouths = _strings(j['mouths']),
        _noses = _strings(j['noses']),
        _head = _strings(j['head']),
        _neck = _strings(j['neck']),
        _hand = _strings(j['hand']),
        _marks = _map(j['marks']).map((k, v) => MapEntry(k, _strings(v))),
        _skins = _map(j['skins']).map((k, v) => MapEntry(k, _strings(v))),
        tiers = _strings(j['tiers']),
        _emotes = _map(j['emotes']),
        _waves = _map(j['vehicles'])['waves'] as String,
        _sand = _map(j['vehicles'])['sand'] as String,
        _vehicles = _map(_map(j['vehicles'])['list']).map((k, v) => MapEntry(k, _map(v)));

  final String _sw, _bodyD, _shadow, _waves, _sand;
  final Map<String, String> _legs, _eyes, _beaks, _mouths, _noses, _head, _neck, _hand;
  final Map<String, Map<String, String>> _limbs, _marks, _skins;
  final Map<String, _Animal> _animals;
  final Map<String, dynamic> _emotes;
  final Map<String, Map<String, dynamic>> _vehicles;

  /// Warna setiap tingkat skin (`common`, `rare`, `epic`, `legendary`).
  final Map<String, String> tiers;

  List<String> get animals => _animals.keys.toList();
  List<String> colorsOf(String animal) => _animals[animal]!.colors.keys.toList();
  List<String> stylesOf(String animal) => _animals[animal]!.styles;
  List<String> get eyes => _eyes.keys.toList();
  List<String> mouthsOf(String animal) => (_animals[animal]!.beak ? _beaks : _mouths).keys.toList();
  bool hasNose(String animal) => _animals[animal]!.hasNose;
  List<String> get noses => _noses.keys.toList();
  List<String> get hands => _hand.keys.toList();
  List<String> get heads => _head.keys.toList();
  List<String> get necks => _neck.keys.toList();
  List<String> get skins => _skins.keys.toList();
  String? skinTier(String skin) => _skins[skin]?['tier'];

  /// Warna badan hewan untuk contoh warna di lemari.
  String bodyColor(String animal, String color) => _animals[animal]!.colors[color]![0];

  bool isVehicle(String id) => _vehicles.containsKey(id);
  VehicleInfo vehicle(String id) {
    final v = _vehicles[id] ?? _vehicles['baghlah']!;
    return VehicleInfo(name: (v['name'] as List).cast<String>(), region: v['region'] as String, sea: v['sea'] == true);
  }

  /// Konfigurasi bawaan hewan (setara `defaults()`), dengan skin `none`.
  MascotConfig defaults(String animal) => validate({'animal': animal});

  /// Membersihkan konfigurasi (mis. dari profil): nilai yang tidak dikenal diganti nilai bawaan hewan itu. Setara `validateMascotConfig`.
  MascotConfig validate(Object? raw) {
    final cfg = raw is Map ? raw.cast<String, dynamic>() : const <String, dynamic>{};
    final name = _animals.containsKey(cfg['animal']) ? cfg['animal'] as String : 'hudhud';
    final a = _animals[name]!, d = a.defaults;
    String pick(String key, bool Function(Object?) ok) => ok(cfg[key]) ? cfg[key] as String : d[key] as String;
    final emote = cfg['emote'], mark = cfg['mark'];
    return MascotConfig(
      animal: name,
      color: pick('color', (v) => a.colors.containsKey(v)),
      style: pick('style', (v) => a.styles.contains(v)),
      eyes: pick('eyes', (v) => _eyes.containsKey(v)),
      mouth: pick('mouth', (v) => (a.beak ? _beaks : _mouths).containsKey(v)),
      nose: a.hasNose ? pick('nose', (v) => _noses.containsKey(v)) : null,
      hand: pick('hand', (v) => _hand.containsKey(v)),
      head: pick('head', (v) => _head.containsKey(v)),
      neck: pick('neck', (v) => _neck.containsKey(v)),
      skin: _skins.containsKey(cfg['skin']) ? cfg['skin'] as String : 'none',
      emote: _emotes.containsKey(emote) ? emote as String : null,
      mark: _marks.containsKey(mark) && mark != 'none' ? mark as String : null,
    );
  }

  /// Isi gambar maskot di kanvas 512 × 512, tanpa elemen `<svg>` luar (setara isi `render()`).
  /// ID hanya perlu unik di dalam satu gambar, karena setiap gambar di aplikasi adalah dokumen SVG tersendiri.
  String _body(MascotConfig c, String id) {
    final a = _animals[c.animal]!;
    final emote = c.emote == null ? null : _map(_emotes[c.emote]);
    var eyes = c.eyes, mouthKey = c.mouth;
    if (emote != null) {
      eyes = emote['eyes'] as String;
      final m = _map(emote['mouth'])[a.beak ? 'beak' : 'mouth'];
      if (m != null) mouthKey = m as String;
    }
    final raise = emote?['raise'] == true, holding = c.hand != 'none';
    final col = a.colors[c.color] ?? a.colors.values.first;
    final clip = '${id}b';
    String limb(int side, bool raised) => _limbs[a.limb]!['$side,$raised']!;
    final mouth = a.beak ? (_beaks[mouthKey] ?? _beaks['long']!) : (_mouths[mouthKey] ?? _mouths['smile']!);
    final nose = a.hasNose && c.nose != null ? (_noses[c.nose] ?? '') : '';
    final skin = _skins[c.skin]?['draw'] ?? '';
    final mark = _marks[c.mark] ?? _marks['none']!;
    final svg = StringBuffer()
      ..write('<defs><clipPath id="$clip"><path d="$_bodyD"/></clipPath></defs>')
      ..write(_shadow)
      ..write('<g>')
      ..write(a.back[c.style] ?? a.back.values.first)
      ..write(_legs[a.legs])
      ..write('<g>${limb(-1, raise)}</g>')
      ..write('<path d="$_bodyD" fill="var(--mb)"/>')
      ..write(a.over[c.style] ?? a.over.values.first)
      ..write(skin.isEmpty ? '' : '<g clip-path="url(#$clip)">$skin</g>')
      ..write('<path d="$_bodyD" fill="none" $_sw/>')
      ..write(mark['body'])
      ..write(_neck[c.neck] ?? '')
      ..write('<g>${_eyes[eyes] ?? _eyes['round']}</g>')
      ..write(nose)
      ..write(mouth)
      ..write(_head[c.head] ?? '')
      ..write(mark['head'])
      ..write('<g>${limb(1, holding || raise)}${_hand[c.hand] ?? ''}</g>')
      ..write('</g>');
    return svg
        .toString()
        .replaceAll('__CLIP__', clip)
        .replaceAll('__ID__', id)
        .replaceAll('var(--mb)', col[0])
        .replaceAll('var(--mbd)', col[1])
        .replaceAll('var(--mbl)', col[2])
        .replaceAll('var(--ma)', col[3]);
  }

  /// Gambar SVG maskot. [viewBox] bawaan seluruh tubuh; potongan kepala memakai `96 40 320 320`.
  String render(MascotConfig c, {String viewBox = '0 0 512 512'}) =>
      '<svg xmlns="http://www.w3.org/2000/svg" viewBox="$viewBox">${_body(c, 'mm')}</svg>';

  /// Maskot menaiki kendaraan (setara `ride()`), kanvas 512 × 320. Id yang tidak dikenal memakai baghlah.
  /// [waves] false menyembunyikan ombak (peta naik level menggambar lautnya sendiri).
  String ride(String vehicleId, MascotConfig c, {bool waves = true}) {
    final v = _vehicles[vehicleId] ?? _vehicles['baghlah']!, sea = v['sea'] == true;
    final deckY = sea ? 214 : 118, x = sea ? 178 : 176, size = sea ? 156 : 160;
    final rider = '<g transform="translate($x ${deckY - size * .94}) scale(${size / 512})">${_body(c, 'mr')}</g>';
    return '<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 320">${sea ? '' : _sand}<g>${v['back']}$rider${v['hull']}</g>${sea && waves ? _waves : ''}</svg>';
  }
}
