import 'package:json_annotation/json_annotation.dart';
import 'package:stac_core/stac_core.dart';

part 'stac_image_gallery.g.dart';

@JsonSerializable()
class StacImageGallery extends StacWidget {
  const StacImageGallery({
    required this.apiUrl,
  });

  /// API endpoint that returns image list
  final String apiUrl;

  @override
  String get type => 'imageGallery';

  factory StacImageGallery.fromJson(Map<String, dynamic> json) =>
      _$StacImageGalleryFromJson(json);

  @override
  Map<String, dynamic> toJson() => _$StacImageGalleryToJson(this);
}
