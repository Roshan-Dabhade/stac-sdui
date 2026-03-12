// import 'package:flutter/material.dart';
// import 'package:stac/stac.dart';
// import 'dart:convert';
// import 'package:http/http.dart' as http;

// import 'horizontal_product_selector.dart';
// import '../../widgets/stac_product_detail_view.dart';
// class ProductSelectorView extends StatefulWidget {
//   const ProductSelectorView({super.key});

//   @override
//   State<ProductSelectorView> createState() => _ProductSelectorViewState();
// }

// class _ProductSelectorViewState extends State<ProductSelectorView> {
//   String selectedKey = 'blackberry';
//   late Map<String, dynamic> detailTemplate;

//   bool isLoadingTemplate = true;

//   @override
//   void initState() {
//     super.initState();
//     _loadDetailTemplate();
//   }

//   /// Load the detail template only once
//   Future<void> _loadDetailTemplate() async {
//     final response = await http.get(
//       Uri.parse(
//         'http://localhost:4000/api/templates/by-name/product_selector_detail_template',
//       ),
//     );

//     if (response.statusCode != 200) {
//       throw Exception('Failed to load detail template');
//     }

//     setState(() {
//       detailTemplate = jsonDecode(response.body);
//       isLoadingTemplate = false;
//     });
//   }

//   @override
//   Widget build(BuildContext context) {
//     if (isLoadingTemplate) {
//       return const Center(child: CircularProgressIndicator());
//     }

//     return Column(
//       children: [
//         const SizedBox(height: 16),

//         /// Horizontal selector
//         HorizontalProductSelector(
//           initialKey: selectedKey,
//           onChanged: (key) {
//             if (key == selectedKey) return;
//             setState(() {
//               selectedKey = key;
//             });
//           },
//         ),

//         const SizedBox(height: 20),

//         /// Expanded detail view with dynamic data
//         Expanded(
//           child: ProductDetailView(
//             template: detailTemplate,
//             selectedKey: selectedKey,
//           ),
//         ),
//       ],
//     );
//   }
// }
