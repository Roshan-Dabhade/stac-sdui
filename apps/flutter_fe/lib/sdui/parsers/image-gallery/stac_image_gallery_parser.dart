import 'package:flutter/material.dart';
import 'package:stac/stac.dart';

import '../../widgets/image-gallery/stac_image_gallery.dart';
import '../../ui/image-gallery/image_gallery_view.dart';

class StacImageGalleryParser
    extends StacParser<StacImageGallery> {
  const StacImageGalleryParser();

  @override
  String get type => 'imageGallery';

  @override
  StacImageGallery getModel(Map<String, dynamic> json) =>
      StacImageGallery.fromJson(json);

  @override
  Widget parse(BuildContext context, StacImageGallery model) {
    return ImageGalleryView(
      apiUrl: model.apiUrl,
    );
  }
}
