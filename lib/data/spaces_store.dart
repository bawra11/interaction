import 'dart:convert';
import 'dart:io';

import 'package:flutter/foundation.dart';
import 'package:flutter/widgets.dart';
import 'package:path_provider/path_provider.dart';

import '../models/panorama_space.dart';
import '../models/table_hotspot.dart';
import 'table_hotspot_loader.dart';

/// In-session + on-disk catalog of curated 360° experiences.
class SpacesStore extends ChangeNotifier {
  SpacesStore();

  static const demoId = 'demo-restaurant';
  static const _indexFileName = 'spaces_index.json';

  final List<PanoramaSpace> _custom = [];
  final Map<String, Uint8List> _memoryImages = {};
  List<TableHotspot> _demoTables = const [];
  var _ready = false;
  Object? _loadError;

  bool get isReady => _ready;
  Object? get loadError => _loadError;

  /// Demo experiences first, then user-created spaces (newest first).
  List<PanoramaSpace> get spaces => [
        _demoSpace(),
        ..._custom.reversed,
      ];

  PanoramaSpace? byId(String id) {
    if (id == demoId) return _demoSpace();
    for (final space in _custom) {
      if (space.id == id) return space;
    }
    return null;
  }

  Future<void> load() async {
    _loadError = null;
    try {
      _demoTables = await loadTableHotspots(
        panoramaAsset: 'assets/restaurant_360.jpg',
      );
      notifyListeners();
    } catch (error, stack) {
      debugPrint('SpacesStore demo load failed: $error\n$stack');
      _loadError = error;
    }

    try {
      if (!kIsWeb) {
        await _loadCustomFromDisk();
      }
    } catch (error, stack) {
      debugPrint('SpacesStore custom load failed: $error\n$stack');
      // Demo remains available even if disk persistence is unavailable.
    } finally {
      _ready = true;
      notifyListeners();
    }
  }

  /// Creates a new editable space from an uploaded equirectangular image.
  Future<PanoramaSpace> createFromImage({
    required Uint8List bytes,
    required double imageWidth,
    required double imageHeight,
    String? title,
  }) async {
    final id = 'space-${DateTime.now().millisecondsSinceEpoch}';
    final index = _custom.length + 1;
    final resolvedTitle = (title != null && title.trim().isNotEmpty)
        ? title.trim()
        : 'Space $index';

    String? localPath;
    if (!kIsWeb) {
      localPath = await _writeImageFile(id, bytes);
    }

    final space = PanoramaSpace(
      id: id,
      title: resolvedTitle,
      subtitle: 'Custom 360° · tap to pin tables',
      tables: const [],
      localImagePath: localPath,
      imageWidth: imageWidth,
      imageHeight: imageHeight,
      editable: true,
    );

    _memoryImages[id] = bytes;
    _custom.add(space);
    await _persistIndex();
    notifyListeners();
    return space;
  }

  Future<void> updateTables(String id, List<TableHotspot> tables) async {
    final i = _custom.indexWhere((s) => s.id == id);
    if (i < 0) return;
    final count = tables.length;
    _custom[i] = _custom[i].copyWith(
      tables: List<TableHotspot>.unmodifiable(tables),
      subtitle: _subtitleForTableCount(count),
    );
    await _persistIndex();
    notifyListeners();
  }

  /// Persists experience name + table pins for the landing grid.
  Future<void> saveSpace({
    required String id,
    required String title,
    required List<TableHotspot> tables,
  }) async {
    final i = _custom.indexWhere((s) => s.id == id);
    if (i < 0) return;
    final trimmed = title.trim();
    final resolved =
        trimmed.isEmpty ? (_custom[i].title.isEmpty ? 'Untitled' : _custom[i].title) : trimmed;
    final count = tables.length;
    _custom[i] = _custom[i].copyWith(
      title: resolved,
      tables: List<TableHotspot>.unmodifiable(tables),
      subtitle: _subtitleForTableCount(count),
    );
    await _persistIndex();
    notifyListeners();
  }

