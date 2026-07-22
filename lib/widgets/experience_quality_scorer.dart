import 'dart:math' as math;

import 'package:flutter/material.dart';
import 'package:google_fonts/google_fonts.dart';

import '../models/experience_quality_score.dart';
import '../theme/eq_colors.dart';

/// Interactive Experience Quality radar: drag along spokes / vertices to score.
class ExperienceQualityScorer extends StatefulWidget {
  const ExperienceQualityScorer({
    super.key,
    required this.scores,
    required this.onChanged,
    this.size = 280,
    this.showLabels = true,
    this.showAggregate = true,
  });

  final ExperienceQualityScores scores;
  final ValueChanged<ExperienceQualityScores> onChanged;
  final double size;
  final bool showLabels;
  final bool showAggregate;

  @override
  State<ExperienceQualityScorer> createState() =>
      _ExperienceQualityScorerState();
}

class _ExperienceQualityScorerState extends State<ExperienceQualityScorer> {
  int? _activeAxis;
  static const _hitSlop = 28.0;

  @override
  Widget build(BuildContext context) {
    final chartSize = widget.size;
    final labelPad = widget.showLabels ? 52.0 : 12.0;
    final total = chartSize + labelPad * 2;

    return SizedBox(
      width: total,
      height: total,
      child: Stack(
        alignment: Alignment.center,
        children: [
          if (widget.showLabels) _AxisLabels(scores: widget.scores, chartSize: chartSize),
          CustomPaint(
            size: Size(total, total),
            painter: _RadarPainter(
              scores: widget.scores,
              chartSize: chartSize,
              activeAxis: _activeAxis,
            ),
          ),
          // Visual only — must not steal hits from handles behind / under it.
          if (widget.showAggregate)
            IgnorePointer(
              ignoring: true,
              child: Text(
                '${widget.scores.aggregatePercent}%',
                style: GoogleFonts.playfairDisplay(
                  fontSize: chartSize * 0.16,
                  fontWeight: FontWeight.w900,
                  color: EqColors.scoreCream,
                  shadows: const [
                    Shadow(
                      color: Color(0x66000000),
                      blurRadius: 4.5,
                      offset: Offset(0, 1),
                    ),
                  ],
                ),
              ),
            ),
          // Topmost hit target so aggregate % never blocks spoke/handle drags.
          Positioned.fill(
            child: GestureDetector(
              behavior: HitTestBehavior.translucent,
              onPanStart: (d) =>
                  _onDrag(d.localPosition, chartSize, labelPad, start: true),
              onPanUpdate: (d) => _onDrag(d.localPosition, chartSize, labelPad),
              onPanEnd: (_) => setState(() => _activeAxis = null),
              onPanCancel: () => setState(() => _activeAxis = null),
              onTapDown: (d) =>
                  _onDrag(d.localPosition, chartSize, labelPad, start: true),
            ),
          ),
        ],
      ),
    );
  }

  void _onDrag(
    Offset local,
    double chartSize,
    double labelPad, {
    bool start = false,
  }) {
    final center = Offset(labelPad + chartSize / 2, labelPad + chartSize / 2);
    final radius = chartSize / 2 * 0.92;
    final n = widget.scores.axisCount;
    final delta = local - center;

    // Ignore presses well outside the radar (labels stay non-interactive).
    if (delta.distance > radius + _hitSlop) {
      if (start) return;
      if (_activeAxis == null) return;
    }

    int axis;
    if (start || _activeAxis == null) {
      axis = _nearestAxis(delta, n);
      final proj = _projectOntoAxis(delta, axis, n);
      final distToSpoke = (delta - proj).distance;
      // Prefer spokes/vertices; still allow grab near the polygon edge.
      if (distToSpoke > _hitSlop && delta.distance > 12) {
        // Fall back: if close to a score handle, accept that axis.
        var nearHandle = false;
        for (var i = 0; i < n; i++) {
          final handle = _axisUnit(i, n) *
              (radius * widget.scores.dimensions[i].score);
          if ((delta - handle).distance <= _hitSlop) {
            axis = i;
            nearHandle = true;
            break;
          }
        }
        if (!nearHandle && distToSpoke > _hitSlop * 1.4) return;
      }
      _activeAxis = axis;
      setState(() {});
    } else {
      axis = _activeAxis!;
    }

    final unit = _axisUnit(axis, n);
    final along = delta.dx * unit.dx + delta.dy * unit.dy;
    final score = (along / radius).clamp(0.0, 1.0);
    widget.onChanged(widget.scores.updateScore(axis, score));
  }

