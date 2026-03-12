import 'package:flutter/material.dart';
import 'package:stac/stac.dart';
import 'package:stac_core/stac_core.dart';

class ProductGalleryScreen extends StatelessWidget {
  const ProductGalleryScreen({super.key});

  @override
  Widget build(BuildContext context) {
    return Scaffold(
      appBar: AppBar(
        backgroundColor: const Color(0xFF0B83E5),
        leading: IconButton(
          icon: const Icon(Icons.arrow_back, color: Colors.white),
          onPressed: () => Navigator.pop(context),
        ),
        title: const Text(
          'Product Gallery',
          style: TextStyle(
            color: Colors.white,
            fontWeight: FontWeight.w600,
          ),
        ),
      ),

      // ✅ ONLY TEMPLATE BY NAME
      body: SafeArea(
        child: Stac.fromNetwork(
          context: context,
          request: const StacNetworkRequest(
            url:
                'http://localhost:4000/api/templates/by-name/product_selector_wrapper',
            method: Method.get,
          ),
        ),
      ),
    );
  }
}
