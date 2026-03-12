import 'package:flutter/material.dart';
import 'package:stac/stac.dart';

import '../../widgets/horizontal-product-selector/stac_horizontal_product_selector.dart';
import '../../ui/horizontal-product-selector/horizontal_product_selector_view.dart';

class StacHorizontalProductSelectorParser
    extends StacParser<StacHorizontalProductSelector> {
  const StacHorizontalProductSelectorParser();

  @override
  String get type => 'horizontalProductSelector';

  @override
  StacHorizontalProductSelector getModel(
    Map<String, dynamic> json,
  ) =>
      StacHorizontalProductSelector.fromJson(json);

  @override
  Widget parse(
    BuildContext context,
    StacHorizontalProductSelector model,
  ) {
    const registryKey = 'selected_product_key';

    final persistedKey = StacRegistry.instance.getValue(registryKey) as String?;
    return HorizontalProductSelectorView(
      listKey: model.listKey ?? '_list',
      initialKey: persistedKey ?? model.defaultKey,
      onChanged: (selectedKey) {
        StacRegistry.instance.setValue(
          'selected_product_key',
          selectedKey,
        );
      },
    );
  }
}
