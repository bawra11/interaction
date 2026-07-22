# Graph Report - .  (2026-07-23)

## Corpus Check
- cluster-only mode — file stats not available

## Summary
- 420 nodes · 532 edges · 18 communities (17 shown, 1 thin omitted)
- Extraction: 100% EXTRACTED · 0% INFERRED · 0% AMBIGUOUS
- Token cost: 0 input · 0 output

## Graph Freshness
- Built from commit: `4705ea0a`
- Run `git rev-parse HEAD` and compare to check if the graph is stale.
- Run `graphify update .` after code changes (no API cost).

## Community Hubs (Navigation)
- Community 0
- Community 1
- Community 2
- Community 3
- Community 4
- Community 5
- Community 6
- Community 7
- Community 8
- Community 9
- Community 10
- Community 11
- Community 12
- Community 13
- Community 14
- Community 15
- Community 16
- Community 17

## God Nodes (most connected - your core abstractions)
1. `SpacesStore` - 4 edges
2. `ExperienceQualityScores` - 4 edges
3. `SpacesScope` - 3 edges
4. `PhotoViewer360App` - 3 edges
5. `_PhotoViewer360AppState` - 3 edges
6. `TableHotspot` - 3 edges
7. `ExperienceQualityScreen` - 3 edges
8. `_ExperienceQualityScreenState` - 3 edges
9. `FloorPlanEditorScreen` - 3 edges
10. `_FloorPlanEditorScreenState` - 3 edges

## Surprising Connections (you probably didn't know these)
- `ReservationFormSheet` --inherits--> `StatefulWidget`  [EXTRACTED]
  lib/widgets/reservation_form_sheet.dart → None  _Bridges community 9 → community 6_
- `_BackButton` --inherits--> `StatelessWidget`  [EXTRACTED]
  lib/screens/experience_quality_screen.dart → None  _Bridges community 4 → community 1_
- `_PanoramaAppBar` --inherits--> `StatelessWidget`  [EXTRACTED]
  lib/screens/panorama_viewer_screen.dart → None  _Bridges community 1 → community 3_

## Import Cycles
- None detected.

## Communities (18 total, 1 thin omitted)

### Community 0 - "Community 0"
Cohesion: 0.03
Nodes (63): FocusNode, _applyImageBytes, build, canSave, _confirmRemoveSelected, _confirmRemoveTable, controller, createState (+55 more)

### Community 1 - "Community 1"
Cohesion: 0.06
Nodes (36): experience_quality_screen.dart, floor_plan_editor_screen.dart, _BottomHint, _EmptyPickState, _ErrorOverlay, _ExportSheet, _LoadingOverlay, _PinDistancePanel (+28 more)

### Community 2 - "Community 2"
Cohesion: 0.06
Nodes (34): ChangeNotifier, dart:io, InheritedNotifier, byId, createFromImage, _custom, delete, demoId (+26 more)

### Community 3 - "Community 3"
Cohesion: 0.06
Nodes (34): dart:async, ../data/table_hotspot_loader.dart, ImageProvider?, build, createState, _debugChip, _debugChipHide, _decodePanorama (+26 more)

### Community 4 - "Community 4"
Cohesion: 0.08
Nodes (26): dart:ui, eq_colors.dart, _BackButton, build, createState, initialScores, initState, onPressed (+18 more)

### Community 5 - "Community 5"
Cohesion: 0.07
Nodes (27): CustomPainter, dart:math, int?, _activeAxis, _axisUnit, _BadgePainter, build, chartSize (+19 more)

### Community 6 - "Community 6"
Cohesion: 0.07
Nodes (27): DateTime, FormState, IconData, build, createState, _date, dispose, _formKey (+19 more)

### Community 7 - "Community 7"
Cohesion: 0.07
Nodes (27): background, coreAmber, coreDeepRed, coreLime, coreOrange, coreTeal, EqColors, experienceCoreBands (+19 more)

### Community 8 - "Community 8"
Cohesion: 0.09
Nodes (22): dart:convert, double?, assetPath, codec, data, decoded, frame, height (+14 more)

### Community 9 - "Community 9"
Cohesion: 0.11
Nodes (22): data/spaces_store.dart, build, createState, dispose, initState, main, PhotoViewer360App, _PhotoViewer360AppState (+14 more)

### Community 10 - "Community 10"
Cohesion: 0.10
Nodes (20): @immutable, int get, asMap, axisCount, copyWith, defaults, dimensions, ExperienceDimension (+12 more)

### Community 11 - "Community 11"
Cohesion: 0.11
Nodes (18): bool get, assetPath, copyWith, editable, fromPersistedJson, hasLocalImage, id, imageHeight (+10 more)

### Community 12 - "Community 12"
Cohesion: 0.11
Nodes (17): copyWith, fromJson, id, label, latitude, listFromToken, longitude, metadata (+9 more)

### Community 13 - "Community 13"
Cohesion: 0.22
Nodes (8): package:flutter_test/flutter_test.dart, package:photo_viewer_360/main.dart, package:photo_viewer_360/models/table_hotspot.dart, package:photo_viewer_360/utils/equirectangular.dart, package:photo_viewer_360/utils/floor_plan_export.dart, main, main, main

### Community 14 - "Community 14"
Cohesion: 0.22
Nodes (8): latitude, latLonToPixel, longitude, PixelCoords, pixelToLatLon, SphericalAngles, x, y

### Community 15 - "Community 15"
Cohesion: 0.40
Nodes (4): post-commit script, GRAPHIFY_CHANGED, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

### Community 16 - "Community 16"
Cohesion: 0.50
Nodes (3): post-checkout script, GRAPHIFY_REBUILD_LOG, PYTHONHASHSEED

## Knowledge Gaps
- **273 isolated node(s):** `demoId`, `_indexFileName`, `_custom`, `_memoryImages`, `_demoTables` (+268 more)
  These have ≤1 connection - possible missing edges or undocumented components.
- **1 thin communities (<3 nodes) omitted from report** — run `graphify query` to explore isolated nodes.

## Suggested Questions
_Questions this graph is uniquely positioned to answer:_

- **Why does `TableHotspot` connect `Community 12` to `Community 0`, `Community 6`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Why does `ExperienceQualityScores` connect `Community 10` to `Community 4`, `Community 5`?**
  _High betweenness centrality (0.020) - this node is a cross-community bridge._
- **Why does `SpacesStore` connect `Community 2` to `Community 9`?**
  _High betweenness centrality (0.011) - this node is a cross-community bridge._
- **What connects `demoId`, `_indexFileName`, `_custom` to the rest of the system?**
  _273 weakly-connected nodes found - possible documentation gaps or missing edges._
- **Should `Community 0` be split into smaller, more focused modules?**
  _Cohesion score 0.03125 - nodes in this community are weakly interconnected._
- **Should `Community 1` be split into smaller, more focused modules?**
  _Cohesion score 0.06156156156156156 - nodes in this community are weakly interconnected._
- **Should `Community 2` be split into smaller, more focused modules?**
  _Cohesion score 0.058823529411764705 - nodes in this community are weakly interconnected._