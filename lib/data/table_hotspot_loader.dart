import 'dart:convert';
import 'dart:ui' as ui;

import 'package:flutter/services.dart';

import '../models/table_hotspot.dart';

/// Loads tokenized table pins (JSON asset today; swap for an HTTP call later).
///
/// When tables use pixel `x` / `y` and the token omits `imageWidth` /
/// `imageHeight`, dimensions are read from [panoramaAsset].
Future<List<TableHotspot>> loadTableHotspots({
  String assetPath = 'assets/tables.json',
  String panoramaAsset = 'assets/restaurant_360.jpg',
}) async {
  final decoded = jsonDecode(await rootBundle.loadString(assetPath));

  double? width;
  double? height;
  if (decoded is Map) {
    width = (decoded['imageWidth'] as num?)?.toDouble();
    height = (decoded['imageHeight'] as num?)?.toDouble();
  }

  if (TableHotspot.tokenNeedsImageSize(decoded) &&
      (width == null || height == null)) {
    final size = await loadImageAssetSize(panoramaAsset);
    width ??= size.width;
    height ??= size.height;
  }

  return TableHotspot.listFromToken(
    decoded,
    imageWidth: width,
    imageHeight: height,
  );
}

/// Decodes only enough of [assetPath] to read intrinsic pixel size.
Future<({double width, double height})> loadImageAssetSize(
  String assetPath,
) async {
  final data = await rootBundle.load(assetPath);
  final codec = await ui.instantiateImageCodec(data.buffer.asUint8List());
  final frame = await codec.getNextFrame();
  final image = frame.image;
  final size = (width: image.width.toDouble(), height: image.height.toDouble());
  image.dispose();
  return size;
}
