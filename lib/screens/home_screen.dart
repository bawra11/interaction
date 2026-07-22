import 'dart:ui';

import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../data/spaces_store.dart';
import '../models/panorama_space.dart';
import '../models/experience_quality_score.dart';
import '../theme/eq_colors.dart';
import '../widgets/experience_quality_scorer.dart';
import 'experience_quality_screen.dart';
import 'floor_plan_editor_screen.dart';
import 'panorama_viewer_screen.dart';

/// Experience Quality curation grid — landing for 360° spaces.
class HomeScreen extends StatelessWidget {
  const HomeScreen({super.key});

  @override
  Widget build(BuildContext context) {
    final store = SpacesScope.of(context);

    return Scaffold(
      backgroundColor: EqColors.background,
      floatingActionButton: FloatingActionButton.extended(
        onPressed: () => _openCreate(context),
        backgroundColor: EqColors.primaryAccent,
        foregroundColor: EqColors.textPrimary,
        icon: const Icon(Icons.add_rounded),
        label: Text(
          'Create experience',
          style: GoogleFonts.poppins(
            fontWeight: FontWeight.w600,
            letterSpacing: -0.4,
          ),
        ),
      ),
      body: DecoratedBox(
        decoration: const BoxDecoration(
          gradient: LinearGradient(
            begin: Alignment.topCenter,
            end: Alignment.bottomCenter,
            colors: [
              Color(0xFF1A172A),
              EqColors.background,
              EqColors.background,
            ],
            stops: [0, 0.28, 1],
          ),
        ),
        child: SafeArea(
          child: CustomScrollView(
            slivers: [
              SliverToBoxAdapter(child: _Header(spaceCount: store.spaces.length)),
              SliverPadding(
                padding: const EdgeInsets.fromLTRB(20, 8, 20, 100),
                sliver: SliverGrid(
                  gridDelegate: const SliverGridDelegateWithFixedCrossAxisCount(
                    crossAxisCount: 2,
                    mainAxisSpacing: 14,
                    crossAxisSpacing: 14,
                    childAspectRatio: 0.72,
                  ),
                  delegate: SliverChildBuilderDelegate(
                    (context, index) {
                      final space = store.spaces[index];
                      return _ExperienceCard(
                        space: space,
                        onTap: () => _openSpace(context, space),
                        onDelete: space.editable
                            ? () => store.delete(space.id)
                            : null,
                      );
                    },
                    childCount: store.spaces.length,
                  ),
                ),
              ),
            ],
          ),
        ),
      ),
    );
  }

  void _openSpace(BuildContext context, PanoramaSpace space) {
    if (space.isDemo) {
      Navigator.of(context).push(
        MaterialPageRoute<void>(
          builder: (_) => const PanoramaViewerScreen(),
        ),
      );
      return;
    }
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => FloorPlanEditorScreen(spaceId: space.id),
      ),
    );
  }

  void _openCreate(BuildContext context) {
    Navigator.of(context).push(
      MaterialPageRoute<void>(
        builder: (_) => const FloorPlanEditorScreen(),
      ),
    );
  }
}

class _Header extends StatelessWidget {
  const _Header({required this.spaceCount});

  final int spaceCount;

  @override
  Widget build(BuildContext context) {
    return Padding(
      padding: const EdgeInsets.fromLTRB(24, 28, 24, 20),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              Container(
                padding: const EdgeInsets.symmetric(horizontal: 10, vertical: 5),
                decoration: BoxDecoration(
                  color: EqColors.glassFill,
                  borderRadius: BorderRadius.circular(999),
                  border: Border.all(color: EqColors.lavenderBorder),
                ),
                child: Row(
                  mainAxisSize: MainAxisSize.min,
                  children: [
                    const Icon(
                      Icons.auto_awesome,
                      size: 12,
                      color: EqColors.lavender,
                    ),
                    const SizedBox(width: 6),
                    Text(
                      'CURATION',
                      style: GoogleFonts.poppins(
                        fontSize: 10,
                        fontWeight: FontWeight.w600,
                        letterSpacing: 1.2,
                        color: EqColors.lavender,
                      ),
                    ),
                  ],
                ),
              ),
              const Spacer(),
              Text(
                '$spaceCount places',
                style: GoogleFonts.poppins(
                  fontSize: 12,
                  color: EqColors.textMuted,
                ),
              ),
            ],
          ),
          const SizedBox(height: 18),
          Row(
            crossAxisAlignment: CrossAxisAlignment.start,
            children: [
              Expanded(
                child: Text(
                  'Experience\nQuality',
                  style: GoogleFonts.playfairDisplay(
                    fontSize: 42,
                    fontWeight: FontWeight.bold,
                    height: 1.05,
                    letterSpacing: -1,
                    color: EqColors.textPrimary,
                  ),
                ),
              ),
              const SizedBox(width: 8),
              ExpScoreBadge(
                scores: ExperienceQualityScores.defaults(),
                size: 52,
                onTap: () {
                  Navigator.of(context).push(
                    MaterialPageRoute<void>(
                      builder: (_) => const ExperienceQualityScreen(),
                    ),
                  );
                },
              ),
            ],
          ),
          const SizedBox(height: 10),
          Text(
            'Open a 360° dining room — or create a new experience\n'
            'from your equirectangular panorama.',
            style: GoogleFonts.poppins(
              fontSize: 13,
              height: 1.45,
              color: EqColors.textSecondary,
            ),
          ),
          const SizedBox(height: 14),
          Align(
            alignment: Alignment.centerLeft,
            child: TextButton.icon(
              onPressed: () {
                Navigator.of(context).push(
                  MaterialPageRoute<void>(
                    builder: (_) => const ExperienceQualityScreen(),
                  ),
                );
              },
              style: TextButton.styleFrom(
                foregroundColor: EqColors.gold,
                padding: EdgeInsets.zero,
                visualDensity: VisualDensity.compact,
              ),
              icon: const Icon(Icons.radar_rounded, size: 18),
              label: Text(
                'Score experience quality',
                style: GoogleFonts.poppins(
                  fontSize: 13,
                  fontWeight: FontWeight.w600,
                ),
              ),
            ),
          ),
        ],
      ),
    );
  }
}

