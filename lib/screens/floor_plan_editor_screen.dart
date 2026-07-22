import 'dart:async';
import 'dart:ui' as ui;

import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';
import 'package:image_picker/image_picker.dart';
import 'package:panorama_viewer/panorama_viewer.dart';

import '../data/spaces_store.dart';
import '../models/table_hotspot.dart';
import '../theme/eq_colors.dart';
import '../utils/equirectangular.dart';
import '../utils/floor_plan_export.dart';
import '../widgets/reservation_form_sheet.dart';
import '../widgets/table_book_hotspot.dart';

/// Create or edit a 360° experience from a 2D equirectangular image.
///
/// - No [spaceId]: pick/upload image → creates a space in [SpacesStore].
/// - With [spaceId]: opens existing custom space for pin editing.
class FloorPlanEditorScreen extends StatefulWidget {
  const FloorPlanEditorScreen({super.key, this.spaceId});

  final String? spaceId;

  static const _maxTextureWidth = 2048;

  @override
  State<FloorPlanEditorScreen> createState() => _FloorPlanEditorScreenState();
}

class _FloorPlanEditorScreenState extends State<FloorPlanEditorScreen> {
  final _picker = ImagePicker();
  final _titleController = TextEditingController(text: 'New experience');
  final _titleFocus = FocusNode();

  String? _spaceId;
  ImageProvider? _panoramaImage;
  final List<TableHotspot> _tables = [];
  Object? _loadError;
  var _loading = false;
  var _textureReady = false;
  var _pinMode = true;
  var _saving = false;
  var _dirty = false;
  String _savedTitle = 'New experience';
  Timer? _textureFallback;

  /// Selected pin id while pin mode is on (distance / delete controls).
  String? _selectedTableId;

  double? _imageWidth;
  double? _imageHeight;
  var _nextTableIndex = 1;

  /// Pitch range for “distance from center” (degrees from horizon).
  static const _minPitch = -80.0;
  static const _maxPitch = 80.0;

  String get _title {
    final t = _titleController.text.trim();
    return t.isEmpty ? _savedTitle : t;
  }

  @override
  void initState() {
    super.initState();
    _spaceId = widget.spaceId;
    _titleController.addListener(_onTitleEdited);
    if (_spaceId != null) {
      WidgetsBinding.instance.addPostFrameCallback((_) => _loadExisting());
    }
  }

  @override
  void dispose() {
    _textureFallback?.cancel();
    _titleController
      ..removeListener(_onTitleEdited)
      ..dispose();
    _titleFocus.dispose();
    super.dispose();
  }

  void _onTitleEdited() {
    final nextDirty = _titleController.text.trim() != _savedTitle;
    if (nextDirty != _dirty) setState(() => _dirty = nextDirty);
  }

  void _setTitle(String value) {
    _savedTitle = value;
    _titleController.removeListener(_onTitleEdited);
    _titleController.value = TextEditingValue(
      text: value,
      selection: TextSelection.collapsed(offset: value.length),
    );
    _titleController.addListener(_onTitleEdited);
    _dirty = false;
  }

  Future<void> _loadExisting() async {
    final id = _spaceId;
    if (id == null) return;
    final store = SpacesScope.of(context);
    final space = store.byId(id);
    if (space == null) {
      setState(() => _loadError = 'Space not found');
      return;
    }

    setState(() {
      _loading = true;
      _setTitle(space.title);
      _tables
        ..clear()
        ..addAll(space.tables);
      _nextTableIndex = _tables.length + 1;
      _imageWidth = space.imageWidth;
      _imageHeight = space.imageHeight;
    });

    try {
      final bytes = await store.imageBytesFor(id);
      if (bytes == null) throw StateError('Image missing for $id');
      await _applyImageBytes(bytes, createSpace: false);
    } catch (error, stack) {
      debugPrint('Load existing space failed: $error\n$stack');
      if (!mounted) return;
      setState(() {
        _loadError = error;
        _loading = false;
      });
    }
  }

  void _markTextureReady() {
    _textureFallback?.cancel();
    if (!mounted || _textureReady) return;
    setState(() => _textureReady = true);
  }

  Future<void> _pickImage() async {
    try {
      final file = await _picker.pickImage(
        source: ImageSource.gallery,
        imageQuality: 95,
      );
      if (file == null || !mounted) return;
      await _applyImageBytes(await file.readAsBytes(), createSpace: true);
    } catch (error, stack) {
      debugPrint('Image pick failed: $error\n$stack');
      if (!mounted) return;
      setState(() {
        _loadError = error;
        _loading = false;
      });
    }
  }

