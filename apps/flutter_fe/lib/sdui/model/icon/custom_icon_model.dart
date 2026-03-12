import 'package:stac_core/stac_core.dart';

class CustomIconModel extends StacIcon {
  final String? variant;

  CustomIconModel({
    required super.icon,
    required super.iconType,
    super.size,
    super.color,
    this.variant,
  });

  factory CustomIconModel.fromJson(Map<String, dynamic> json) {
    return CustomIconModel(
      icon: json['icon'],
      iconType: StacIconType.values.byName(json['iconType']),
      size: json['size']?.toDouble(),
      color: json['color'],
      variant: json['variant'],
    );
  }
}
