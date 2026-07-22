import 'table_hotspot.dart';

/// A curated 360° dining experience (demo asset or user-uploaded panorama).
class PanoramaSpace {
  const PanoramaSpace({
    required this.id,
    required this.title,
    required this.subtitle,
    required this.tables,
    this.assetPath,
    this.localImagePath,
    this.imageWidth,
    this.imageHeight,
    this.isDemo = false,
    this.editable = false,
  });

  final String id;
  final String title;
  final String subtitle;
  final List<TableHotspot> tables;

  /// Bundled equirectangular asset (demo spaces).
  final String? assetPath;

  /// On-disk image for user-created spaces.
  final String? localImagePath;

  final double? imageWidth;
  final double? imageHeight;

  final bool isDemo;
  final bool editable;

  bool get hasLocalImage => localImagePath != null && localImagePath!.isNotEmpty;

  PanoramaSpace copyWith({
    String? title,
    String? subtitle,
    List<TableHotspot>? tables,
    String? localImagePath,
    double? imageWidth,
    double? imageHeight,
  }) {
    return PanoramaSpace(
      id: id,
      title: title ?? this.title,
      subtitle: subtitle ?? this.subtitle,
      tables: tables ?? this.tables,
      assetPath: assetPath,
      localImagePath: localImagePath ?? this.localImagePath,
      imageWidth: imageWidth ?? this.imageWidth,
      imageHeight: imageHeight ?? this.imageHeight,
      isDemo: isDemo,
      editable: editable,
    );
  }

  Map<String, dynamic> toPersistedJson() => {
        'id': id,
        'title': title,
        'subtitle': subtitle,
        'localImagePath': localImagePath,
        'imageWidth': imageWidth,
        'imageHeight': imageHeight,
        'tables': tables.map((t) => t.toJson()).toList(growable: false),
      };

  factory PanoramaSpace.fromPersistedJson(Map<String, dynamic> json) {
    final width = (json['imageWidth'] as num?)?.toDouble();
    final height = (json['imageHeight'] as num?)?.toDouble();
    final rawTables = (json['tables'] as List?) ?? const [];
    final tables = rawTables
        .cast<Map<String, dynamic>>()
        .map(
          (t) => TableHotspot.fromJson(
            t,
            imageWidth: width,
            imageHeight: height,
          ),
        )
        .toList(growable: false);

    return PanoramaSpace(
      id: json['id'] as String,
      title: json['title'] as String? ?? 'Untitled space',
      subtitle: json['subtitle'] as String? ?? 'Custom 360° experience',
      tables: tables,
      localImagePath: json['localImagePath'] as String?,
      imageWidth: width,
      imageHeight: height,
      isDemo: false,
      editable: true,
    );
  }
}
