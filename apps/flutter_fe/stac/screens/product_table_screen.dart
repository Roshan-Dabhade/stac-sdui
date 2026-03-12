import 'package:stac_core/stac_core.dart';
import '../widgets/product_table.dart';

@StacScreen(screenName: 'product_table_screen')
StacWidget productTableScreen() {
  return StacScaffold(
    appBar: StacAppBar(
      title: StacText(data: 'Owala Inventory'),
    ),
    body: ProductTable(),
  );
}
