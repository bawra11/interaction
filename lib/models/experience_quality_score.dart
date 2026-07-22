import 'package:flutter/foundation.dart';

/// One axis on the Experience Quality radar (0 at center → 1 at vertex).
@immutable
class ExperienceDimension {
  const ExperienceDimension({
    required this.id,
    required this.label,
    required this.score,
  }) : assert(score >= 0 && score <= 1);

  final String id;
  final String label;

  /// Normalized score along the center→vertex spoke, in `[0, 1]`.
  final double score;

  int get percent => (score * 100).round().clamp(0, 100);

  ExperienceDimension copyWith({
    String? id,
    String? label,
    double? score,
  }) {
    return ExperienceDimension(
      id: id ?? this.id,
      label: label ?? this.label,
      score: (score ?? this.score).clamp(0.0, 1.0),
    );
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is ExperienceDimension &&
        other.id == id &&
        other.label == label &&
        other.score == score;
  }

  @override
  int get hashCode => Object.hash(id, label, score);
}

/// Multi-axis Experience Quality scores + aggregate.
@immutable
class ExperienceQualityScores {
  const ExperienceQualityScores(this.dimensions)
      : assert(dimensions.length >= 3);

  /// Default pentagon matching Exp Score/PopUP/5 sample values.
  factory ExperienceQualityScores.defaults() {
    return ExperienceQualityScores(const [
      ExperienceDimension(id: 'service', label: 'Service', score: 0.62),
      ExperienceDimension(id: 'food', label: 'Food', score: 0.70),
      ExperienceDimension(id: 'creativity', label: 'Creativity', score: 0.68),
      ExperienceDimension(id: 'ambience', label: 'Ambience', score: 0.64),
      ExperienceDimension(id: 'value', label: 'Value', score: 0.96),
    ]);
  }

  final List<ExperienceDimension> dimensions;

  int get axisCount => dimensions.length;

  /// Mean of axis scores, as percent 0–100.
  int get aggregatePercent {
    if (dimensions.isEmpty) return 0;
    final sum = dimensions.fold<double>(0, (a, d) => a + d.score);
    return ((sum / dimensions.length) * 100).round().clamp(0, 100);
  }

  Map<String, double> get asMap => {
        for (final d in dimensions) d.id: d.score,
      };

  List<double> get scores => [for (final d in dimensions) d.score];

  ExperienceQualityScores updateScore(int index, double score) {
    assert(index >= 0 && index < dimensions.length);
    final next = [...dimensions];
    next[index] = next[index].copyWith(score: score);
    return ExperienceQualityScores(next);
  }

  ExperienceQualityScores updateById(String id, double score) {
    final i = dimensions.indexWhere((d) => d.id == id);
    if (i < 0) return this;
    return updateScore(i, score);
  }

  @override
  bool operator ==(Object other) {
    if (identical(this, other)) return true;
    return other is ExperienceQualityScores &&
        listEquals(other.dimensions, dimensions);
  }

  @override
  int get hashCode => Object.hashAll(dimensions);
}
