// import 'dart:convert';
// import 'package:flutter/material.dart';
// import 'package:http/http.dart' as http;

// /// =======================================================
// /// HORIZONTAL PRODUCT SELECTOR (REUSABLE WIDGET)
// /// =======================================================
// class HorizontalProductSelector extends StatefulWidget {
//   final String? initialKey;
//   final ValueChanged<String> onChanged;

//   const HorizontalProductSelector({
//     super.key,
//     this.initialKey,
//     required this.onChanged,
//   });

//   @override
//   State<HorizontalProductSelector> createState() =>
//       _HorizontalProductSelectorState();
// }

// class _HorizontalProductSelectorState
//     extends State<HorizontalProductSelector> {
//   late String _selectedKey;

//   @override
//   void initState() {
//     super.initState();
//     _selectedKey = widget.initialKey ?? '';
//   }

//   /// -------- LOAD PRODUCT LIST FROM API --------
//   Future<List<Map<String, dynamic>>> _loadProducts() async {
//     final response = await http.get(
//       Uri.parse(
//         'http://localhost:4000/api/ui-data/product_selector_list?key=_list',
//       ),
//     );

//     if (response.statusCode != 200) {
//       throw Exception('Failed to load product list');
//     }

//     final json = jsonDecode(response.body);
//     return List<Map<String, dynamic>>.from(json['payload']['items']);
//   }

//   @override
//   Widget build(BuildContext context) {
//     return SizedBox(
//       height: 140,
//       child: FutureBuilder<List<Map<String, dynamic>>>(
//         future: _loadProducts(),
//         builder: (context, snapshot) {
//           if (snapshot.connectionState == ConnectionState.waiting) {
//             return const Center(child: CircularProgressIndicator());
//           }

//           if (snapshot.hasError) {
//             return const Center(
//               child: Text('Failed to load products'),
//             );
//           }

//           final items = snapshot.data ?? [];

//           if (items.isEmpty) {
//             return const Center(
//               child: Text('No products found'),
//             );
//           }

//           return ListView.separated(
//             scrollDirection: Axis.horizontal,
//             padding: const EdgeInsets.symmetric(horizontal: 16),
//             itemCount: items.length,
//             separatorBuilder: (_, __) => const SizedBox(width: 14),
//             itemBuilder: (context, index) {
//               final item = items[index];
//               final isSelected = item['key'] == _selectedKey;

//               return _ProductCard(
//                 label: item['label'],
//                 imageUrl: item['image'],
//                 isSelected: isSelected,
//                 onTap: () {
//                   setState(() {
//                     _selectedKey = item['key'];
//                   });
//                   widget.onChanged(_selectedKey);
//                 },
//               );
//             },
//           );
//         },
//       ),
//     );
//   }
// }

// /// =======================================================
// /// SINGLE PRODUCT CARD (INTERNAL WIDGET)
// /// =======================================================
// class _ProductCard extends StatelessWidget {
//   final String label;
//   final String? imageUrl;
//   final bool isSelected;
//   final VoidCallback onTap;

//   const _ProductCard({
//     required this.label,
//     this.imageUrl,
//     required this.isSelected,
//     required this.onTap,
//   });

//   @override
//   Widget build(BuildContext context) {
//     return GestureDetector(
//       onTap: onTap,
//       child: Container(
//         width: 110,
//         decoration: BoxDecoration(
//           color: Colors.white,
//           borderRadius: BorderRadius.circular(16),
//           border: Border.all(
//             color: isSelected
//                 ? const Color(0xFF1BB978)
//                 : Colors.grey.shade300,
//             width: 1.5,
//           ),
//           boxShadow: [
//             BoxShadow(
//               color: Colors.black.withOpacity(0.06),
//               blurRadius: 8,
//               offset: const Offset(0, 4),
//             ),
//           ],
//         ),
//         child: Stack(
//           children: [
//             if (isSelected)
//               Positioned(
//                 top: 8,
//                 right: 8,
//                 child: Container(
//                   padding: const EdgeInsets.all(4),
//                   decoration: const BoxDecoration(
//                     color: Color(0xFF1BB978),
//                     shape: BoxShape.circle,
//                   ),
//                   child: const Icon(
//                     Icons.check,
//                     size: 14,
//                     color: Colors.white,
//                   ),
//                 ),
//               ),
//             Padding(
//               padding:
//                   const EdgeInsets.symmetric(horizontal: 8, vertical: 12),
//               child: Column(
//                 mainAxisAlignment: MainAxisAlignment.center,
//                 children: [
//                   SizedBox(
//                     height: 48,
//                     child: imageUrl != null
//                         ? Image.network(
//                             imageUrl!,
//                             fit: BoxFit.contain,
//                             errorBuilder: (_, __, ___) =>
//                                 const Icon(Icons.image_not_supported),
//                           )
//                         : const Icon(Icons.image_outlined),
//                   ),
//                   const SizedBox(height: 10),
//                   Text(
//                     label,
//                     textAlign: TextAlign.center,
//                     maxLines: 2,
//                     overflow: TextOverflow.ellipsis,
//                     style: TextStyle(
//                       fontSize: 13,
//                       fontWeight: FontWeight.w600,
//                       color: isSelected
//                           ? const Color(0xFF1BB978)
//                           : Colors.black,
//                     ),
//                   ),
//                 ],
//               ),
//             ),
//           ],
//         ),
//       ),
//     );
//   }
// }
