import 'package:json_annotation/json_annotation.dart';
import 'package:stac_core/stac_core.dart';

part 'stac_owala_size_tabs.g.dart';

@JsonSerializable()
class StacOwalaSizeTabs extends StacWidget {
  const StacOwalaSizeTabs({
    required this.model,
    required this.sizes,
  });

  final String model;
  final String sizes;

  @override
  String get type => 'owalaSizeTabs';

  factory StacOwalaSizeTabs.fromJson(Map<String, dynamic> json) =>
      _$StacOwalaSizeTabsFromJson(json);

  @override
  Map<String, dynamic> toJson() => _$StacOwalaSizeTabsToJson(this);
}
