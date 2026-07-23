import 'package:flutter/foundation.dart';
import 'package:flutter/material.dart';
import 'package:flutter/services.dart';
import 'package:google_fonts/google_fonts.dart';

import 'data/spaces_store.dart';
import 'screens/home_screen.dart';
import 'theme/eq_theme.dart';

void main() {
  WidgetsFlutterBinding.ensureInitialized();
  // Use bundled fonts under google_fonts/ — no runtime HTTP to fonts.gstatic.com.
  GoogleFonts.config.allowRuntimeFetching = false;
  LicenseRegistry.addLicense(() async* {
    for (final path in [
      'google_fonts/OFL-Poppins.txt',
      'google_fonts/OFL-PlayfairDisplay.txt',
      'google_fonts/OFL-RobotoMono.txt',
    ]) {
      final license = await rootBundle.loadString(path);
      yield LicenseEntryWithLineBreaks(['google_fonts'], license);
    }
  });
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