  Future<void> _applyImageBytes(
    Uint8List bytes, {
    required bool createSpace,
  }) async {
    _textureFallback?.cancel();
    setState(() {
      _loading = true;
      _loadError = null;
      _panoramaImage = null;
      _textureReady = false;
      if (createSpace && _spaceId == null) {
        _tables.clear();
        _nextTableIndex = 1;
        _imageWidth = null;
        _imageHeight = null;
      }
    });

    try {
      final size = await _decodeIntrinsicSize(bytes);
      final texture = await _encodeTexture(bytes);

      if (!mounted) return;

      if (createSpace) {
        final store = SpacesScope.of(context);
        if (_spaceId == null) {
          final space = await store.createFromImage(
            bytes: bytes,
            imageWidth: size.width,
            imageHeight: size.height,
          );
          _spaceId = space.id;
          _setTitle(space.title);
        } else {
          await store.replaceImage(
            id: _spaceId!,
            bytes: bytes,
            imageWidth: size.width,
            imageHeight: size.height,
          );
        }
      }

      setState(() {
        _imageWidth = size.width;
        _imageHeight = size.height;
        _panoramaImage = texture;
        _loading = false;
      });
      _textureFallback = Timer(const Duration(seconds: 8), _markTextureReady);
    } catch (error, stack) {
      debugPrint('Floor plan image load failed: $error\n$stack');
      if (!mounted) return;
      setState(() {
        _loadError = error;
        _loading = false;
      });
    }
  }

  Future<({double width, double height})> _decodeIntrinsicSize(
    Uint8List bytes,
  ) async {
    final codec = await ui.instantiateImageCodec(bytes);
    final frame = await codec.getNextFrame();
    final image = frame.image;
    final size = (
      width: image.width.toDouble(),
      height: image.height.toDouble(),
    );
    image.dispose();
    return size;
  }

  Future<ImageProvider> _encodeTexture(Uint8List bytes) async {
    final codec = await ui.instantiateImageCodec(
      bytes,
      targetWidth: FloorPlanEditorScreen._maxTextureWidth,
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

  Future<void> _persistTables() async {
    final id = _spaceId;
    if (id == null) return;
    await SpacesScope.of(context).updateTables(id, List.of(_tables));
  }

  Future<void> _saveSpace() async {
    final id = _spaceId;
    if (id == null || _saving) return;

    _titleFocus.unfocus();
    setState(() => _saving = true);
    try {
      final store = SpacesScope.of(context);
      await store.saveSpace(
        id: id,
        title: _title,
        tables: List.of(_tables),
      );
      if (!mounted) return;
      final saved = store.byId(id)?.title ?? _title;
      setState(() {
        _setTitle(saved);
        _saving = false;
      });
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          backgroundColor: EqColors.surface,
          behavior: SnackBarBehavior.floating,
          content: Text(
            'Experience saved',
            style: GoogleFonts.poppins(color: EqColors.textPrimary),
          ),
        ),
      );
    } catch (error, stack) {
      debugPrint('Save space failed: $error\n$stack');
      if (!mounted) return;
      setState(() => _saving = false);
      ScaffoldMessenger.of(context).showSnackBar(
        SnackBar(
          backgroundColor: EqColors.surface,
          behavior: SnackBarBehavior.floating,
          content: Text(
            'Could not save experience',
            style: GoogleFonts.poppins(color: EqColors.textPrimary),
          ),
        ),
      );
    }
  }

  TableHotspot? get _selectedTable {
    final id = _selectedTableId;
    if (id == null) return null;
    for (final t in _tables) {
      if (t.id == id) return t;
    }
    return null;
  }

  Future<void> _onPanoramaTap(
    double longitude,
    double latitude,
    double tilt,
  ) async {
    if (!_pinMode) return;

    final w = _imageWidth;
    final h = _imageHeight;
    if (w == null || h == null || w <= 0 || h <= 0) return;

    final px = latLonToPixel(
      latitude: latitude,
      longitude: longitude,
      imageWidth: w,
      imageHeight: h,
    );

    final draft = await _promptTableDetails(
      defaultLabel: 'Table $_nextTableIndex',
      defaultSeats: 2,
    );
    if (draft == null || !mounted) return;

    final table = TableHotspot(
      id: 't$_nextTableIndex',
      label: draft.label,
      latitude: latitude.clamp(_minPitch, _maxPitch),
      longitude: longitude,
      seats: draft.seats,
      pixelX: px.x,
      pixelY: px.y,
    );

    setState(() {
      _tables.add(table);
      _nextTableIndex++;
      _selectedTableId = table.id;
    });
    await _persistTables();
  }

