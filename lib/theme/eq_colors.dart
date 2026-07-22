import 'package:flutter/material.dart';

/// Experience Quality design tokens from Figma (DvkkRmdpmdi4AovFW0fkDb).
abstract final class EqColors {
  static const background = Color(0xFF131315);
  static const surface = Color(0xFF1C1B1D);
  static const surfaceElevated = Color(0xFF1A172A);

  static const textPrimary = Color(0xFFF9F9FA);
  static const textSecondary = Color(0xFFE5E1E4);
  static const textMuted = Color(0xFFD0C5AF);
  static const textDeactive = Color(0xFF8E8E93);

  /// Gold accent — titles, follow, hotspot emphasis.
  static const gold = Color(0xFFF2CA50);
  static const goldSolid = Color(0xFFD4AF37);

  /// Lavender — badges, quotes, secondary accents.
  static const lavender = Color(0xFFC9BEFF);
  static const lavenderBorder = Color(0x40745AEB);

  /// Primary CTA — Reserve Table (#745aeb).
  static const primaryAccent = Color(0xFF745AEB);
  static const primaryDeactive = Color(0xFF272241);

  static const glassFill = Color(0x14FFFFFF);
  static const glassBorder = Color(0x26FFFFFF);
  static const glassFollow = Color(0xB3524623);

  /// Experience Core concentric bands (center → outer), from Exp Score/PopUP.
  static const coreDeepRed = Color(0xFFA3001B);
  static const coreOrange = Color(0xFFEB7222);
  static const coreAmber = Color(0xFFEBA82B);
  static const coreTeal = Color(0xFF2E7175);
  static const coreLime = Color(0xFF53EB8D);

  /// Radar grid / spoke strokes.
  static const radarGrid = Color(0xFFC9BEFF);

  /// Aggregate score in the radar center.
  static const scoreCream = Color(0xFFE6DFC5);

  static const List<Color> experienceCoreBands = [
    coreDeepRed,
    coreOrange,
    coreAmber,
    coreTeal,
    coreLime,
  ];
}