class _ExperienceCard extends StatelessWidget {
  const _ExperienceCard({
    required this.space,
    required this.onTap,
    this.onDelete,
  });

  final PanoramaSpace space;
  final VoidCallback onTap;
  final VoidCallback? onDelete;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onTap,
        onLongPress: onDelete == null
            ? null
            : () => _confirmDelete(context),
        borderRadius: BorderRadius.circular(20),
        child: ClipRRect(
          borderRadius: BorderRadius.circular(20),
          child: BackdropFilter(
            filter: ImageFilter.blur(sigmaX: 12, sigmaY: 12),
            child: DecoratedBox(
              decoration: BoxDecoration(
                borderRadius: BorderRadius.circular(20),
                gradient: LinearGradient(
                  begin: Alignment.topLeft,
                  end: Alignment.bottomRight,
                  colors: space.isDemo
                      ? const [
                          Color(0xFF2A2438),
                          Color(0xFF1C1B1D),
                        ]
                      : const [
                          Color(0xFF221F2E),
                          Color(0xFF17161A),
                        ],
                ),
                border: Border.all(color: EqColors.glassBorder),
              ),
              child: Padding(
                padding: const EdgeInsets.all(14),
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Row(
                      children: [
                        Container(
                          width: 40,
                          height: 40,
                          decoration: BoxDecoration(
                            color: (space.isDemo
                                    ? EqColors.gold
                                    : EqColors.primaryAccent)
                                .withValues(alpha: 0.18),
                            borderRadius: BorderRadius.circular(12),
                          ),
                          child: Icon(
                            space.isDemo
                                ? Icons.threed_rotation_rounded
                                : Icons.panorama_photosphere_outlined,
                            size: 22,
                            color: space.isDemo
                                ? EqColors.gold
                                : EqColors.lavender,
                          ),
                        ),
                        const Spacer(),
                        if (space.isDemo)
                          _Tag(label: 'DEMO', gold: true)
                        else
                          _Tag(label: 'YOURS'),
                      ],
                    ),
                    const Spacer(),
                    Text(
                      space.title,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: GoogleFonts.playfairDisplay(
                        fontSize: 20,
                        fontWeight: FontWeight.w600,
                        height: 1.15,
                        color: EqColors.gold,
                      ),
                    ),
                    const SizedBox(height: 6),
                    Text(
                      space.subtitle,
                      maxLines: 2,
                      overflow: TextOverflow.ellipsis,
                      style: GoogleFonts.poppins(
                        fontSize: 11,
                        height: 1.35,
                        color: EqColors.textMuted,
                      ),
                    ),
                    const SizedBox(height: 12),
                    Row(
                      children: [
                        Text(
                          'ENTER',
                          style: GoogleFonts.poppins(
                            fontSize: 11,
                            fontWeight: FontWeight.w600,
                            letterSpacing: 0.8,
                            color: EqColors.lavender,
                          ),
                        ),
                        const SizedBox(width: 4),
                        const Icon(
                          Icons.arrow_forward_rounded,
                          size: 14,
                          color: EqColors.lavender,
                        ),
                      ],
                    ),
                  ],
                ),
              ),
            ),
          ),
        ),
      ),
    );
  }

  Future<void> _confirmDelete(BuildContext context) async {
    final ok = await showDialog<bool>(
      context: context,
      builder: (context) => AlertDialog(
        backgroundColor: EqColors.surface,
        title: Text(
          'Remove experience?',
          style: GoogleFonts.playfairDisplay(color: EqColors.textPrimary),
        ),
        content: Text(
          '“${space.title}” will be removed from this device.',
          style: GoogleFonts.poppins(color: EqColors.textSecondary, fontSize: 13),
        ),
        actions: [
          TextButton(
            onPressed: () => Navigator.pop(context, false),
            child: const Text('Cancel'),
          ),
          TextButton(
            onPressed: () => Navigator.pop(context, true),
            child: Text(
              'Remove',
              style: GoogleFonts.poppins(color: EqColors.gold),
            ),
          ),
        ],
      ),
    );
    if (ok == true) onDelete?.call();
  }
}

class _Tag extends StatelessWidget {
  const _Tag({required this.label, this.gold = false});

  final String label;
  final bool gold;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 4),
      decoration: BoxDecoration(
        color: EqColors.glassFill,
        borderRadius: BorderRadius.circular(8),
        border: Border.all(
          color: gold ? EqColors.gold.withValues(alpha: 0.35) : EqColors.lavenderBorder,
        ),
      ),
      child: Text(
        label,
        style: GoogleFonts.poppins(
          fontSize: 9,
          fontWeight: FontWeight.w600,
          letterSpacing: 0.6,
          color: gold ? EqColors.gold : EqColors.lavender,
        ),
      ),
    );
  }
}
