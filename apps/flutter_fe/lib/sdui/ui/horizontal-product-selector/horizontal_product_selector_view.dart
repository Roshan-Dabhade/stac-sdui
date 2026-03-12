import 'dart:convert';
import 'package:flutter/material.dart';
import 'package:http/http.dart' as http;
import 'package:stac/stac.dart';

class HorizontalProductSelectorView extends StatefulWidget {
  final String listKey;
  final String? initialKey;
  final ValueChanged<String> onChanged;

  const HorizontalProductSelectorView({
    super.key,
    required this.listKey,
    this.initialKey,
    required this.onChanged,
  });

  @override
  State<HorizontalProductSelectorView> createState() =>
      _HorizontalProductSelectorViewState();
}

class _HorizontalProductSelectorViewState
    extends State<HorizontalProductSelectorView> {
  late String _selectedKey;
  bool _defaultApplied = false;

  late Future<Map<String, dynamic>> _detailTemplateFuture;

  // Cache products
  List<Map<String, dynamic>>? _cachedProducts;

  bool get _initialKeyIsPlaceholder {
    final key = widget.initialKey;
    return key != null && key.contains('{{') && key.contains('}}');
  }

  @override
  void initState() {
    super.initState();

    _selectedKey = widget.initialKey ?? '';
    _detailTemplateFuture = _loadDetailTemplate();

    debugPrint(
      '[INIT] initialKey=${widget.initialKey}, '
      'isPlaceholder=$_initialKeyIsPlaceholder',
    );
  }

  // ---------------- LOAD PRODUCTS ----------------
  Future<List<Map<String, dynamic>>> _loadProducts() async {
    if (_cachedProducts != null) {
      return _cachedProducts!;
    }

    debugPrint('[API] Loading product list...');
    final response = await http.get(
      Uri.parse('http://localhost:4000/api/ui-data/product_selector_list'),
    );

    final json = jsonDecode(response.body);
    final items = List<Map<String, dynamic>>.from(json['payload']['items']);

    _cachedProducts = items;

    debugPrint('[API] Product list loaded: ${items.length} items');
    return items;
  }

  // ---------------- LOAD DETAIL TEMPLATE ----------------
  Future<Map<String, dynamic>> _loadDetailTemplate() async {
    debugPrint('[API] Loading detail template...');
    final response = await http.get(
      Uri.parse(
        'http://localhost:4000/api/templates/by-name/product_selector_list_template_new',
      ),
    );

    debugPrint('[API] Detail template loaded');
    return jsonDecode(response.body) as Map<String, dynamic>;
  }

  void _applyDefaultSelection(List<Map<String, dynamic>> items) {
    if (_defaultApplied || items.isEmpty) return;

    WidgetsBinding.instance.addPostFrameCallback((_) {
      if (!mounted) return;

      final resolvedKey = (!_initialKeyIsPlaceholder &&
              widget.initialKey != null &&
              items.any((i) => i['key'] == widget.initialKey))
          ? widget.initialKey!
          : items.first['key'];

      setState(() {
        _selectedKey = resolvedKey;
        _defaultApplied = true;
      });

      widget.onChanged(resolvedKey);
    });
  }

  void _onSelect(String key) {
    debugPrint('[TAP] User selected key=$key');

    setState(() {
      _selectedKey = key;
    });

    widget.onChanged(key);
  }

  @override
  Widget build(BuildContext context) {
    debugPrint('[BUILD] selectedKey=$_selectedKey');

    return Column(
      mainAxisSize: MainAxisSize.min,
      children: [
        // ---------------- HORIZONTAL LIST ----------------
        SizedBox(
          height: 140,
          child: FutureBuilder<List<Map<String, dynamic>>>(
            future: _loadProducts(),
            builder: (context, snapshot) {
              if (!snapshot.hasData) {
                return const SizedBox.shrink(); // ❌ no loader
              }

              final items = snapshot.data!;
              _applyDefaultSelection(items);

              return ListView.separated(
                scrollDirection: Axis.horizontal,
                padding: const EdgeInsets.symmetric(horizontal: 16),
                itemCount: items.length,
                separatorBuilder: (_, __) => const SizedBox(width: 14),
                itemBuilder: (context, index) {
                  final item = items[index];
                  final isSelected = item['key'] == _selectedKey;
                  final int stockCount = item['stock']['count'];

                  return _ProductCard(
                    label: item['label'],
                    imageUrl: item['image'],
                    stockCount: stockCount,
                    isSelected: isSelected,
                    onTap: () => _onSelect(item['key']),
                  );
                },
              );
            },
          ),
        ),

        const SizedBox(height: 12),

        // ---------------- DETAIL VIEW ----------------
        FutureBuilder<Map<String, dynamic>>(
          future: _detailTemplateFuture,
          builder: (context, snapshot) {
            if (_selectedKey.isEmpty) {
              return const SizedBox.shrink();
            }

            if (!snapshot.hasData) {
              return const SizedBox.shrink(); // ❌ no loader
            }

            debugPrint('[DETAIL] Rendering template for key=$_selectedKey');

            return Stac.fromJson(
              {
                "type": "dynamicView",
                "request": {
                  "url": "http://localhost:4000/api/ui-data/product_by_key",
                  "method": "get",
                  "queryParameters": {
                    "key": _selectedKey,
                  }
                },
                "targetPath": "payload.items",
                "loaderWidget": {
                  "type": "container",
                  "constraints": {"minHeight": 200}
                },
                "template": snapshot.data!,
              },
              context,
            )!;
          },
        ),
      ],
    );
  }
}

