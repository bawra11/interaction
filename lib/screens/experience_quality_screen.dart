import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../models/experience_quality_score.dart';
import '../theme/eq_colors.dart';
import '../widgets/experience_quality_scorer.dart';

/// Full-screen Experience Quality scorer (Figma Exp Score/PopUP).
class ExperienceQualityScreen extends StatefulWidget {
  const ExperienceQualityScreen({
    super.key,
    this.initialScores,
  });

  final ExperienceQualityScores? initialScores;

  @override
  State<ExperienceQualityScreen> createState() =>
      _ExperienceQualityScreenState();
}

class _ExperienceQualityScreenState extends State<ExperienceQualityScreen> {
  late ExperienceQualityScores _scores;

  @override
  void initState() {
    super.initState();
    _scores = widget.initialScores ?? ExperienceQualityScores.defaults();
  }

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      backgroundColor: EqColors.background,
      body: SafeArea(
        child: Column(
          crossAxisAlignment: CrossAxisAlignment.stretch,
          children: [
            Padding(
              padding: const EdgeInsets.fromLTRB(12, 8, 20, 0),
              child: Row(
                crossAxisAlignment: CrossAxisAlignment.start,
                children: [
                  _BackButton(onPressed: () => Navigator.of(context).maybePop()),
                  const Spacer(),
                  Column(
                    crossAxisAlignment: CrossAxisAlignment.end,
                    children: [
                      Text(
                        'Experience Quality',
                        style: GoogleFonts.playfairDisplay(
                          fontSize: 28,
                          fontWeight: FontWeight.w900,
                          color: EqColors.gold,
                          height: 1.1,
                        ),
                      ),
                      const SizedBox(height: 2),
                      Text(
                        "it's not a rating",
                        style: GoogleFonts.poppins(
                          fontSize: 14,
                          fontWeight: FontWeight.w300,
                          color: EqColors.textPrimary,
                        ),
                      ),
                    ],
                  ),
                ],
              ),
            ),
            Expanded(
              child: Center(
                child: ExperienceQualityScorer(
                  scores: _scores,
                  onChanged: (next) => setState(() => _scores = next),
                  size: MediaQuery.sizeOf(context).shortestSide * 0.62,
                ),
              ),
            ),
            Padding(
              padding: const EdgeInsets.fromLTRB(24, 0, 24, 20),
              child: _ScoreSummary(scores: _scores),
            ),
          ],
        ),
      ),
    );
  }
}

class _BackButton extends StatelessWidget {
  const _BackButton({required this.onPressed});

  final VoidCallback onPressed;

  @override
  Widget build(BuildContext context) {
    return Material(
      color: Colors.transparent,
      child: InkWell(
        onTap: onPressed,
        customBorder: const CircleBorder(),
        child: Container(
          width: 40,
          height: 40,
          decoration: BoxDecoration(
            shape: BoxShape.circle,
            color: EqColors.glassFill,
            border: Border.all(color: EqColors.glassBorder),
          ),
          child: const Icon(
            Icons.chevron_left_rounded,
            color: EqColors.lavender,
            size: 28,
          ),
        ),
      ),
    );
  }
}

class _ScoreSummary extends StatelessWidget {
  const _ScoreSummary({required this.scores});

  final ExperienceQualityScores scores;

  @override
  Widget build(BuildContext context) {
    return Container(
      padding: const EdgeInsets.symmetric(horizontal: 16, vertical: 14),
      decoration: BoxDecoration(
        color: EqColors.surfaceElevated.withValues(alpha: 0.95),
        borderRadius: BorderRadius.circular(12),
        border: Border.all(color: EqColors.glassBorder),
      ),
      child: Column(
        crossAxisAlignment: CrossAxisAlignment.start,
        children: [
          Row(
            children: [
              ExpScoreBadge(scores: scores, size: 36),
              const SizedBox(width: 12),
              Expanded(
                child: Column(
                  crossAxisAlignment: CrossAxisAlignment.start,
                  children: [
                    Text(
                      'Aggregate ${scores.aggregatePercent}%',
                      style: GoogleFonts.playfairDisplay(
                        fontSize: 18,
                        fontWeight: FontWeight.w700,
                        color: EqColors.scoreCream,
                      ),
                    ),
                    Text(
                      'Drag along any spoke or vertex to set a dimension',
                      style: GoogleFonts.poppins(
                        fontSize: 11,
                        color: EqColors.textMuted,
                      ),
                    ),
                  ],
                ),
              ),
            ],
          ),
          const SizedBox(height: 12),
          Wrap(
            spacing: 8,
            runSpacing: 8,
            children: [
              for (final d in scores.dimensions)
                Container(
                  padding:
                      const EdgeInsets.symmetric(horizontal: 10, vertical: 6),
                  decoration: BoxDecoration(
                    color: EqColors.glassFill,
                    borderRadius: BorderRadius.circular(999),
                    border: Border.all(color: EqColors.lavenderBorder),
                  ),
                  child: Text(
                    '${d.label} ${d.percent}%',
                    style: GoogleFonts.poppins(
                      fontSize: 11,
                      fontWeight: FontWeight.w500,
                      color: EqColors.gold,
                    ),
                  ),
                ),
            ],
          ),
        ],
      ),
    );
  }
}
