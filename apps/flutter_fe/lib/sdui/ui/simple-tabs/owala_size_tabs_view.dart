import 'package:flutter/material.dart';
import 'package:stac/stac.dart';
import 'dart:convert';
import 'package:http/http.dart' as http;

class OwalaSizeTabsView extends StatefulWidget {
  final String model;
  final List<String> sizes;

  const OwalaSizeTabsView({
    super.key,
    required this.model,
    required this.sizes,
  });

  @override
  State<OwalaSizeTabsView> createState() => _OwalaSizeTabsViewState();
}

class _OwalaSizeTabsViewState extends State<OwalaSizeTabsView> {
  late String selectedSize;

  // ---------------- TEMPLATE CACHE ----------------
  static Map<String, dynamic>? _cachedTemplate;
  static Future<Map<String, dynamic>>? _templateFuture;

  @override
  void initState() {
    super.initState();
    selectedSize = widget.sizes.first;
  }

  String get productKey {
    final normalizedModel = widget.model.replaceAll(' ', '_');
    return '${normalizedModel}_$selectedSize';
  }

  /// Load and cache owala_product_list.json
  Future<Map<String, dynamic>> loadProductListTemplate() {
    if (_cachedTemplate != null) {
      return Future.value(_cachedTemplate);
    }

    if (_templateFuture != null) {
      return _templateFuture!;
    }

    _templateFuture = http
        .get(
      Uri.parse(
        'http://localhost:4000/api/templates/by-name/owala_product_list',
      ),
    )
        .then((response) {
      if (response.statusCode != 200) {
        throw Exception('Failed to load owala_product_list.json');
      }

      final decoded = jsonDecode(response.body) as Map<String, dynamic>;
      _cachedTemplate = decoded;
      return decoded;
    });

    return _templateFuture!;
  }

  @override
  Widget build(BuildContext context) {
    return Column(
      crossAxisAlignment: CrossAxisAlignment.start,
      children: [
        // ---------- SIZE TABS (NO SHIFT, ALWAYS LEFT) ----------
        LayoutBuilder(
          builder: (context, constraints) {
            return SingleChildScrollView(
              scrollDirection: Axis.horizontal,
              physics: const BouncingScrollPhysics(),
              child: ConstrainedBox(
                constraints: BoxConstraints(
                  minWidth: constraints.maxWidth,
                ),
                child: IntrinsicWidth(
                  child: Row(
                    crossAxisAlignment: CrossAxisAlignment.start,
                    children: widget.sizes.map((size) {
                      final isActive = size == selectedSize;

                      return Padding(
                        padding: const EdgeInsets.only(right: 8),
                        child: ElevatedButton(
                          onPressed: () {
                            setState(() => selectedSize = size);
                          },
                          style: ElevatedButton.styleFrom(
                            backgroundColor: isActive
                                ? const Color.fromARGB(255, 224, 236, 255)
                                : const Color.fromARGB(242, 242, 242, 242),
                            foregroundColor: isActive
                                ? const Color.fromARGB(255, 16, 121, 232)
                                : const Color.fromARGB(255, 36, 36, 36),
                            minimumSize: const Size(80, 35),
                            elevation: 0,
                            shadowColor: Colors.transparent,
                            padding: const EdgeInsets.symmetric(
                              horizontal: 12,
                              vertical: 6,
                            ),
                          ),
                          child: Text(
                            size,
                            style: const TextStyle(
                              fontWeight: FontWeight.w700,
                            ),
                          ),
                        ),
                      );
                    }).toList(),
                  ),
                ),
              ),
            );
          },
        ),

        const SizedBox(height: 12),

        // ---------- PRODUCT LIST ----------
        Expanded(
          child: FutureBuilder<Map<String, dynamic>>(
            future: loadProductListTemplate(),
            builder: (context, snapshot) {
              if (!snapshot.hasData) {
                return const SizedBox.shrink();
              }

              return Stac.fromJson(
                <String, dynamic>{
                  "type": "dynamicView",
                  "request": {
                    "url":
                        "http://localhost:4000/api/ui-data/product_by_model_and_size",
                    "method": "get",
                    "queryParameters": {
                      "key": productKey,
                    }
                  },
                  "targetPath": "payload.items",
                  "loaderWidget": {
                    "type": "container",
                    "constraints": {
                      "minHeight": 200,
                    },
                  },
                  "template": snapshot.data!,
                },
                context,
              )!;
            },
          ),
        ),
      ],
    );
  }
}