  static int _nearestAxis(Offset delta, int n) {
    var best = 0;
    var bestDot = -double.infinity;
    final len = delta.distance;
    final dir = len < 1e-6 ? const Offset(0, -1) : delta / len;
    for (var i = 0; i < n; i++) {
      final u = _axisUnit(i, n);
      final dot = dir.dx * u.dx + dir.dy * u.dy;
      if (dot > bestDot) {
        bestDot = dot;
        best = i;
      }
    }
    return best;
  }

  static Offset _axisUnit(int i, int n) {
    final a = -math.pi / 2 + (2 * math.pi * i / n);
    return Offset(math.cos(a), math.sin(a));
  }

  static Offset _projectOntoAxis(Offset delta, int i, int n) {
    final u = _axisUnit(i, n);
    final t = math.max(0.0, delta.dx * u.dx + delta.dy * u.dy);
    return u * t;
  }
}

class _AxisLabels extends StatelessWidget {
  const _AxisLabels({required this.scores, required this.chartSize});

  final ExperienceQualityScores scores;
  final double chartSize;

  @override
  Widget build(BuildContext context) {
    final n = scores.axisCount;
    final radius = chartSize / 2 * 0.92;
    final labelR = radius + 36;

    return LayoutBuilder(
      builder: (context, constraints) {
        final cx = constraints.maxWidth / 2;
        final cy = constraints.maxHeight / 2;
        return Stack(
          children: [
            for (var i = 0; i < n; i++)
              _labelAt(i, n, cx, cy, labelR, scores.dimensions[i]),
          ],
        );
      },
    );
  }

  Widget _labelAt(
    int i,
    int n,
    double cx,
    double cy,
    double labelR,
    ExperienceDimension dim,
  ) {
    final a = -math.pi / 2 + (2 * math.pi * i / n);
    final x = cx + math.cos(a) * labelR;
    final y = cy + math.sin(a) * labelR;
    final isTop = math.sin(a) < -0.35;
    final isBottom = math.sin(a) > 0.35;
    final percentAbove = isTop || (!isBottom && math.cos(a) > 0);

    final percentStyle = GoogleFonts.poppins(
      fontSize: 11,
      fontWeight: FontWeight.w700,
      color: EqColors.gold,
      height: 1.1,
    );
    final labelStyle = GoogleFonts.poppins(
      fontSize: 10,
      fontWeight: FontWeight.w500,
      color: EqColors.gold,
      height: 1.1,
    );

    final column = Column(
      mainAxisSize: MainAxisSize.min,
      children: percentAbove
          ? [
              Text('${dim.percent}%', style: percentStyle),
              Text(dim.label, style: labelStyle),
            ]
          : [
              Text(dim.label, style: labelStyle),
              Text('${dim.percent}%', style: percentStyle),
            ],
    );

    return Positioned(
      left: x - 40,
      top: y - 18,
      width: 80,
      child: IgnorePointer(
        child: Align(
          alignment: Alignment.center,
          child: column,
        ),
      ),
    );
  }
}

class _RadarPainter extends CustomPainter {
  _RadarPainter({
    required this.scores,
    required this.chartSize,
    this.activeAxis,
  });

  final ExperienceQualityScores scores;
  final double chartSize;
  final int? activeAxis;

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = chartSize / 2 * 0.92;
    final n = scores.axisCount;
    final bands = EqColors.experienceCoreBands;

    // Soft glow behind the score mask.
    final glowPath = _scorePath(center, radius, n, scores.scores);
    canvas.drawPath(
      glowPath.shift(const Offset(2, 3)),
      Paint()
        ..color = EqColors.coreLime.withValues(alpha: 0.35)
        ..maskFilter = const MaskFilter.blur(BlurStyle.normal, 10),
    );

    // Experience Core: concentric bands clipped to score mask.
    canvas.save();
    canvas.clipPath(glowPath);
    for (var b = bands.length - 1; b >= 0; b--) {
      final t = (b + 1) / bands.length;
      final path = _regularPolygon(center, radius * t, n);
      canvas.drawPath(
        path,
        Paint()..color = bands[b].withValues(alpha: 0.92),
      );
    }
    canvas.restore();

