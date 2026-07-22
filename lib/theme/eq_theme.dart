import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import 'eq_colors.dart';

ThemeData buildExperienceQualityTheme() {
  final poppins = GoogleFonts.poppinsTextTheme(ThemeData.dark().textTheme);
  final playfair = GoogleFonts.playfairDisplayTextTheme();

  return ThemeData(
    useMaterial3: true,
    brightness: Brightness.dark,
    scaffoldBackgroundColor: EqColors.background,
    colorScheme: const ColorScheme.dark(
      surface: EqColors.surface,
      primary: EqColors.primaryAccent,
      secondary: EqColors.gold,
      onPrimary: EqColors.textPrimary,
      onSecondary: EqColors.background,
      onSurface: EqColors.textPrimary,
    ),
    textTheme: poppins.copyWith(
      displayLarge: playfair.displayLarge?.copyWith(
        color: EqColors.textPrimary,
        fontWeight: FontWeight.bold,
      ),
      displayMedium: playfair.displayMedium?.copyWith(
        color: EqColors.textPrimary,
        fontWeight: FontWeight.bold,
      ),
      headlineLarge: playfair.headlineLarge?.copyWith(
        color: EqColors.textPrimary,
        fontWeight: FontWeight.bold,
        letterSpacing: -0.9,
      ),
      headlineMedium: playfair.headlineMedium?.copyWith(
        color: EqColors.gold,
        fontWeight: FontWeight.w600,
      ),
      headlineSmall: playfair.headlineSmall?.copyWith(
        color: EqColors.gold,
        fontWeight: FontWeight.w600,
      ),
      titleLarge: playfair.titleLarge?.copyWith(
        color: EqColors.gold,
        fontWeight: FontWeight.w600,
      ),
      bodyLarge: poppins.bodyLarge?.copyWith(color: EqColors.textPrimary),
      bodyMedium: poppins.bodyMedium?.copyWith(color: EqColors.textSecondary),
      labelLarge: poppins.labelLarge?.copyWith(
        color: EqColors.textPrimary,
        fontWeight: FontWeight.w600,
        letterSpacing: -0.7,
      ),
    ),
    inputDecorationTheme: InputDecorationTheme(
      filled: true,
      fillColor: EqColors.glassFill,
      hintStyle: poppins.bodyMedium?.copyWith(color: EqColors.textDeactive),
      labelStyle: poppins.bodySmall?.copyWith(color: EqColors.lavender),
      contentPadding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      enabledBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: EqColors.glassBorder),
      ),
      focusedBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: EqColors.primaryAccent),
      ),
      errorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: Colors.redAccent),
      ),
      focusedErrorBorder: OutlineInputBorder(
        borderRadius: BorderRadius.circular(14),
        borderSide: const BorderSide(color: Colors.redAccent),
      ),
    ),
  );
}