  String _subtitleForTableCount(int count) {
    if (count == 0) return 'Custom 360° · tap to pin tables';
    return '$count table${count == 1 ? '' : 's'} pinned';
  }

  Future<void> replaceImage({
    required String id,
    required Uint8List bytes,
    required double imageWidth,
    required double imageHeight,
  }) async {
    final i = _custom.indexWhere((s) => s.id == id);
    if (i < 0) return;

    String? localPath = _custom[i].localImagePath;
    if (!kIsWeb) {
      localPath = await _writeImageFile(id, bytes);
    }
    _memoryImages[id] = bytes;
    _custom[i] = _custom[i].copyWith(
      localImagePath: localPath,
      imageWidth: imageWidth,
      imageHeight: imageHeight,
    );
    await _persistIndex();
    notifyListeners();
  }

  Future<void> delete(String id) async {
    final i = _custom.indexWhere((s) => s.id == id);
    if (i < 0) return;
    final path = _custom[i].localImagePath;
    _custom.removeAt(i);
    _memoryImages.remove(id);
    if (path != null && !kIsWeb) {
      try {
        final file = File(path);
        if (await file.exists()) await file.delete();
      } catch (_) {}
    }
    await _persistIndex();
    notifyListeners();
  }

  Future<Uint8List?> imageBytesFor(String id) async {
    final cached = _memoryImages[id];
    if (cached != null) return cached;

    final space = byId(id);
    final path = space?.localImagePath;
    if (path == null || kIsWeb) return null;

    final file = File(path);
    if (!await file.exists()) return null;
    final bytes = await file.readAsBytes();
    _memoryImages[id] = bytes;
    return bytes;
  }

  PanoramaSpace _demoSpace() {
    return PanoramaSpace(
      id: demoId,
      title: 'Dining Room',
      subtitle: _demoTables.isEmpty
          ? 'Signature restaurant 360°'
          : '${_demoTables.length} tables · Experience Quality',
      tables: _demoTables,
      assetPath: 'assets/restaurant_360.jpg',
      isDemo: true,
      editable: false,
    );
  }

  Future<void> _loadCustomFromDisk() async {
    final dir = await _spacesDir();
    final indexFile = File('${dir.path}/$_indexFileName');
    if (!await indexFile.exists()) return;

    final decoded = jsonDecode(await indexFile.readAsString());
    if (decoded is! List) return;

    _custom
      ..clear()
      ..addAll(
        decoded
            .cast<Map<String, dynamic>>()
            .map(PanoramaSpace.fromPersistedJson)
            .where((s) => s.localImagePath != null),
      );
  }

  Future<void> _persistIndex() async {
    if (kIsWeb) return;
    try {
      final dir = await _spacesDir();
      final indexFile = File('${dir.path}/$_indexFileName');
      final payload = _custom.map((s) => s.toPersistedJson()).toList();
      await indexFile.writeAsString(
        const JsonEncoder.withIndent('  ').convert(payload),
      );
    } catch (error, stack) {
      debugPrint('SpacesStore persist failed: $error\n$stack');
    }
  }

  Future<String> _writeImageFile(String id, Uint8List bytes) async {
    final dir = await _spacesDir();
    final file = File('${dir.path}/$id.jpg');
    await file.writeAsBytes(bytes, flush: true);
    return file.path;
  }

  Future<Directory> _spacesDir() async {
    final docs = await getApplicationDocumentsDirectory();
    final dir = Directory('${docs.path}/eq_spaces');
    if (!await dir.exists()) {
      await dir.create(recursive: true);
    }
    return dir;
  }
}

/// Inherited access to [SpacesStore].
class SpacesScope extends InheritedNotifier<SpacesStore> {
  const SpacesScope({
    super.key,
    required SpacesStore store,
    required super.child,
  }) : super(notifier: store);

  static SpacesStore of(BuildContext context) {
    final scope = context.dependOnInheritedWidgetOfExactType<SpacesScope>();
    assert(scope != null, 'SpacesScope not found');
    return scope!.notifier!;
  }
}
