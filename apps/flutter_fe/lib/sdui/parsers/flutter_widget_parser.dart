// import 'package:flutter/material.dart';
// import 'package:stac/stac.dart';

// import '../ui/horizontal-product-selector/horizontal_product_selector.dart';
// import '../widgets/product_detail_slot.dart';
// import '../widgets/stac_product_selector_container_widgets.dart'; // Import container widget

// class FlutterWidgetParser extends StacParser<dynamic> {
//   const FlutterWidgetParser(); // ✅ const constructor

//   @override
//   bool canParse(Map<String, dynamic> json) {
//     return json['type'] == 'flutterWidget';
//   }

//   @override
//   Widget parse(BuildContext context, dynamic model) {
//     final Map<String, dynamic> json = model as Map<String, dynamic>;
//     final widgetName = json['widget'] as String? ?? '';
//     final props = json['props'] as Map<String, dynamic>? ?? {};

//     switch (widgetName) {
//       case 'HorizontalProductSelector':
//         return HorizontalProductSelector(
//           initialKey: props['initialKey'] as String?,
//           onChanged: (key) {},
//         );
//       case 'ProductDetailSlot':
//         final selectedKey = props['selectedKey'] as String? ?? '';
//         return ProductDetailSlot(
//             selectedKey: selectedKey); // ✅ pass required arg
//       default:
//         return const SizedBox.shrink();
//     }
//   }

//   @override
//   String get type => 'flutterWidget';

//   @override
//   dynamic getModel(Map<String, dynamic> json) => json;
// }
