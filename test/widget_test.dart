import 'package:flutter_test/flutter_test.dart';
import 'package:photo_viewer_360/main.dart';

void main() {
  TestWidgetsFlutterBinding.ensureInitialized();

  testWidgets('App boots on Experience Quality curation grid', (tester) async {
    await tester.pumpWidget(const PhotoViewer360App());
    await tester.pump();

    expect(find.textContaining('Experience'), findsWidgets);
    expect(find.textContaining('CURATION'), findsOneWidget);
    expect(find.textContaining('Create experience'), findsOneWidget);
    expect(find.textContaining('Dining Room'), findsOneWidget);
    expect(find.textContaining('ENTER'), findsWidgets);
  });
}
