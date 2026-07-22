import 'package:flutter/material.dart';
import 'package:flutter/services.dart';

import 'data/spaces_store.dart';
import 'screens/home_screen.dart';
import 'theme/eq_theme.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  SystemChrome.setSystemUIOverlayStyle(
    const SystemUiOverlayStyle(
      statusBarColor: Colors.transparent,
      statusBarIconBrightness: Brightness.light,
      systemNavigationBarColor: Color(0xFF131315),
    ),
  );
  runApp(const PhotoViewer360App());
}

class PhotoViewer360App extends StatefulWidget {
  const PhotoViewer360App({super.key});

  @override
  State<PhotoViewer360App> createState() => _PhotoViewer360AppState();
}

class _PhotoViewer360AppState extends State<PhotoViewer360App> {
  final SpacesStore _spaces = SpacesStore();

  @override
  void initState() {
    super.initState();
    _spaces.load();
  }

  @override
  void dispose() {
    _spaces.dispose();
    super.dispose();
  }

  @override
  Widget build(BuildContext context) {
    return SpacesScope(
      store: _spaces,
      child: MaterialApp(
        title: '360° Table Reserve',
        debugShowCheckedModeBanner: false,
        theme: buildExperienceQualityTheme(),
        home: const HomeScreen(),
      ),
    );
  }
}
