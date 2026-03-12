import 'package:flutter/material.dart';
import 'dart:async';

class ImageGalleryView extends StatefulWidget {
  final String apiUrl;

  const ImageGalleryView({
    super.key,
    required this.apiUrl,
  });

  @override
  State<ImageGalleryView> createState() => _ImageGalleryViewState();
}

class _ImageGalleryViewState extends State<ImageGalleryView> {
  late Future<List<String>> _imagesFuture;

  @override
  void initState() {
    super.initState();
    _imagesFuture = fetchImages();
  }

  /// 🔮 FUTURE: Replace this with real API call
  /// Currently mocked with public image URLs
  Future<List<String>> fetchImages() async {
    await Future.delayed(const Duration(milliseconds: 500)); // simulate network

    return const [
      'https://picsum.photos/id/1011/300/300',
      'https://picsum.photos/id/1025/300/300',
      'https://picsum.photos/id/1035/300/300',
      'https://picsum.photos/id/1043/300/300',
      'https://picsum.photos/id/1050/300/300',
    ];
  }

  @override
  Widget build(BuildContext context) {
    return SizedBox(
      height: 120,
      child: FutureBuilder<List<String>>(
        future: _imagesFuture,
        builder: (context, snapshot) {
          if (snapshot.connectionState == ConnectionState.waiting) {
            return const Center(child: CircularProgressIndicator());
          }

          if (!snapshot.hasData || snapshot.data!.isEmpty) {
            return const Center(child: Text('No images available'));
          }

          final images = snapshot.data!;

          return ListView.separated(
            scrollDirection: Axis.horizontal,
            padding: const EdgeInsets.symmetric(horizontal: 12),
            itemCount: images.length,
            separatorBuilder: (_, __) => const SizedBox(width: 8),
            itemBuilder: (context, index) {
              return ClipRRect(
                borderRadius: BorderRadius.circular(8),
                child: Image.network(
                  images[index],
                  width: 120,
                  height: 120,
                  fit: BoxFit.cover,
                  errorBuilder: (_, __, ___) {
                    return Container(
                      width: 120,
                      height: 120,
                      color: Colors.grey.shade300,
                      child: const Icon(Icons.broken_image),
                    );
                  },
                ),
              );
            },
          );
        },
      ),
    );
  }
}