  void _selectTable(String id) {
    if (!_pinMode) return;
    setState(() => _selectedTableId = id);
  }

  /// Moves the pin along its azimuth by changing pitch (lat) only.
  ///
  /// panorama_viewer has no true depth — “distance from center” is angular
  /// magnitude from the horizon (lat 0°) along the pin’s fixed longitude.
  Future<void> _setSelectedPitch(double latitude, {required bool persist}) async {
    final id = _selectedTableId;
    if (id == null) return;
    final index = _tables.indexWhere((t) => t.id == id);
    if (index < 0) return;

    final clamped = latitude.clamp(_minPitch, _maxPitch);
    final old = _tables[index];
    if ((old.latitude - clamped).abs() < 0.01 && !persist) return;

    final w = _imageWidth;
    final h = _imageHeight;
    PixelCoords? px;
    if (w != null && h != null && w > 0 && h > 0) {
      px = latLonToPixel(
        latitude: clamped,
        longitude: old.longitude,
        imageWidth: w,
        imageHeight: h,
      );
    }

    setState(() {
      _tables[index] = old.copyWith(
        latitude: clamped,
        pixelX: px?.x,
        pixelY: px?.y,
      );
    });
    if (persist) await _persistTables();
  }

  Future<void> _confirmRemoveSelected() async {
    final table = _selectedTable;
    if (table == null) return;
    await _confirmRemoveTable(table);
  }

