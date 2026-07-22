// Equirectangular pixel ↔ panorama_viewer spherical angles.
//
// Matches panorama_viewer conventions:
// - longitude −180…180, 0 = horizontal center of the image
// - latitude −90…90, 0 = vertical center / horizon; +90 = top of image
//
// Standard mapping for an equirectangular image of size W×H:
//   longitude = (x / W) * 360 − 180
//   latitude  = 90 − (y / H) * 180
// Pixel (0, 0) is the top-left of the 2D file.

class SphericalAngles {
  const SphericalAngles({required this.latitude, required this.longitude});

  final double latitude;
  final double longitude;
}

class PixelCoords {
  const PixelCoords({required this.x, required this.y});

  final double x;
  final double y;
}

/// Converts equirectangular pixel `(x, y)` → hotspot latitude / longitude.
SphericalAngles pixelToLatLon({
  required double x,
  required double y,
  required double imageWidth,
  required double imageHeight,
}) {
  if (imageWidth <= 0 || imageHeight <= 0) {
    throw ArgumentError('imageWidth and imageHeight must be positive');
  }
  return SphericalAngles(
    longitude: (x / imageWidth) * 360.0 - 180.0,
    latitude: 90.0 - (y / imageHeight) * 180.0,
  );
}

/// Inverse of [pixelToLatLon] (for debug calibration chips).
PixelCoords latLonToPixel({
  required double latitude,
  required double longitude,
  required double imageWidth,
  required double imageHeight,
}) {
  if (imageWidth <= 0 || imageHeight <= 0) {
    throw ArgumentError('imageWidth and imageHeight must be positive');
  }
  return PixelCoords(
    x: ((longitude + 180.0) / 360.0) * imageWidth,
    y: ((90.0 - latitude) / 180.0) * imageHeight,
  );
}
