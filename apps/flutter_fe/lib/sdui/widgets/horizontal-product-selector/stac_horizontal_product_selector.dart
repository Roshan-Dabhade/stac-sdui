import 'package:json_annotation/json_annotation.dart';
import 'package:stac_core/stac_core.dart';

part 'stac_horizontal_product_selector.g.dart';

@JsonSerializable()
class StacHorizontalProductSelector extends StacWidget {
  const StacHorizontalProductSelector({
    this.listKey,
    this.defaultKey,
    this.registryKey,
  });

  /// 🔹 Key used by the widget to fetch product list
  /// Example: "_list"
  final String? listKey;

  /// 🔹 Default selected product key
  /// Example: "blackberry"
  final String? defaultKey;

  /// 🔹 Registry key where selection will be stored
  /// Example: "selected_product_key"
  final String? registryKey;

  @override
  String get type => 'horizontalProductSelector';

  factory StacHorizontalProductSelector.fromJson(
    Map<String, dynamic> json,
  ) =>
      _$StacHorizontalProductSelectorFromJson(json);

  @override
  Map<String, dynamic> toJson() =>
      _$StacHorizontalProductSelectorToJson(this);
}