  Future<void> _confirmRemoveTable(TableHotspot table) async {
    final confirmed = await showDialog<bool>(
      context: context,
      builder: (context) {
        return AlertDialog(
          backgroundColor: EqColors.surface,
          title: Text(
            'Remove ${table.label}?',
            style: GoogleFonts.poppins(
              color: EqColors.textPrimary,
              fontWeight: FontWeight.w600,
            ),
          ),
          content: Text(
            'This pin will be deleted from the experience.',
            style: GoogleFonts.poppins(
              color: EqColors.textSecondary,
              fontSize: 13,
            ),
          ),
          actions: [
            TextButton(
              onPressed: () => Navigator.of(context).pop(false),
              child: Text(
                'Cancel',
                style: GoogleFonts.poppins(color: EqColors.textDeactive),
              ),
            ),
            TextButton(
              onPressed: () => Navigator.of(context).pop(true),
              child: Text(
                'Remove',
                style: GoogleFonts.poppins(
                  color: EqColors.gold,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ],
        );
      },
    );

    if (confirmed != true || !mounted) return;
    await _removeTable(table.id);
  }

  Future<void> _removeTable(String id) async {
    setState(() {
      _tables.removeWhere((t) => t.id == id);
      if (_selectedTableId == id) _selectedTableId = null;
    });
    await _persistTables();
  }

  Future<({String label, int seats})?> _promptTableDetails({
    required String defaultLabel,
    required int defaultSeats,
  }) async {
    final labelController = TextEditingController(text: defaultLabel);
    var seats = defaultSeats;

    final result = await showModalBottomSheet<({String label, int seats})>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) {
        final bottom = MediaQuery.viewInsetsOf(context).bottom;
        return Padding(
          padding: EdgeInsets.only(bottom: bottom),
          child: StatefulBuilder(
            builder: (context, setSheetState) {
              return ClipRRect(
                borderRadius:
                    const BorderRadius.vertical(top: Radius.circular(24)),
                child: BackdropFilter(
                  filter: ui.ImageFilter.blur(sigmaX: 16, sigmaY: 16),
                  child: Container(
                    decoration: const BoxDecoration(
                      color: Color(0xF2131315),
                      border: Border(
                        top: BorderSide(color: EqColors.glassBorder),
                      ),
                    ),
                    padding: const EdgeInsets.fromLTRB(20, 12, 20, 24),
                    child: SafeArea(
                      top: false,
                      child: Column(
                        mainAxisSize: MainAxisSize.min,
                        crossAxisAlignment: CrossAxisAlignment.stretch,
                        children: [
                          Center(
                            child: Container(
                              width: 40,
                              height: 4,
                              decoration: BoxDecoration(
                                color: EqColors.glassBorder,
                                borderRadius: BorderRadius.circular(99),
                              ),
                            ),
                          ),
                          const SizedBox(height: 18),
                          Text(
                            'New table pin',
                            style: GoogleFonts.playfairDisplay(
                              fontSize: 24,
                              fontWeight: FontWeight.bold,
                              color: EqColors.textPrimary,
                            ),
                          ),
                          const SizedBox(height: 6),
                          Text(
                            'Label and seats (optional). Book stays on the pin.',
                            style: GoogleFonts.poppins(
                              fontSize: 12,
                              color: EqColors.textMuted,
                            ),
                          ),
                          const SizedBox(height: 18),
                          TextField(
                            controller: labelController,
                            autofocus: true,
                            textCapitalization: TextCapitalization.words,
                            style: GoogleFonts.poppins(
                              color: EqColors.textPrimary,
                            ),
                            decoration: const InputDecoration(
                              labelText: 'Label',
                              hintText: 'Table 1',
                            ),
                          ),
                          const SizedBox(height: 14),
                          Text(
                            'Seats',
                            style: GoogleFonts.poppins(
                              fontSize: 12,
                              color: EqColors.lavender,
                            ),
                          ),
                          const SizedBox(height: 8),
                          Row(
                            children: [
                              _SeatChip(
                                icon: Icons.remove,
                                onTap: () {
                                  if (seats > 1) {
                                    setSheetState(() => seats--);
                                  }
                                },
                              ),
                              Padding(
                                padding:
                                    const EdgeInsets.symmetric(horizontal: 16),
                                child: Text(
                                  '$seats',
                                  style: GoogleFonts.playfairDisplay(
                                    fontSize: 22,
                                    color: EqColors.gold,
                                    fontWeight: FontWeight.w600,
                                  ),
                                ),
                              ),
                              _SeatChip(
                                icon: Icons.add,
                                onTap: () {
                                  if (seats < 20) {
                                    setSheetState(() => seats++);
                                  }
                                },
                              ),
                            ],
                          ),
                          const SizedBox(height: 22),
                          SizedBox(
                            height: 48,
                            child: FilledButton(
                              onPressed: () {
                                final label = labelController.text.trim();
                                Navigator.of(context).pop((
                                  label: label.isEmpty ? defaultLabel : label,
                                  seats: seats,
                                ));
                              },
                              style: FilledButton.styleFrom(
                                backgroundColor: EqColors.primaryAccent,
                                foregroundColor: EqColors.textPrimary,
                                shape: const StadiumBorder(),
                              ),
                              child: Text(
                                'ADD TABLE',
                                style: GoogleFonts.poppins(
                                  fontWeight: FontWeight.w600,
                                  fontSize: 14,
                                  letterSpacing: -0.7,
                                ),
                              ),
                            ),
                          ),
                          TextButton(
                            onPressed: () => Navigator.of(context).pop(),
                            child: Text(
                              'Cancel',
                              style: GoogleFonts.poppins(
                                color: EqColors.textDeactive,
                              ),
                            ),
                          ),
                        ],
                      ),
                    ),
                  ),
                ),
              );
            },
          ),
        );
      },
    );

    labelController.dispose();
    return result;
  }

  Future<void> _showExport() async {
    final w = _imageWidth;
    final h = _imageHeight;
    if (w == null || h == null) return;

    final json = floorPlanTokenJson(
      imageWidth: w,
      imageHeight: h,
      tables: _tables,
    );

    await showModalBottomSheet<void>(
      context: context,
      isScrollControlled: true,
      backgroundColor: Colors.transparent,
      builder: (context) {
        return _ExportSheet(
          json: json,
          onCopy: () async {
            await Clipboard.setData(ClipboardData(text: json));
            if (!context.mounted) return;
            Navigator.of(context).pop();
            ScaffoldMessenger.of(context).showSnackBar(
              SnackBar(
                backgroundColor: EqColors.surface,
                behavior: SnackBarBehavior.floating,
                content: Text(
                  'Floor plan JSON copied',
                  style: GoogleFonts.poppins(color: EqColors.textPrimary),
                ),
              ),
            );
          },
        );
      },
    );
  }

  @override
  Widget build(BuildContext context) {
    final hasImage = _panoramaImage != null;

    return Scaffold(
      backgroundColor: EqColors.background,
      extendBodyBehindAppBar: hasImage,
      appBar: AppBar(
        backgroundColor:
            EqColors.background.withValues(alpha: hasImage ? 0.72 : 1),
        surfaceTintColor: Colors.transparent,
        elevation: 0,
        leading: IconButton(
          icon: const Icon(Icons.chevron_left, color: EqColors.textPrimary),
          onPressed: () {
            final nav = Navigator.of(context);
            if (nav.canPop()) nav.pop();
          },
        ),
        title: Text(
          hasImage ? _title.toUpperCase() : 'CREATE EXPERIENCE',
          style: GoogleFonts.poppins(
            fontSize: 12,
            fontWeight: FontWeight.w600,
            letterSpacing: 1,
            color: EqColors.lavender,
          ),
        ),
        actions: [
          if (hasImage) ...[
            IconButton(
              tooltip: _pinMode ? 'Pin mode on' : 'Pin mode off',
              onPressed: () {
                _titleFocus.unfocus();
                setState(() {
                  _pinMode = !_pinMode;
                  if (!_pinMode) _selectedTableId = null;
                });
              },
              icon: Icon(
                _pinMode ? Icons.push_pin : Icons.push_pin_outlined,
                color: _pinMode ? EqColors.gold : EqColors.textDeactive,
              ),
            ),
            IconButton(
              tooltip: 'Export JSON',
              onPressed: _tables.isEmpty ? null : _showExport,
              icon: Icon(
                Icons.data_object_rounded,
                color: _tables.isEmpty
                    ? EqColors.textDeactive
                    : EqColors.lavender,
              ),
            ),
            IconButton(
              tooltip: 'Change image',
              onPressed: _loading ? null : _pickImage,
              icon: const Icon(
                Icons.photo_library_outlined,
                color: EqColors.textPrimary,
              ),
            ),
          ],
        ],
        bottom: const PreferredSize(
          preferredSize: Size.fromHeight(1),
          child: ColoredBox(
            color: EqColors.lavenderBorder,
            child: SizedBox(height: 1, width: double.infinity),
          ),
        ),
      ),
      body: Stack(
        fit: StackFit.expand,
        children: [
          if (!hasImage && !_loading && _loadError == null)
            _EmptyPickState(onPick: _pickImage),
          if (hasImage)
            PanoramaViewer(
              animSpeed: 0.2,
              sensorControl: SensorControl.none,
              onImageLoad: _markTextureReady,
              onTap: _onPanoramaTap,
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
                      editMode: _pinMode,
                      selected:
                          _pinMode && table.id == _selectedTableId,
                      onPressed: () {
                        if (_pinMode) {
                          _selectTable(table.id);
                        } else {
                          showReservationSheet(context, table: table);
                        }
                      },
                      onLongPress: _pinMode
                          ? () {
                              setState(() => _selectedTableId = table.id);
                              _confirmRemoveTable(table);
                            }
                          : null,
                    ),
                  ),
              ],
              child: Image(image: _panoramaImage!, fit: BoxFit.cover),
            ),
          if (_loading || (hasImage && !_textureReady && _loadError == null))
            const _LoadingOverlay(),
          if (_loadError != null)
            _ErrorOverlay(
              message: 'Could not load the image.',
              detail: '$_loadError',
              onRetry: _pickImage,
            ),
          if (hasImage && _textureReady) ...[
            if (_pinMode)
              _PinModeNameBar(
                controller: _titleController,
                focusNode: _titleFocus,
                dirty: _dirty,
                saving: _saving,
                canSave: _spaceId != null,
                onSave: _saveSpace,
              ),
            if (_pinMode && _selectedTable != null)
              _PinDistancePanel(
                table: _selectedTable!,
                minPitch: _minPitch,
                maxPitch: _maxPitch,
                onPitchChanged: (v) => _setSelectedPitch(v, persist: false),
                onPitchChangeEnd: (v) => _setSelectedPitch(v, persist: true),
                onRemove: _confirmRemoveSelected,
                onClose: () => setState(() => _selectedTableId = null),
              )
            else
              _BottomHint(
                pinMode: _pinMode,
                tableCount: _tables.length,
              ),
          ],
        ],
      ),
      floatingActionButton: !hasImage && !_loading
          ? FloatingActionButton.extended(
              onPressed: _pickImage,
              backgroundColor: EqColors.primaryAccent,
              foregroundColor: EqColors.textPrimary,
              icon: const Icon(Icons.upload_rounded),
              label: Text(
                'Upload panorama',
                style: GoogleFonts.poppins(fontWeight: FontWeight.w600),
              ),
            )
          : null,
    );
  }
}

