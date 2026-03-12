import 'package:json_annotation/json_annotation.dart';
import 'package:stac_core/stac_core.dart';

part 'stac_select_product_action.g.dart';

@JsonSerializable()
class StacSelectProductAction extends StacAction {
  const StacSelectProductAction({
    required this.key,
  });

  /// Selected product key (e.g. blackberry)
  final String key;

  @override
  String get actionType => 'selectProduct';

  factory StacSelectProductAction.fromJson(
    Map<String, dynamic> json,
  ) =>
      _$StacSelectProductActionFromJson(json);

  @override
  Map<String, dynamic> toJson() =>
      _$StacSelectProductActionToJson(this);
}
