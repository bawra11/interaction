import 'dart:ui';

import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../theme/eq_colors.dart';

/// Glass pill CTA anchored on a table in the panorama (Experience Quality).
class TableBookHotspotButton extends StatelessWidget {
  const TableBookHotspotButton({
    super.key,
    required this.label,
    required this.onPressed,
    this.onLongPress,
    this.selected = false,
    this.editMode = false,
  });

  final String label;
  final VoidCallback onPressed;
  final VoidCallback? onLongPress;

  /// Visual highlight when this pin is selected in the editor.
  final bool selected;

  /// When true, CTA reads as a selectable pin instead of Book.
  final bool editMode;

  @override
  Widget build(BuildContext context) {
    final accent = selected ? EqColors.gold : EqColors.primaryAccent;
    final borderColor =
        selected ? EqColors.gold : EqColors.glassBorder;

    return GestureDetector(
      onTap: onPressed,
      onLongPress: onLongPress,
      child: Column(
        mainAxisSize: MainAxisSize.min,
        children: [
          ClipRRect(
            borderRadius: BorderRadius.circular(999),
            child: BackdropFilter(
              filter: ImageFilter.blur(sigmaX: 6, sigmaY: 6),
              child: Container(
                padding:
                    const EdgeInsets.symmetric(horizontal: 12, vertical: 8),
                decoration: BoxDecoration(
                  color: accent.withValues(alpha: 0.92),
                  borderRadius: BorderRadius.circular(999),
                  border: Border.all(
                    color: borderColor,
                    width: selected ? 1.5 : 1,
                  ),
                  boxShadow: [
                    BoxShadow(
                      color: Colors.black.withValues(alpha: 0.35),
                      blurRadius: 12,
                      offset: const Offset(0, 4),
                    ),
                  ],
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    Icon(
                      editMode
                          ? Icons.push_pin_rounded
                          : Icons.event_seat_rounded,
                      size: 14,
                      color: EqColors.textPrimary,
                    ),
                    const SizedBox(width: 6),
                    Text(
                      editMode ? 'PIN' : 'BOOK',
                      style: GoogleFonts.poppins(
                        fontSize: 11,
                        fontWeight: FontWeight.w600,
                        letterSpacing: -0.4,
                        color: EqColors.textPrimary,
                      ),
                    ),
                  ],
                ),
              ),
            ),
          ),
          const SizedBox(height: 4),
          Container(
            padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 3),
            decoration: BoxDecoration(
              color: EqColors.background.withValues(alpha: 0.75),
              borderRadius: BorderRadius.circular(8),
              border: Border.all(color: borderColor),
            ),
            child: Text(
              label,
              style: GoogleFonts.poppins(
                fontSize: 10,
                fontWeight: FontWeight.w500,
                color: EqColors.gold,
              ),
            ),
          ),
        ],
      ),
    );
  }
}