    // Mask outline.
    canvas.drawPath(
      glowPath,
      Paint()
        ..style = PaintingStyle.stroke
        ..strokeWidth = 1.5
        ..color = EqColors.coreLime.withValues(alpha: 0.85),
    );

    // Grid rings + spokes.
    final gridPaint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 0.8
      ..color = EqColors.radarGrid.withValues(alpha: 0.55);

    for (var r = 1; r <= bands.length; r++) {
      canvas.drawPath(
        _regularPolygon(center, radius * r / bands.length, n),
        gridPaint,
      );
    }

    final spokePaint = Paint()
      ..style = PaintingStyle.stroke
      ..strokeWidth = 1
      ..color = EqColors.surfaceElevated.withValues(alpha: 0.9);

    for (var i = 0; i < n; i++) {
      final u = _unit(i, n);
      canvas.drawLine(center, center + u * radius, spokePaint);
    }

    // Draggable handles on each axis.
    for (var i = 0; i < n; i++) {
      final u = _unit(i, n);
      final p = center + u * (radius * scores.dimensions[i].score);
      final active = activeAxis == i;
      canvas.drawCircle(
        p,
        active ? 7 : 5,
        Paint()..color = EqColors.gold.withValues(alpha: active ? 1 : 0.9),
      );
      canvas.drawCircle(
        p,
        active ? 7 : 5,
        Paint()
          ..style = PaintingStyle.stroke
          ..strokeWidth = 1.5
          ..color = EqColors.textPrimary.withValues(alpha: 0.85),
      );
    }
  }

  static Offset _unit(int i, int n) {
    final a = -math.pi / 2 + (2 * math.pi * i / n);
    return Offset(math.cos(a), math.sin(a));
  }

  static Path _regularPolygon(Offset center, double r, int n) {
    final path = Path();
    for (var i = 0; i < n; i++) {
      final p = center + _unit(i, n) * r;
      if (i == 0) {
        path.moveTo(p.dx, p.dy);
      } else {
        path.lineTo(p.dx, p.dy);
      }
    }
    path.close();
    return path;
  }

  static Path _scorePath(
    Offset center,
    double radius,
    int n,
    List<double> scores,
  ) {
    final path = Path();
    for (var i = 0; i < n; i++) {
      final p = center + _unit(i, n) * (radius * scores[i].clamp(0.0, 1.0));
      if (i == 0) {
        path.moveTo(p.dx, p.dy);
      } else {
        path.lineTo(p.dx, p.dy);
      }
    }
    path.close();
    return path;
  }

  @override
  bool shouldRepaint(covariant _RadarPainter old) {
    return old.scores != scores ||
        old.chartSize != chartSize ||
        old.activeAxis != activeAxis;
  }
}

/// Compact non-interactive Exp Score badge (Experience Core silhouette).
class ExpScoreBadge extends StatelessWidget {
  const ExpScoreBadge({
    super.key,
    required this.scores,
    this.size = 48,
    this.onTap,
  });

  final ExperienceQualityScores scores;
  final double size;
  final VoidCallback? onTap;

  @override
  Widget build(BuildContext context) {
    final child = CustomPaint(
      size: Size(size, size),
      painter: _BadgePainter(scores: scores),
    );
    if (onTap == null) return child;
    return GestureDetector(
      onTap: onTap,
      behavior: HitTestBehavior.opaque,
      child: child,
    );
  }
}

class _BadgePainter extends CustomPainter {
  _BadgePainter({required this.scores});

  final ExperienceQualityScores scores;

  @override
  void paint(Canvas canvas, Size size) {
    final center = Offset(size.width / 2, size.height / 2);
    final radius = size.shortestSide / 2 * 0.92;
    final n = scores.axisCount;
    final bands = EqColors.experienceCoreBands;
    final mask = _RadarPainter._scorePath(center, radius, n, scores.scores);

    canvas.save();
    canvas.clipPath(mask);
    for (var b = bands.length - 1; b >= 0; b--) {
      final t = (b + 1) / bands.length;
      canvas.drawPath(
        _RadarPainter._regularPolygon(center, radius * t, n),
        Paint()..color = bands[b],
      );
    }
    canvas.restore();
  }

  @override
  bool shouldRepaint(covariant _BadgePainter old) => old.scores != scores;
}