class _SeatChip extends StatelessWidget {
  const _SeatChip({required this.icon, required this.onTap});

  final IconData icon;
  final VoidCallback onTap;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: EqColors.glassFill,
      shape: const CircleBorder(
        side: BorderSide(color: EqColors.glassBorder),
      ),
      child: InkWell(
        customBorder: const CircleBorder(),
        onTap: onTap,
        child: SizedBox(
          width: 40,
          height: 40,
          child: Icon(icon, size: 18, color: EqColors.gold),
        ),
      ),
    );
  }
}

class _EmptyPickState extends StatelessWidget {
  const _EmptyPickState({required this.onPick});

  final VoidCallback onPick;

  @override
  Widget build(BuildContext context) {
    return Center(
      child: Padding(
        padding: const EdgeInsets.all(32),
        child: Column(
          mainAxisSize: MainAxisSize.min,
          children: [
            const Icon(
              Icons.panorama_horizontal_select_outlined,
              size: 48,
              color: EqColors.gold,
            ),
            const SizedBox(height: 16),
            Text(
              'Upload a 2D equirectangular image',
              textAlign: TextAlign.center,
              style: GoogleFonts.poppins(
                fontSize: 16,
                fontWeight: FontWeight.w600,
                color: EqColors.textPrimary,
              ),
            ),
            const SizedBox(height: 8),
            Text(
              'Then tap anywhere in the 360° view to place a table pin.',
              textAlign: TextAlign.center,
              style: GoogleFonts.poppins(
                fontSize: 13,
                color: EqColors.textSecondary,
              ),
            ),
            const SizedBox(height: 24),
            OutlinedButton.icon(
              onPressed: onPick,
              icon: const Icon(Icons.photo_library_outlined),
              label: const Text('Choose from gallery'),
              style: OutlinedButton.styleFrom(
                foregroundColor: EqColors.lavender,
                side: const BorderSide(color: EqColors.lavenderBorder),
                padding: const EdgeInsets.symmetric(
                  horizontal: 20,
                  vertical: 14,
                ),
              ),
            ),
          ],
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
              'Preparing 360° view…',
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
                child: const Text('Choose another image'),
              ),
            ],
          ),
        ),
      ),
    );
  }
}

