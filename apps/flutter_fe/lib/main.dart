import 'package:flutter/material.dart';
import 'package:stac/stac.dart';

import 'sdui/screen/sdui_table_screen.dart';
import 'sdui/screen/product_gallery_screen.dart';

import 'sdui/parsers/simple-tabs/stac_owala_size_tabs_parser.dart';
import 'sdui/parsers/image-gallery/stac_image_gallery_parser.dart';
import 'sdui/parsers/template-resolver/stac_template_resolver_parser.dart';
import 'sdui/parsers/color-list-parser/color_list_parser.dart';
import 'sdui/parsers/icon/custom_icon_parser.dart';

void main() async {
  WidgetsFlutterBinding.ensureInitialized();

  // 🔹 Initialize STAC
  await Stac.initialize(
    parsers: [
      StacTemplateResolverParser(),
      StacOwalaSizeTabsParser(),
      StacImageGalleryParser(),
      ColorListParser(),
      CustomIconParser(),
    ],
  );

  // 🔹 SET DEFAULT REGISTRY VALUES (GLOBAL)
  StacRegistry.instance.setValue('auth_token', 'demo-token-123');
  StacRegistry.instance.setValue('user_id', 'user_001');
  StacRegistry.instance.setValue('environment', 'dev');

  runApp(const MyApp());
}

class MyApp extends StatelessWidget {
  const MyApp({super.key});

  @override
  Widget build(BuildContext context) {
    return MaterialApp(
      debugShowCheckedModeBanner: false,
      initialRoute: '/',
      routes: {
        '/': (context) => const SduiTableScreen(),
        '/gallery': (context) => const ProductGalleryScreen(),
      },
    );
  }
}
