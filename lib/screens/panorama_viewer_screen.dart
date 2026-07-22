import 'dart:async';
import 'dart:ui' as ui;

import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:panorama_viewer/panorama_viewer.dart';

import '../data/table_hotspot_loader.dart';
import '../models/table_hotspot.dart';
import '../theme/eq_colors.dart';
import '../utils/equirectangular.dart';
import '../widgets/reservation_form_sheet.dart';
import '../widgets/table_book_hotspot.dart';

class PanoramaViewerScreen extends StatefulWidget {
  const PanoramaViewerScreen({super.key});

  static const panoramaAsset = 'assets/restaurant_360.jpg';

  /// Keeps textures within common WebGL / mobile GPU limits.
  static const _maxTextureWidth = 2048;

  @override
  State<PanoramaViewerScreen> createState() => _PanoramaViewerScreenState();
}

class _PanoramaViewerScreenState extends State<PanoramaViewerScreen> {
  ImageProvider? _panoramaImage;
  List<TableHotspot> _tables = const [];
  Object? _loadError;
  var _textureReady = false;
  Timer? _textureFallback;

  /// Intrinsic size of the 2D equirectangular file (for pixel calibration).
  double? _imageWidth;
  double? _imageHeight;

  String? _debugChip;
  Timer? _debugChipHide;

  @override
  void initState() {
    super.initState();
    _loadScene();
  }

  @override
  void dispose() {
    _textureFallback?.cancel();
    _debugChipHide?.cancel();
    super.dispose();
  }

  void _markTextureReady() {
    _textureFallback?.cancel();
    if (!mounted || _textureReady) return;
    setState(() => _textureReady = true);
  }

  Future<void> _loadScene() async {
    _textureFallback?.cancel();
    setState(() {
      _loadError = null;
      _panoramaImage = null;
      _textureReady = false;
      _imageWidth = null;
      _imageHeight = null;
      _debugChip = null;
    });

    try {
      final results = await Future.wait<Object>([
        _decodePanorama(),
        loadTableHotspots(panoramaAsset: PanoramaViewerScreen.panoramaAsset),
        loadImageAssetSize(PanoramaViewerScreen.panoramaAsset),
      ]);

      if (!mounted) return;
      final size = results[2] as ({double width, double height});
      setState(() {
        _panoramaImage = results[0] as ImageProvider;
        _tables = results[1] as List<TableHotspot>;
        _imageWidth = size.width;
        _imageHeight = size.height;
      });
      // Safety net if [PanoramaViewer.onImageLoad] never fires on a platform.
      _textureFallback = Timer(const Duration(seconds: 8), _markTextureReady);
    } catch (error, stack) {
      debugPrint('Panorama scene load failed: $error\n$stack');
      if (!mounted) return;
      setState(() => _loadError = error);
    }
  }

  Future<ImageProvider> _decodePanorama() async {
    final data = await rootBundle.load(PanoramaViewerScreen.panoramaAsset);
    final codec = await ui.instantiateImageCodec(
      data.buffer.asUint8List(),
      targetWidth: PanoramaViewerScreen._maxTextureWidth,
    );
    final frame = await codec.getNextFrame();
    final image = frame.image;
    final byteData = await image.toByteData(format: ui.ImageByteFormat.png);
    image.dispose();

    if (byteData == null) {
      throw StateError('Failed to encode panorama texture');
    }
    return MemoryImage(byteData.buffer.asUint8List());
  }

  void _onDebugTap(double longitude, double latitude, double tilt) {
    if (!kDebugMode) return;

    final latStr = latitude.toStringAsFixed(2);
    final lonStr = longitude.toStringAsFixed(2);
    var clip = '"latitude": $latStr, "longitude": $lonStr';
    var chip = 'lat $latStr · lon $lonStr';

    final w = _imageWidth;
    final h = _imageHeight;
    if (w != null && h != null && w > 0 && h > 0) {
      final px = latLonToPixel(
        latitude: latitude,
        longitude: longitude,
        imageWidth: w,
        imageHeight: h,
      );
      final xStr = px.x.round().toString();
      final yStr = px.y.round().toString();
      clip = '"x": $xStr, "y": $yStr';
      chip = 'x $xStr · y $yStr  ·  lat $latStr · lon $lonStr';
    }

    Clipboard.setData(ClipboardData(text: clip));
    debugPrint('Panorama tap ($tilt tilt): $clip');

    _debugChipHide?.cancel();
    setState(() => _debugChip = chip);
    _debugChipHide = Timer(const Duration(seconds: 3), () {
      if (!mounted) return;
      setState(() => _debugChip = null);
    });
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: EqColors.background,
      extendBodyBehindAppBar: true,
      appBar: const _PanoramaAppBar(),
      body: Stack(
        fit: StackFit.expand,
        children: [
          if (_panoramaImage != null)
            PanoramaViewer(
              animSpeed: 0.4,
              sensorControl: SensorControl.none,
              onImageLoad: _markTextureReady,
              onTap: kDebugMode ? _onDebugTap : null,
              hotspots: [
                for (final table in _tables)
                  Hotspot(
                    name: table.id,
                    latitude: table.latitude,
                    longitude: table.longitude,
                    width: 120,
                    height: 72,
                    widget: TableBookHotspotButton(
                      label: table.label,
                      onPressed: () => showReservationSheet(
                        context,
                        table: table,
                      ),
                    ),
                  ),
              ],
              child: Image(image: _panoramaImage!, fit: BoxFit.cover),
            ),
          if (_loadError == null && !_textureReady) const _LoadingOverlay(),
          if (_loadError != null)
            _ErrorOverlay(
              message: 'Could not load the 360° image.',
              detail: kDebugMode ? '$_loadError' : null,
              onRetry: _loadScene,
            ),
          if (kDebugMode && _debugChip != null)
            _DebugCoordChip(text: _debugChip!),
          const _BottomHint(),
        ],
      ),
    );
  }
}

