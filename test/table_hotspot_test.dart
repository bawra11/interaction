import 'package:flutter_test/flutter_test.dart';
import 'package:photo_viewer_360/models/table_hotspot.dart';
import 'package:photo_viewer_360/utils/equirectangular.dart';

void main() {
  group('equirectangular conversion', () {
    test('pixel corners and center map to expected lat/lon', () {
      const w = 4096.0;
      const h = 2048.0;

      final topLeft = pixelToLatLon(x: 0, y: 0, imageWidth: w, imageHeight: h);
      expect(topLeft.longitude, closeTo(-180, 1e-9));
      expect(topLeft.latitude, closeTo(90, 1e-9));

      final center = pixelToLatLon(
        x: w / 2,
        y: h / 2,
        imageWidth: w,
        imageHeight: h,
      );
      expect(center.longitude, closeTo(0, 1e-9));
      expect(center.latitude, closeTo(0, 1e-9));

      final bottomRight = pixelToLatLon(
        x: w,
        y: h,
        imageWidth: w,
        imageHeight: h,
      );
      expect(bottomRight.longitude, closeTo(180, 1e-9));
      expect(bottomRight.latitude, closeTo(-90, 1e-9));
    });

    test('round-trips pixel ↔ lat/lon', () {
      const w = 4096.0;
      const h = 2048.0;
      final angles = pixelToLatLon(
        x: 1200,
        y: 1100,
        imageWidth: w,
        imageHeight: h,
      );
      final back = latLonToPixel(
        latitude: angles.latitude,
        longitude: angles.longitude,
        imageWidth: w,
        imageHeight: h,
      );
      expect(back.x, closeTo(1200, 1e-9));
      expect(back.y, closeTo(1100, 1e-9));
    });

    test('matches former lat/lon demo pin (−12, −40)', () {
      final exact = pixelToLatLon(
        x: ((-40 + 180) / 360) * 4096,
        y: ((90 - (-12)) / 180) * 2048,
        imageWidth: 4096,
        imageHeight: 2048,
      );
      expect(exact.latitude, closeTo(-12, 1e-9));
      expect(exact.longitude, closeTo(-40, 1e-9));
    });
  });

  test('TableHotspot parses lat/lon envelope and bare list', () {
    final fromEnvelope = TableHotspot.listFromToken({
      'tables': [
        {
          'id': 't1',
          'label': 'Table 1',
          'latitude': -12,
          'longitude': -40,
          'seats': 2,
          'metadata': {'zone': 'window'},
        },
      ],
    });
    expect(fromEnvelope, hasLength(1));
    expect(fromEnvelope.first.id, 't1');
    expect(fromEnvelope.first.metadata['zone'], 'window');

    final fromList = TableHotspot.listFromToken([
      {
        'id': 't2',
        'label': 'Table 2',
        'latitude': -8.5,
        'longitude': 35.2,
      },
    ]);
    expect(fromList.single.seats, 2);
    expect(fromList.single.toJson()['longitude'], 35.2);
  });

  test('TableHotspot prefers pixels over lat/lon when both present', () {
    final tables = TableHotspot.listFromToken({
      'imageWidth': 4096,
      'imageHeight': 2048,
      'tables': [
        {
          'id': 't1',
          'label': 'Table 1',
          'x': 2048,
          'y': 1024,
          'latitude': 99,
          'longitude': 99,
          'seats': 2,
        },
      ],
    });
    expect(tables.single.latitude, closeTo(0, 1e-9));
    expect(tables.single.longitude, closeTo(0, 1e-9));
    expect(tables.single.pixelX, 2048);
    expect(tables.single.pixelY, 1024);
    expect(tables.single.toJson()['x'], 2048);
    expect(tables.single.toJson().containsKey('latitude'), isFalse);
  });

  test('TableHotspot converts pixels using envelope image size', () {
    final tables = TableHotspot.listFromToken({
      'imageWidth': 4096,
      'imageHeight': 2048,
      'tables': [
        {
          'id': 't1',
          'label': 'Table 1',
          'x': 1200,
          'y': 1100,
          'seats': 2,
        },
      ],
    });
    final expected = pixelToLatLon(
      x: 1200,
      y: 1100,
      imageWidth: 4096,
      imageHeight: 2048,
    );
    expect(tables.single.latitude, closeTo(expected.latitude, 1e-9));
    expect(tables.single.longitude, closeTo(expected.longitude, 1e-9));
  });

  test('TableHotspot accepts explicit image size override', () {
    final tables = TableHotspot.listFromToken(
      {
        'tables': [
          {'id': 't1', 'label': 'T', 'x': 100, 'y': 50},
        ],
      },
      imageWidth: 400,
      imageHeight: 200,
    );
    expect(tables.single.longitude, closeTo((100 / 400) * 360 - 180, 1e-9));
    expect(tables.single.latitude, closeTo(90 - (50 / 200) * 180, 1e-9));
  });

  test('tokenNeedsImageSize detects pixel tables', () {
    expect(
      TableHotspot.tokenNeedsImageSize({
        'tables': [
          {'id': 't1', 'label': 'T', 'x': 1, 'y': 2},
        ],
      }),
      isTrue,
    );
    expect(
      TableHotspot.tokenNeedsImageSize({
        'tables': [
          {'id': 't1', 'label': 'T', 'latitude': 0, 'longitude': 0},
        ],
      }),
      isFalse,
    );
  });
}