// ---------------- CARD ----------------
class _ProductCard extends StatelessWidget {
  final String label;
  final String? imageUrl;
  final bool isSelected;
  final int stockCount;
  final VoidCallback onTap;

  const _ProductCard({
    required this.label,
    this.imageUrl,
    required this.stockCount,
    required this.isSelected,
    required this.onTap,
  });

  Color get borderColor {
    if (isSelected) {
      return stockCount > 0 ? const Color(0xFF1BB978) : Colors.red;
    }
    return Colors.grey.shade300;
  }

  Color get checkColor => stockCount > 0 ? const Color(0xFF1BB978) : Colors.red;

  @override
  Widget build(BuildContext context) {
    return GestureDetector(
      onTap: onTap,
      child: Container(
        width: 110,
        decoration: BoxDecoration(
          color: Colors.white,
          borderRadius: BorderRadius.circular(16),
          border: Border.all(color: borderColor, width: 1.5),
          boxShadow: [
            BoxShadow(
              color: Colors.black.withOpacity(0.06),
              blurRadius: 8,
              offset: const Offset(0, 4),
            ),
          ],
        ),
        child: Stack(
          children: [
            Padding(
              padding: const EdgeInsets.symmetric(horizontal: 8, vertical: 12),
              child: Column(
                children: [
                  SizedBox(
                    height: 75,
                    child: Center(
                      child: Image.network(
                        imageUrl!,
                        fit: BoxFit.contain,
                        color: stockCount == 0
                            ? Colors.grey.withOpacity(0.6)
                            : null,
                        colorBlendMode:
                            stockCount == 0 ? BlendMode.saturation : null,
                      ),
                    ),
                  ),
                  const SizedBox(height: 10),
                  Text(
                    label,
                    textAlign: TextAlign.center,
                    maxLines: 2,
                    overflow: TextOverflow.ellipsis,
                    style: const TextStyle(
                      fontSize: 13,
                      fontWeight: FontWeight.w600,
                      color: Colors.black,
                    ),
                  ),
                ],
              ),
            ),
            if (isSelected)
              Positioned(
                top: 8,
                right: 8,
                child: Container(
                  padding: const EdgeInsets.all(4),
                  decoration: BoxDecoration(
                    color: checkColor,
                    shape: BoxShape.circle,
                  ),
                  child: const Icon(
                    Icons.check,
                    size: 14,
                    color: Colors.white,
                  ),
                ),
              ),
          ],
        ),
      ),
    );
  }
}