class _DebugCoordChip extends StatelessWidget {
  const _DebugCoordChip({required this.text});

  final String text;

  @override
  Widget build(BuildContext context) {
    return Positioned(
      left: 16,
      right: 16,
      bottom: 88,
      child: SafeArea(
        top: false,
        child: Center(
          child: Material(
            color: EqColors.background.withValues(alpha: 0.85),
            borderRadius: BorderRadius.circular(12),
            child: Padding(
              padding: const EdgeInsets.symmetric(horizontal: 14, vertical: 10),
              child: Text(
                '$text  (copied)',
                textAlign: TextAlign.center,
                style: GoogleFonts.poppins(
                  fontSize: 11,
                  color: EqColors.gold,
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }
}

class _LoadingOverlay extends StatelessWidget {
  const _LoadingOverlay();

  @override
  Widget build(BuildContext context) {
    return ColoredBox(
      color: EqColors.background,
      child: Center(
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const SizedBox(
              width: 36,
              height: 36,
              child: CircularProgressIndicator(
                strokeWidth: 2.5,
                color: EqColors.gold,
              ),
            ),
            const SizedBox(height: 16),
            Text(
              'Loading 360° view…',
              style: GoogleFonts.poppins(
                fontSize: 13,
                color: EqColors.textSecondary,
              ),
            ),
          ],
        ),
      ),
    );
  }
}

class _ErrorOverlay extends StatelessWidget {
  const _ErrorOverlay({
    required this.message,
    required this.onRetry,
    this.detail,
  });

  final String message;
  final String? detail;
  final VoidCallback onRetry;

  @override
  Widget build(BuildContext context) {
    return ColoredBox(
      color: EqColors.background,
      child: Center(
        child: Padding(
          padding: const EdgeInsets.all(24),
          child: Column(
            mainAxisSize: MainAxisSize.min,
            children: [
              const Icon(
                Icons.broken_image_outlined,
                color: EqColors.gold,
                size: 40,
              ),
              const SizedBox(height: 12),
              Text(
                message,
                textAlign: TextAlign.center,
                style: GoogleFonts.poppins(
                  fontSize: 14,
                  color: EqColors.textPrimary,
                ),
              ),
              if (detail != null) ...[
                const SizedBox(height: 8),
                Text(
                  detail!,
                  textAlign: TextAlign.center,
                  style: GoogleFonts.poppins(
                    fontSize: 11,
                    color: EqColors.textDeactive,
                  ),
                ),
              ],
              const SizedBox(height: 16),
              FilledButton(
                onPressed: onRetry,
                child: const Text('Retry'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _PanoramaAppBar extends StatelessWidget implements PreferredSizeWidget {
  const _PanoramaAppBar();

  @override
  Size get preferredSize => const Size.fromHeight(kToolbarHeight + 1);

  @override
  Widget build(BuildContext context) {
    return AppBar(
      backgroundColor: EqColors.background.withValues(alpha: 0.72),
      surfaceTintColor: Colors.transparent,
      elevation: 0,
      scrolledUnderElevation: 0,
      leading: IconButton(
        icon: const Icon(Icons.chevron_left, color: EqColors.textPrimary),
        onPressed: () {
          final nav = Navigator.of(context);
          if (nav.canPop()) nav.pop();
        },
      ),
      title: Text(
        '360° DINING ROOM',
        style: GoogleFonts.poppins(
          fontSize: 12,
          fontWeight: FontWeight.w600,
          letterSpacing: 1,
          color: EqColors.lavender,
        ),
      ),
      bottom: const PreferredSize(
        preferredSize: Size.fromHeight(1),
        child: ColoredBox(
          color: EqColors.lavenderBorder,
          child: SizedBox(height: 1, width: double.infinity),
        ),
      ),
    );
  }
}

class _BottomHint extends StatelessWidget {
  const _BottomHint();

  @override
  Widget build(BuildContext context) {
    return Positioned(
      left: 16,
      right: 16,
      bottom: 28,
      child: SafeArea(
        top: false,
        child: ClipRRect(
          borderRadius: BorderRadius.circular(16),
          child: BackdropFilter(
            filter: ui.ImageFilter.blur(sigmaX: 8, sigmaY: 8),
            child: Container(
              padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 12),
              decoration: BoxDecoration(
                color: EqColors.background.withValues(alpha: 0.55),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: EqColors.glassBorder),
              ),
              child: Row(
                children: [
                  const Icon(
                    Icons.swipe_rounded,
                    size: 18,
                    color: EqColors.gold,
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      'Drag to look around · tap Book on a table to reserve',
                      style: GoogleFonts.poppins(
                        fontSize: 12,
                        color: EqColors.textSecondary,
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        ),
      ),
    );
  }
}
