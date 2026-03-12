import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:stac/stac.dart';

class ProductDetailSlot extends StatefulWidget {
  final String selectedKey;

  const ProductDetailSlot({Key? key, required this.selectedKey}) : super(key: key);

  @override
  _ProductDetailSlotState createState() => _ProductDetailSlotState();
}

class _ProductDetailSlotState extends State<ProductDetailSlot> {
  late Future<Map<String, dynamic>> _detailTemplateFuture;

  @override
  void initState() {
    super.initState();
    _loadDetailTemplate();
  }

  @override
  void didUpdateWidget(ProductDetailSlot oldWidget) {
    super.didUpdateWidget(oldWidget);
    if (oldWidget.selectedKey != widget.selectedKey) {
      _loadDetailTemplate();
    }
  }

  void _loadDetailTemplate() {
    _detailTemplateFuture = fetchDetailTemplate(widget.selectedKey);
    setState(() {});
  }

  Future<Map<String, dynamic>> fetchDetailTemplate(String key) async {
    final response = await http.get(
      Uri.parse('http://localhost:4000/api/templates/by-name/product_selector_detail_template?key=$key'),
    );

    if (response.statusCode != 200) {
      throw Exception('Failed to load detail template');
    }

    final jsonData = jsonDecode(response.body);
    return jsonData['template'] as Map<String, dynamic>;
  }

  @override
  Widget build(BuildContext context) {
    return FutureBuilder<Map<String, dynamic>>(
      future: _detailTemplateFuture,
      builder: (context, snapshot) {
        if (snapshot.connectionState == ConnectionState.waiting) {
          return const Center(child: CircularProgressIndicator());
        }
        if (snapshot.hasError) {
          return Center(child: Text('Failed to load details: ${snapshot.error}'));
        }
        final detailTemplate = snapshot.data!;
        return Stac.fromJson(detailTemplate, context)!;
      },
    );
  }
}
