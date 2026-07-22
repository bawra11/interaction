import '../utils/equirectangular.dart';

/// A reservable table pinned in equirectangular panorama space.
///
/// Coordinates match [panorama_viewer] [Hotspot] / view callbacks:
/// - [longitude]: horizontal angle in degrees, **-180 … 180**
///   (0 = image horizontal center; increasing looks right / east on the sphere)
/// - [latitude]: vertical angle in degrees, **-90 … 90**
///   (0 = horizon / vertical center; negative tilts down toward the floor)
///
/// Token JSON may supply either:
/// - **pixels** `x` / `y` on the 2D equirectangular file (preferred), or
/// - **spherical** `latitude` / `longitude` (backward compatible).
///
/// When both are present, pixels win. Pixels require image dimensions from the
/// token envelope (`imageWidth` / `imageHeight`) or the loader’s asset decode.
class TableHotspot {
  const TableHotspot({
    required this.id,
    required this.label,
    required this.latitude,
    required this.longitude,
    this.seats = 2,
    this.metadata = const {},
    this.pixelX,
    this.pixelY,
  });

  /// Stable id for booking APIs (e.g. `"t1"`).
  final String id;

  /// Display name on the CTA (e.g. `"Table 1"`).
  final String label;

  /// Vertical pin angle in degrees (−90 … 90).
  final double latitude;

  /// Horizontal pin angle in degrees (−180 … 180).
  final double longitude;

  /// Max party size for the reservation form.
  final int seats;

  /// Optional backend extras (zone, smoking, etc.) — ignored by the viewer UI today.
  final Map<String, dynamic> metadata;

  /// Optional source pixel on the 2D panorama (when token used `x` / `y`).
  final double? pixelX;
  final double? pixelY;

  TableHotspot copyWith({
    String? id,
    String? label,
    double? latitude,
    double? longitude,
    int? seats,
    Map<String, dynamic>? metadata,
    double? pixelX,
    double? pixelY,
    bool clearPixels = false,
  }) {
    return TableHotspot(
      id: id ?? this.id,
      label: label ?? this.label,
      latitude: latitude ?? this.latitude,
      longitude: longitude ?? this.longitude,
      seats: seats ?? this.seats,
      metadata: metadata ?? this.metadata,
      pixelX: clearPixels ? null : (pixelX ?? this.pixelX),
      pixelY: clearPixels ? null : (pixelY ?? this.pixelY),
    );
  }

  factory TableHotspot.fromJson(
    Map<String, dynamic> json, {
    double? imageWidth,
    double? imageHeight,
  }) {
    final hasPixel = json.containsKey('x') && json.containsKey('y');
    final hasSpherical =
        json.containsKey('latitude') && json.containsKey('longitude');

    late final double latitude;
    late final double longitude;
    double? pixelX;
    double? pixelY;

    if (hasPixel) {
      if (imageWidth == null || imageHeight == null) {
        throw ArgumentError(
          'imageWidth/imageHeight required when table pins use pixel x/y',
        );
      }
      pixelX = (json['x'] as num).toDouble();
      pixelY = (json['y'] as num).toDouble();
      final angles = pixelToLatLon(
        x: pixelX,
        y: pixelY,
        imageWidth: imageWidth,
        imageHeight: imageHeight,
      );
      latitude = angles.latitude;
      longitude = angles.longitude;
    } else if (hasSpherical) {
      latitude = (json['latitude'] as num).toDouble();
      longitude = (json['longitude'] as num).toDouble();
    } else {
      throw FormatException(
        'Table hotspot "${json['id']}" needs either x/y or latitude/longitude',
      );
    }

    return TableHotspot(
      id: json['id'] as String,
      label: json['label'] as String,
      latitude: latitude,
      longitude: longitude,
      seats: (json['seats'] as num?)?.toInt() ?? 2,
      metadata: Map<String, dynamic>.from(
        (json['metadata'] as Map?) ?? const {},
      ),
      pixelX: pixelX,
      pixelY: pixelY,
    );
  }

  Map<String, dynamic> toJson() => {
        'id': id,
        'label': label,
        if (pixelX != null && pixelY != null) ...{
          'x': pixelX,
          'y': pixelY,
        } else ...{
          'latitude': latitude,
          'longitude': longitude,
        },
        'seats': seats,
        if (metadata.isNotEmpty) 'metadata': metadata,
      };

  /// Whether [decoded] contains any table that uses pixel `x` / `y`.
  static bool tokenNeedsImageSize(Object? decoded) {
    final tables = _rawTables(decoded);
    if (tables == null) return false;
    for (final item in tables) {
      if (item is Map && item.containsKey('x') && item.containsKey('y')) {
        return true;
      }
    }
    return false;
  }

  /// Parses a token payload: either `{ "tables": [...] }` or a bare `[...]`.
  ///
  /// Envelope may include `imageWidth` / `imageHeight`. Explicit [imageWidth] /
  /// [imageHeight] args override envelope values when provided.
  static List<TableHotspot> listFromToken(
    Object? decoded, {
    double? imageWidth,
    double? imageHeight,
  }) {
    final tables = _rawTables(decoded);
    if (tables == null) return const [];

    var width = imageWidth;
    var height = imageHeight;
    if (decoded is Map) {
      width ??= (decoded['imageWidth'] as num?)?.toDouble();
      height ??= (decoded['imageHeight'] as num?)?.toDouble();
    }

    return tables
        .cast<Map<String, dynamic>>()
        .map(
          (json) => TableHotspot.fromJson(
            json,
            imageWidth: width,
            imageHeight: height,
          ),
        )
        .toList(growable: false);
  }

  static List<dynamic>? _rawTables(Object? decoded) {
    if (decoded is List) return decoded;
    if (decoded is Map) {
      final tables = decoded['tables'];
      if (tables is List) return tables;
      return const [];
    }
    return null;
  }
}
