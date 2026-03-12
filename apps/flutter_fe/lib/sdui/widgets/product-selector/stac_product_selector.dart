import 'package:json_annotation/json_annotation.dart';
import 'package:stac_core/stac_core.dart';

part 'stac_product_selector.g.dart';

@JsonSerializable()
class StacProductSelector extends StacWidget {
  const StacProductSelector({
    required this.listTemplate,
    required this.detailTemplate,
  });

  final Map<String, dynamic> listTemplate;
  final Map<String, dynamic> detailTemplate;

  @override
  String get type => 'productSelector';

  factory StacProductSelector.fromJson(Map<String, dynamic> json) =>
      _$StacProductSelectorFromJson(json);

  @override
  Map<String, dynamic> toJson() =>
      _$StacProductSelectorToJson(this);
}
