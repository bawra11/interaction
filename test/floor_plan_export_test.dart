import 'package:flutter_test/flutter_test.dart';
import 'package:photo_viewer_360/models/table_hotspot.dart';
import 'package:photo_viewer_360/utils/equirectangular.dart';
import 'package:photo_viewer_360/utils/floor_plan_export.dart';

void main() {
  test('latLonToPixel + floorPlanToken produce pixel table export', () {
    const w = 4096.0;
    const h = 2048.0;
    final px = latLonToPixel(
      latitude: -12,
      longitude: -40,
      imageWidth: w,
      imageHeight: h,
    );
    final table = TableHotspot(
      id: 't1',
      label: 'Table 1',
      latitude: -12,
      longitude: -40,
      seats: 4,
      pixelX: px.x,
      pixelY: px.y,
    );

    final token = floorPlanToken(
      imageWidth: w,
      imageHeight: h,
      tables: [table],
    );

    expect(token['imageWidth'], 4096);
    expect(token['imageHeight'], 2048);
    final exported = (token['tables'] as List).single as Map<String, dynamic>;
    expect(exported['id'], 't1');
    expect(exported['label'], 'Table 1');
    expect(exported['seats'], 4);
    expect(exported['x'], px.x.round());
    expect(exported['y'], px.y.round());
    expect(exported.containsKey('latitude'), isFalse);
  });

  test('pin from spherical angles round-trips through export parse', () {
    const w = 2048.0;
    const h = 1024.0;
    const lat = -8.5;
    const lon = 35.2;
    final px = latLonToPixel(
      latitude: lat,
      longitude: lon,
      imageWidth: w,
      imageHeight: h,
    );
    final token = floorPlanToken(
      imageWidth: w,
      imageHeight: h,
      tables: [
        TableHotspot(
          id: 't2',
          label: 'Table 2',
          latitude: lat,
          longitude: lon,
          seats: 2,
          pixelX: px.x,
          pixelY: px.y,
        ),
      ],
    );
    final parsed = TableHotspot.listFromToken(token);
    // Export rounds pixels to ints; allow small spherical drift.
    expect(parsed.single.latitude, closeTo(lat, 0.1));
    expect(parsed.single.longitude, closeTo(lon, 0.1));
  });
}