class _PinModeNameBar extends StatelessWidget {
  const _PinModeNameBar({
    required this.controller,
    required this.focusNode,
    required this.dirty,
    required this.saving,
    required this.canSave,
    required this.onSave,
  });

  final TextEditingController controller;
  final FocusNode focusNode;
  final bool dirty;
  final bool saving;
  final bool canSave;
  final VoidCallback onSave;

  @override
  Widget build(BuildContext context) {
    final top = MediaQuery.paddingOf(context).top + kToolbarHeight + 10;

    return Positioned(
      left: 16,
      right: 16,
      top: top,
      child: ClipRRect(
        borderRadius: BorderRadius.circular(16),
        child: BackdropFilter(
          filter: ui.ImageFilter.blur(sigmaX: 10, sigmaY: 10),
          child: Container(
            padding: const EdgeInsets.fromLTRB(14, 12, 10, 12),
            decoration: BoxDecoration(
              color: EqColors.background.withValues(alpha: 0.62),
              borderRadius: BorderRadius.circular(16),
              border: Border.all(color: EqColors.glassBorder),
            ),
            child: Row(
              children: [
                const Icon(
                  Icons.edit_outlined,
                  size: 16,
                  color: EqColors.lavender,
                ),
                const SizedBox(width: 10),
                Expanded(
                  child: TextField(
                    controller: controller,
                    focusNode: focusNode,
                    textCapitalization: TextCapitalization.words,
                    textInputAction: TextInputAction.done,
                    onSubmitted: (_) {
                      if (canSave && !saving) onSave();
                    },
                    style: GoogleFonts.poppins(
                      fontSize: 14,
                      fontWeight: FontWeight.w600,
                      color: EqColors.textPrimary,
                    ),
                    decoration: InputDecoration(
                      isDense: true,
                      filled: false,
                      border: InputBorder.none,
                      enabledBorder: InputBorder.none,
                      focusedBorder: InputBorder.none,
                      contentPadding: EdgeInsets.zero,
                      hintText: 'Experience name',
                      hintStyle: GoogleFonts.poppins(
                        fontSize: 14,
                        color: EqColors.textDeactive,
                      ),
                      labelText: null,
                    ),
                  ),
                ),
                if (dirty)
                  Padding(
                    padding: const EdgeInsets.only(right: 6),
                    child: Container(
                      width: 6,
                      height: 6,
                      decoration: const BoxDecoration(
                        color: EqColors.gold,
                        shape: BoxShape.circle,
                      ),
                    ),
                  ),
                SizedBox(
                  height: 36,
                  child: FilledButton(
                    onPressed: (!canSave || saving) ? null : onSave,
                    style: FilledButton.styleFrom(
                      backgroundColor: EqColors.primaryAccent,
                      foregroundColor: EqColors.textPrimary,
                      disabledBackgroundColor:
                          EqColors.glassFill.withValues(alpha: 0.5),
                      padding: const EdgeInsets.symmetric(horizontal: 14),
                      shape: const StadiumBorder(),
                    ),
                    child: saving
                        ? const SizedBox(
                            width: 14,
                            height: 14,
                            child: CircularProgressIndicator(
                              strokeWidth: 2,
                              color: EqColors.textPrimary,
                            ),
                          )
                        : Text(
                            'SAVE',
                            style: GoogleFonts.poppins(
                              fontSize: 12,
                              fontWeight: FontWeight.w700,
                              letterSpacing: 0.6,
                            ),
                          ),
                  ),
                ),
              ],
            ),
          ),
        ),
      ),
    );
  }
}

