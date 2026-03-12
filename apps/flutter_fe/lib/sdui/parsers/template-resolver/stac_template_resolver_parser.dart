import 'package:flutter/material.dart';
import 'package:stac/stac.dart';
import 'package:stac_core/stac_core.dart';

import '../../widgets/template-resolver/stac_template_resolver.dart';
import '../../ui/image-gallery/image_gallery_view.dart';
import '../../ui/simple-tabs/owala_size_tabs_view.dart';
import '../../ui/horizontal-product-selector/horizontal_product_selector_view.dart';

class StacTemplateResolverParser extends StacParser<StacTemplateResolver> {
  const StacTemplateResolverParser();

  @override
  String get type => 'templateResolver';

  @override
  StacTemplateResolver getModel(Map<String, dynamic> json) {
    debugPrint('🧩 [TemplateResolver] RAW JSON => $json');
    return StacTemplateResolver.fromJson(json);
  }

  @override
  Widget parse(
    BuildContext context,
    StacTemplateResolver model,
  ) {
    debugPrint('================ TEMPLATE RESOLVER START ================');
    debugPrint('🔹 nextTemplateToOpen  : ${model.nextTemplateToOpen}');
    debugPrint('🔹 model         : ${model.model}');
    debugPrint('🔹 sizes         : ${model.sizes}');
    debugPrint('🔹 apiUrl        : ${model.apiUrl}');
    debugPrint('🔹 registryKey  : ${model.registryKey}');
    debugPrint('🔹 listKey      : ${model.listKey}');
    debugPrint('🔹 defaultKey   : ${model.defaultKey}');
    debugPrint('=========================================================');

    switch (model.nextTemplateToOpen) {
      case 'imageGallery':
        return ImageGalleryView(
          apiUrl: model.apiUrl ?? '',
        );

      case 'owalaSizeTabs':
        final parsedSizes = (model.sizes ?? '')
            .split(',')
            .map((e) => e.trim())
            .toList();
        return OwalaSizeTabsView(
          model: model.model ?? '',
          sizes: parsedSizes,
        );

      case 'horizontalProductSelector':
        final registryKey =
            model.registryKey ?? 'selected_product_key';

        final persistedKey =
            StacRegistry.instance.getValue(registryKey);

        return HorizontalProductSelectorView(
          listKey: model.listKey ?? '_list',
          initialKey:
              (persistedKey as String?) ?? model.defaultKey,
          onChanged: (selectedKey) {
            debugPrint('📝 Product changed => $selectedKey');
            StacRegistry.instance.setValue(
              registryKey,
              selectedKey,
            );
          },
        );

      default:
        return Stac.fromNetwork(
          context: context,
          request: StacNetworkRequest(
            url:
                'http://localhost:4000/api/templates/by-name/${model.nextTemplateToOpen}',
            method: Method.get,
          ),
        );
    }
  }
}
