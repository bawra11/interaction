# Graph Report - 360-photo-viewer  (2026-07-23)

## Corpus Check
- 25 files · ~75,861 words
- Verdict: corpus is large enough that graph structure adds value.

## Summary
- 432 nodes · 545 edges · 19 communities (18 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `f3809ef2`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- floor_plan_editor_screen.dart
- home_screen.dart
- spaces_store.dart
- panorama_viewer_screen.dart
- experience_quality_screen.dart
- experience_quality_scorer.dart
- reservation_form_sheet.dart
- eq_colors.dart
- table_hotspot_loader.dart
- main.dart
- experience_quality_score.dart
- panorama_space.dart
- table_hotspot.dart
- floor_plan_export_test.dart
- equirectangular.dart
- post-commit
- post-checkout
- setup-graphify-hooks.sh
- 360° Photo Viewer

## God Nodes (most connected - your core abstractions)
1. `360° Photo Viewer` - 6 edges
2. `Table pin token schema` - 6 edges
3. `SpacesStore` - 4 edges
4. `ExperienceQualityScores` - 4 edges
5. `SpacesScope` - 3 edges
6. `PhotoViewer360App` - 3 edges
7. `_PhotoViewer360AppState` - 3 edges
8. `TableHotspot` - 3 edges
9. `ExperienceQualityScreen` - 3 edges
10. `_ExperienceQualityScreenState` - 3 edges

## Surprising Connections (you probably didn't know these)
- `ExperienceQualityScorer` --inherits--> `StatefulWidget`  [EXTRACTED]
  lib/widgets/experience_quality_scorer.dart → None  _Bridges community 9 → community 5_
- `ReservationFormSheet` --inherits--> `StatefulWidget`  [EXTRACTED]
  lib/widgets/reservation_form_sheet.dart → None  _Bridges community 9 → community 6_
- `_BackButton` --inherits--> `StatelessWidget`  [EXTRACTED]
  lib/screens/experience_quality_screen.dart → None  _Bridges community 4 → community 1_
- `_PanoramaAppBar` --inherits--> `StatelessWidget`  [EXTRACTED]
  lib/screens/panorama_viewer_screen.dart → None  _Bridges community 1 → community 3_

## Import Cycles
- None detected.

## Communities (19 total, 1 thin omitted)

### Community 0 - "floor_plan_editor_screen.dart"
Cohesion: 0.03
Nodes (63): FocusNode, _applyImageBytes, build, canSave, _confirmRemoveSelected, _confirmRemoveTable, controller, createState (+55 more)

### Community 1 - "home_screen.dart"
Cohesion: 0.06
Nodes (36): experience_quality_screen.dart, floor_plan_editor_screen.dart, _BottomHint, _EmptyPickState, _ErrorOverlay, _ExportSheet, _LoadingOverlay, _PinDistancePanel (+28 more)

### Community 2 - "spaces_store.dart"
Cohesion: 0.06
Nodes (34): ChangeNotifier, dart:io, InheritedNotifier, byId, createFromImage, _custom, delete, demoId (+26 more)

### Community 3 - "panorama_viewer_screen.dart"
Cohesion: 0.06
Nodes (34): dart:async, ../data/table_hotspot_loader.dart, ImageProvider?, build, createState, _debugChip, _debugChipHide, _decodePanorama (+26 more)

### Community 4 - "experience_quality_screen.dart"
Cohesion: 0.08
Nodes (26): dart:ui, eq_colors.dart, _BackButton, build, createState, initialScores, initState, onPressed (+18 more)

### Community 5 - "experience_quality_scorer.dart"
Cohesion: 0.07
Nodes (29): CustomPainter, dart:math, int?, _activeAxis, _axisUnit, _BadgePainter, build, chartSize (+21 more)

### Community 6 - "reservation_form_sheet.dart"
Cohesion: 0.07
Nodes (27): DateTime, FormState, IconData, build, createState, _date, dispose, _formKey (+19 more)

### Community 7 - "eq_colors.dart"
Cohesion: 0.07
Nodes (27): background, coreAmber, coreDeepRed, coreLime, coreOrange, coreTeal, EqColors, experienceCoreBands (+19 more)

### Community 8 - "table_hotspot_loader.dart"
Cohesion: 0.09
Nodes (22): dart:convert, double?, assetPath, codec, data, decoded, frame, height (+14 more)

### Community 9 - "main.dart"
Cohesion: 0.11
Nodes (21): ../data/spaces_store.dart, build, createState, dispose, initState, main, PhotoViewer360App, _PhotoViewer360AppState (+13 more)

### Community 10 - "experience_quality_score.dart"
Cohesion: 0.11
Nodes (19): @immutable, int get, asMap, axisCount, copyWith, defaults, dimensions, ExperienceDimension (+11 more)

### Community 11 - "panorama_space.dart"
Cohesion: 0.11
Nodes (18): bool get, assetPath, copyWith, editable, fromPersistedJson, hasLocalImage, id, imageHeight (+10 more)

### Community 12 - "table_hotspot.dart"
Cohesion: 0.11
Nodes (17): copyWith, fromJson, id, label, latitude, listFromToken, longitude, metadata (+9 more)

### Community 13 - "floor_plan_export_test.dart"
Cohesion: 0.22
Nodes (8): package:flutter_test/flutter_test.dart, package:photo_viewer_360/main.dart, package:photo_viewer_360/models/table_hotspot.dart, package:photo_viewer_360/utils/equirectangular.dart, package:photo_viewer_360/utils/floor_plan_export.dart, main, main, main

### Community 14 - "equirectangular.dart"
Cohesion: 0.22
Nodes (8): latitude, latLonToPixel, longitude, PixelCoords, pixelToLatLon, SphericalAngles, x, y

### Community 15 - "post-commit"
Cohesion: 0.40
Nodes (4): post-commit script, GRAPHIFY_CHANGED, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 16 - "post-checkout"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 18 - "360° Photo Viewer"
Cohesion: 0.17
Nodes (11): 360° Photo Viewer, Calibrating in the app (debug), Conversion (equirectangular W×H), Envelope, Example payload (`assets/tables.json`), How to pick pixels, Knowledge graph (graphify), Run (+3 more)

## Knowledge Gaps
- **282 isolated node(s):** `demoId`, `_indexFileName`, `_custom`, `_memoryImages`, `_demoTables` (+277 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TableHotspot` connect `table_hotspot.dart` to `floor_plan_editor_screen.dart`, `reservation_form_sheet.dart`?**
  _High betweenness centrality (0.019) - this node is a cross-community bridge._
- **Why does `ExperienceQualityScores` connect `experience_quality_score.dart` to `experience_quality_screen.dart`, `experience_quality_scorer.dart`?**
  _High betweenness centrality (0.018) - this node is a cross-community bridge._
- **Why does `SpacesStore` connect `spaces_store.dart` to `main.dart`?**
  _High betweenness centrality (0.008) - this node is a cross-community bridge._
- **What connects `demoId`, `_indexFileName`, `_custom` to the rest of the system?**
  _282 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `floor_plan_editor_screen.dart` be split into smaller, more focused modules?**
  _Cohesion score 0.03125 - nodes in this community are weakly interconnected._
- **Should `home_screen.dart` be split into smaller, more focused modules?**
  _Cohesion score 0.06156156156156156 - nodes in this community are weakly interconnected._
- **Should `spaces_store.dart` be split into smaller, more focused modules?**
  _Cohesion score 0.058823529411764705 - nodes in this community are weakly interconnected._