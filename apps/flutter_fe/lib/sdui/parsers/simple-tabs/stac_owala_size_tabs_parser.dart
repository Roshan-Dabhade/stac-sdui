import 'package:flutter/material.dart';
import 'package:stac/stac.dart';

import '../../widgets/simple-tabs/stac_owala_size_tabs.dart';
import '../../ui/simple-tabs/owala_size_tabs_view.dart';

class StacOwalaSizeTabsParser
    extends StacParser<StacOwalaSizeTabs> {
  const StacOwalaSizeTabsParser();

  @override
  String get type => 'owalaSizeTabs';

  @override
  StacOwalaSizeTabs getModel(Map<String, dynamic> json) =>
      StacOwalaSizeTabs.fromJson(json);

  @override
  Widget parse(BuildContext context, StacOwalaSizeTabs model) {
    final sizes =
        model.sizes.split(',').map((e) => e.trim()).toList();

    return OwalaSizeTabsView(
      model: model.model,
      sizes: sizes,
    );
  }
}
