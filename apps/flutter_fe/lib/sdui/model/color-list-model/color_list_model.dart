import 'dart:convert';

class ColorListModel {
  final List<List<String>> data;
  final double size;
  final double spacing;

  ColorListModel({
    required this.data,
    this.size = 12,
    this.spacing = 15,
  });
  factory ColorListModel.fromJson(Map<String, dynamic> json) {
    dynamic rawData = json['data'];

    if (rawData is String) {
      // Convert: [[#ffd5b0, #ffd5b0]] → [["#ffd5b0","#ffd5b0"]]
      rawData = rawData.replaceAllMapped(
        RegExp(r'#([0-9a-fA-F]{6})'),
        (m) => '"#${m[1]}"',
      );

      rawData = jsonDecode(rawData);
    }

    final List<List<String>> parsedData = (rawData as List)
        .map<List<String>>(
          (row) => List<String>.from(row as List),
        )
        .toList();

    return ColorListModel(
      data: parsedData,
      size: (json['size'] ?? 15).toDouble(),
      spacing: (json['spacing'] ?? 8).toDouble(),
    );
  }
}