class _BottomHint extends StatelessWidget {
  const _BottomHint({
    required this.pinMode,
    required this.tableCount,
  });

  final bool pinMode;
  final int tableCount;

  @override
  Widget build(BuildContext context) {
    final message = pinMode
        ? 'Tap to place · tap pin to edit distance · long-press to remove · $tableCount pinned'
        : 'Pin mode off · drag to look around · tap Book to reserve';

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
                  Icon(
                    pinMode ? Icons.touch_app_rounded : Icons.swipe_rounded,
                    size: 18,
                    color: EqColors.gold,
                  ),
                  const SizedBox(width: 10),
                  Expanded(
                    child: Text(
                      message,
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

/// Pitch-along-azimuth distance control for the selected pin.
class _PinDistancePanel extends StatelessWidget {
  const _PinDistancePanel({
    required this.table,
    required this.minPitch,
    required this.maxPitch,
    required this.onPitchChanged,
    required this.onPitchChangeEnd,
    required this.onRemove,
    required this.onClose,
  });

  final TableHotspot table;
  final double minPitch;
  final double maxPitch;
  final ValueChanged<double> onPitchChanged;
  final ValueChanged<double> onPitchChangeEnd;
  final VoidCallback onRemove;
  final VoidCallback onClose;

  @override
  Widget build(BuildContext context) {
    final pitch = table.latitude.clamp(minPitch, maxPitch);

    return Positioned(
      left: 16,
      right: 16,
      bottom: 28,
      child: SafeArea(
        top: false,
        child: ClipRRect(
          borderRadius: BorderRadius.circular(16),
          child: BackdropFilter(
            filter: ui.ImageFilter.blur(sigmaX: 10, sigmaY: 10),
            child: Container(
              padding: const EdgeInsets.fromLTRB(14, 12, 10, 10),
              decoration: BoxDecoration(
                color: EqColors.background.withValues(alpha: 0.72),
                borderRadius: BorderRadius.circular(16),
                border: Border.all(color: EqColors.glassBorder),
              ),
              child: Column(
                mainAxisSize: MainAxisSize.min,
                crossAxisAlignment: CrossAxisAlignment.stretch,
                children: [
                  Row(
                    children: [
                      const Icon(
                        Icons.straighten_rounded,
                        size: 16,
                        color: EqColors.gold,
                      ),
                      const SizedBox(width: 8),
                      Expanded(
                        child: Text(
                          table.label,
                          style: GoogleFonts.poppins(
                            fontSize: 13,
                            fontWeight: FontWeight.w600,
                            color: EqColors.textPrimary,
                          ),
                          overflow: TextOverflow.ellipsis,
                        ),
                      ),
                      IconButton(
                        tooltip: 'Remove pin',
                        onPressed: onRemove,
                        visualDensity: VisualDensity.compact,
                        icon: const Icon(
                          Icons.delete_outline_rounded,
                          color: EqColors.lavender,
                          size: 20,
                        ),
                      ),
                      IconButton(
                        tooltip: 'Deselect',
                        onPressed: onClose,
                        visualDensity: VisualDensity.compact,
                        icon: const Icon(
                          Icons.close_rounded,
                          color: EqColors.textDeactive,
                          size: 20,
                        ),
                      ),
                    ],
                  ),
                  Text(
                    'Distance from center — pitch from horizon along pin azimuth '
                    '(0° = horizon; no true depth in panorama)',
                    style: GoogleFonts.poppins(
                      fontSize: 10,
                      height: 1.35,
                      color: EqColors.textMuted,
                    ),
                  ),
                  const SizedBox(height: 4),
                  Row(
                    children: [
                      Text(
                        'Floor',
                        style: GoogleFonts.poppins(
                          fontSize: 10,
                          color: EqColors.textDeactive,
                        ),
                      ),
                      Expanded(
                        child: SliderTheme(
                          data: SliderTheme.of(context).copyWith(
                            activeTrackColor: EqColors.gold,
                            inactiveTrackColor: EqColors.glassBorder,
                            thumbColor: EqColors.gold,
                            overlayColor:
                                EqColors.gold.withValues(alpha: 0.16),
                            trackHeight: 2.5,
                          ),
                          child: Slider(
                            value: pitch.toDouble(),
                            min: minPitch,
                            max: maxPitch,
                            onChanged: onPitchChanged,
                            onChangeEnd: onPitchChangeEnd,
                          ),
                        ),
                      ),
                      Text(
                        'Sky',
                        style: GoogleFonts.poppins(
                          fontSize: 10,
                          color: EqColors.textDeactive,
                        ),
                      ),
                      const SizedBox(width: 8),
                      SizedBox(
                        width: 48,
                        child: Text(
                          '${pitch.toStringAsFixed(0)}°',
                          textAlign: TextAlign.end,
                          style: GoogleFonts.poppins(
                            fontSize: 12,
                            fontWeight: FontWeight.w600,
                            color: EqColors.gold,
                          ),
                        ),
                      ),
                    ],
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

class _ExportSheet extends StatelessWidget {
  const _ExportSheet({
    required this.json,
    required this.onCopy,
  });

  final String json;
  final VoidCallback onCopy;

  @override
  Widget build(BuildContext context) {
    return DraggableScrollableSheet(
      initialChildSize: 0.55,
      minChildSize: 0.35,
      maxChildSize: 0.9,
      builder: (context, scrollController) {
        return ClipRRect(
          borderRadius: const BorderRadius.vertical(top: Radius.circular(24)),
          child: BackdropFilter(
            filter: ui.ImageFilter.blur(sigmaX: 16, sigmaY: 16),
            child: Container(
              decoration: const BoxDecoration(
                color: Color(0xF2131315),
                border: Border(
                  top: BorderSide(color: EqColors.glassBorder),
                ),
              ),
              child: Column(
                children: [
                  const SizedBox(height: 12),
                  Container(
                    width: 40,
                    height: 4,
                    decoration: BoxDecoration(
                      color: EqColors.glassBorder,
                      borderRadius: BorderRadius.circular(99),
                    ),
                  ),
                  Padding(
                    padding: const EdgeInsets.fromLTRB(20, 18, 20, 8),
                    child: Row(
                      children: [
                        Expanded(
                          child: Text(
                            'Floor plan JSON',
                            style: GoogleFonts.playfairDisplay(
                              fontSize: 22,
                              fontWeight: FontWeight.bold,
                              color: EqColors.textPrimary,
                            ),
                          ),
                        ),
                        FilledButton.icon(
                          onPressed: onCopy,
                          style: FilledButton.styleFrom(
                            backgroundColor: EqColors.primaryAccent,
                            foregroundColor: EqColors.textPrimary,
                          ),
                          icon: const Icon(Icons.copy_rounded, size: 16),
                          label: const Text('Copy'),
                        ),
                      ],
                    ),
                  ),
                  Expanded(
                    child: SingleChildScrollView(
                      controller: scrollController,
                      padding: const EdgeInsets.fromLTRB(20, 8, 20, 28),
                      child: SelectableText(
                        json,
                        style: GoogleFonts.robotoMono(
                          fontSize: 11,
                          height: 1.4,
                          color: EqColors.gold,
                        ),
                      ),
                    ),
                  ),
                ],
              ),
            ),
          ),
        );
      },
    );
  }
}
