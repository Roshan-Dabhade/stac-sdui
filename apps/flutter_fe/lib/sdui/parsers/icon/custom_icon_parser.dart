import 'package:flutter/material.dart';
import 'package:stac_core/stac_core.dart';
import 'package:stac_framework/stac_framework.dart';

import '../../../utils/icon_utils.dart';
import '../../../utils/color_utils.dart';
import '../../model/icon/custom_icon_model.dart';

class CustomIconParser extends StacParser<CustomIconModel> {
  const CustomIconParser();

  @override
  String get type => 'custom_icon';

  @override
  CustomIconModel getModel(Map<String, dynamic> json) {
    return CustomIconModel.fromJson(json);
  }

  @override
  Widget parse(BuildContext context, CustomIconModel model) {
    IconData? iconData;

    if (model.iconType == StacIconType.material) {
      iconData = model.variant == 'outlined'
          ? materialOutlinedIcons[model.icon]
          : materialIcons[model.icon];
    } else {
      iconData = cupertinoIcons[model.icon];
    }

    if (iconData == null) {
      debugPrint('❌ CustomIcon not found: ${model.icon}');
      return const SizedBox();
    }

    return Icon(
      iconData,
      size: model.size ?? 18,
      color: model.color != null
          ? model.color!.toFlutterColor()
          : null,
    );
  }
}
