import 'dart:convert';

import '../models/table_hotspot.dart';

/// Builds the session floor-plan token:
/// `{ imageWidth, imageHeight, tables: [{ id, label, x, y, seats }] }`.
Map<String, dynamic> floorPlanToken({
  required double imageWidth,
  required double imageHeight,
  required List<TableHotspot> tables,
}) {
  return {
    'imageWidth': imageWidth.round(),
    'imageHeight': imageHeight.round(),
    'tables': tables.map((t) {
      final json = t.toJson();
      // Prefer integer pixels in the export for copy/paste friendliness.
      if (json['x'] is num) json['x'] = (json['x'] as num).round();
      if (json['y'] is num) json['y'] = (json['y'] as num).round();
      return json;
    }).toList(growable: false),
  };
}

String floorPlanTokenJson({
  required double imageWidth,
  required double imageHeight,
  required List<TableHotspot> tables,
  bool pretty = true,
}) {
  final token = floorPlanToken(
    imageWidth: imageWidth,
    imageHeight: imageHeight,
    tables: tables,
  );
  return pretty
      ? const JsonEncoder.withIndent('  ').convert(token)
      : jsonEncode(token);
}
